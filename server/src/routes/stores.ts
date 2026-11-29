import { Router } from 'express';
import crypto from 'node:crypto';
import multer from 'multer';
import * as XLSX from 'xlsx';
import { z } from 'zod';
import { getDb } from '../db/client.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { haversineKm, type StoreRow } from '../services/quotation.js';

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

// Nearby approved stores using geolocation (Haversine in SQLite / ST_Distance in PostGIS)
router.get('/nearby', (req, res) => {
  const lat = Number(req.query.lat ?? 28.6139);
  const lng = Number(req.query.lng ?? 77.209);
  const radiusKm = Number(req.query.radius_km ?? 10);

  const db = getDb();
  const stores = db
    .prepare("SELECT * FROM stores WHERE approval_status = 'approved'")
    .all() as unknown as StoreRow[];

  const enriched = stores
    .map((s) => {
      const distanceKm = haversineKm(lat, lng, s.lat, s.lng);
      return {
        ...s,
        languages: JSON.parse(s.languages_json || '["hi","en"]'),
        distance_km: distanceKm,
        within_delivery_radius: distanceKm <= s.delivery_radius_km,
      };
    })
    .filter((s) => s.distance_km <= radiusKm)
    .sort((a, b) => a.distance_km - b.distance_km);

  res.json({ stores: enriched, center: { lat, lng, radius_km: radiusKm } });
});

// Shopkeeper: get own store(s)
router.get('/my', requireAuth, requireRole('shopkeeper', 'admin'), (req, res) => {
  const db = getDb();
  const stores =
    req.user!.role === 'admin'
      ? db.prepare('SELECT * FROM stores ORDER BY created_at DESC').all()
      : db.prepare('SELECT * FROM stores WHERE owner_id = ? ORDER BY created_at DESC').all(req.user!.id);
  res.json({ stores });
});

// Shopkeeper: register new store (requires admin approval)
router.post('/', requireAuth, requireRole('shopkeeper', 'admin'), (req, res) => {
  const schema = z.object({
    name: z.string().min(2).max(160),
    address: z.string().min(5).max(300),
    phone: z.string().min(10).max(20),
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
    opening_hours: z.string().default('07:00 - 22:00'),
    delivery_radius_km: z.number().positive().default(3),
    delivery_fee: z.number().min(0).default(20),
    min_order_amount: z.number().min(0).default(100),
    delivery_available: z.boolean().default(true),
    pickup_available: z.boolean().default(true),
    languages: z.array(z.string()).default(['hi', 'en', 'hi-en']),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid store profile', details: parsed.error.flatten() });
    return;
  }

  const db = getDb();
  const id = crypto.randomUUID();
  db.prepare(`
    INSERT INTO stores (
      id, owner_id, name, address, phone, lat, lng, opening_hours,
      delivery_available, pickup_available, delivery_radius_km, delivery_fee,
      min_order_amount, languages_json, approval_status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    req.user!.id,
    parsed.data.name,
    parsed.data.address,
    parsed.data.phone,
    parsed.data.lat,
    parsed.data.lng,
    parsed.data.opening_hours,
    parsed.data.delivery_available ? 1 : 0,
    parsed.data.pickup_available ? 1 : 0,
    parsed.data.delivery_radius_km,
    parsed.data.delivery_fee,
    parsed.data.min_order_amount,
    JSON.stringify(parsed.data.languages),
    req.user!.role === 'admin' ? 'approved' : 'pending'
  );

  const store = db.prepare('SELECT * FROM stores WHERE id = ?').get(id);
  res.status(201).json({ store });
});

// Shopkeeper: update store profile
router.put('/:id', requireAuth, requireRole('shopkeeper', 'admin'), (req, res) => {
  const schema = z.object({
    name: z.string().min(2).max(160).optional(),
    address: z.string().min(4).max(300).optional(),
    phone: z.string().min(8).max(20).optional(),
    opening_hours: z.string().optional(),
    is_open: z.boolean().optional(),
    delivery_available: z.boolean().optional(),
    pickup_available: z.boolean().optional(),
    delivery_radius_km: z.number().positive().optional(),
    delivery_fee: z.number().min(0).optional(),
    languages: z.array(z.string()).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid update payload', details: parsed.error.flatten() });
    return;
  }

  const db = getDb();
  const store = db.prepare('SELECT * FROM stores WHERE id = ?').get(String(req.params.id)) as StoreRow | undefined;
  if (!store) {
    res.status(404).json({ error: 'Store not found' });
    return;
  }
  if (req.user!.role !== 'admin' && store.owner_id !== req.user!.id) {
    res.status(403).json({ error: 'You do not own this store' });
    return;
  }

  const d = parsed.data;
  db.prepare(`
    UPDATE stores SET
      name = COALESCE(?, name),
      address = COALESCE(?, address),
      phone = COALESCE(?, phone),
      opening_hours = COALESCE(?, opening_hours),
      is_open = COALESCE(?, is_open),
      delivery_available = COALESCE(?, delivery_available),
      pickup_available = COALESCE(?, pickup_available),
      delivery_radius_km = COALESCE(?, delivery_radius_km),
      delivery_fee = COALESCE(?, delivery_fee),
      languages_json = COALESCE(?, languages_json)
    WHERE id = ?
  `).run(
    d.name ?? null,
    d.address ?? null,
    d.phone ?? null,
    d.opening_hours ?? null,
    d.is_open === undefined ? null : d.is_open ? 1 : 0,
    d.delivery_available === undefined ? null : d.delivery_available ? 1 : 0,
    d.pickup_available === undefined ? null : d.pickup_available ? 1 : 0,
    d.delivery_radius_km ?? null,
    d.delivery_fee ?? null,
    d.languages ? JSON.stringify(d.languages) : null,
    String(req.params.id)
  );

  const updated = db.prepare('SELECT * FROM stores WHERE id = ?').get(String(req.params.id));
  res.json({ store: updated });
});

// Inventory list
router.get('/:id/inventory', (req, res) => {
  const db = getDb();
  const search = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
  const items = search
    ? db
        .prepare(
          `SELECT * FROM store_inventory WHERE store_id = ? AND (LOWER(sku_name) LIKE ? OR LOWER(COALESCE(brand, '')) LIKE ? OR LOWER(aliases_text) LIKE ?) ORDER BY sku_name ASC`
        )
        .all(String(req.params.id), `%${search}%`, `%${search}%`, `%${search}%`)
    : db.prepare('SELECT * FROM store_inventory WHERE store_id = ? ORDER BY category ASC, sku_name ASC').all(String(req.params.id));

  res.json({ items });
});

const InventoryItemSchema = z.object({
  sku_name: z.string().min(1).max(180),
  brand: z.string().max(100).nullable().optional(),
  category: z.string().min(1).max(80).default('Groceries'),
  pack_size: z.number().positive().default(1),
  unit: z.string().min(1).max(30),
  price: z.number().min(0),
  stock_qty: z.number().min(0),
  in_stock: z.boolean().default(true),
  aliases_text: z.string().default(''),
});

router.post('/:id/inventory', requireAuth, requireRole('shopkeeper', 'admin'), (req, res) => {
  const parsed = InventoryItemSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid inventory item', details: parsed.error.flatten() });
    return;
  }

  const db = getDb();
  const store = db.prepare('SELECT * FROM stores WHERE id = ?').get(String(req.params.id)) as StoreRow | undefined;
  if (!store || (req.user!.role !== 'admin' && store.owner_id !== req.user!.id)) {
    res.status(403).json({ error: 'Forbidden or store not found' });
    return;
  }

  const id = crypto.randomUUID();
  const d = parsed.data;
  db.prepare(`
    INSERT INTO store_inventory (id, store_id, sku_name, brand, category, pack_size, unit, price, stock_qty, in_stock, aliases_text)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    String(req.params.id),
    d.sku_name,
    d.brand || null,
    d.category,
    d.pack_size,
    d.unit,
    d.price,
    d.stock_qty,
    d.in_stock && d.stock_qty > 0 ? 1 : 0,
    d.aliases_text
  );

  const item = db.prepare('SELECT * FROM store_inventory WHERE id = ?').get(id);
  res.status(201).json({ item });
});

router.put('/:id/inventory/:itemId', requireAuth, requireRole('shopkeeper', 'admin'), (req, res) => {
  const parsed = InventoryItemSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid inventory update' });
    return;
  }

  const db = getDb();
  const store = db.prepare('SELECT * FROM stores WHERE id = ?').get(String(req.params.id)) as StoreRow | undefined;
  if (!store || (req.user!.role !== 'admin' && store.owner_id !== req.user!.id)) {
    res.status(403).json({ error: 'Forbidden or store not found' });
    return;
  }

  const d = parsed.data;
  db.prepare(`
    UPDATE store_inventory SET
      sku_name = COALESCE(?, sku_name),
      brand = COALESCE(?, brand),
      category = COALESCE(?, category),
      pack_size = COALESCE(?, pack_size),
      unit = COALESCE(?, unit),
      price = COALESCE(?, price),
      stock_qty = COALESCE(?, stock_qty),
      in_stock = COALESCE(?, in_stock),
      aliases_text = COALESCE(?, aliases_text),
      updated_at = datetime('now')
    WHERE id = ? AND store_id = ?
  `).run(
    d.sku_name ?? null,
    d.brand === undefined ? null : d.brand,
    d.category ?? null,
    d.pack_size ?? null,
    d.unit ?? null,
    d.price ?? null,
    d.stock_qty ?? null,
    d.in_stock === undefined ? null : d.in_stock ? 1 : 0,
    d.aliases_text ?? null,
    String(req.params.itemId),
    String(req.params.id)
  );

  const item = db.prepare('SELECT * FROM store_inventory WHERE id = ? AND store_id = ?').get(String(req.params.itemId), String(req.params.id));
  if (!item) {
    res.status(404).json({ error: 'Inventory item not found' });
    return;
  }
  res.json({ item });
});

router.delete('/:id/inventory/:itemId', requireAuth, requireRole('shopkeeper', 'admin'), (req, res) => {
  const db = getDb();
  const store = db.prepare('SELECT * FROM stores WHERE id = ?').get(String(req.params.id)) as StoreRow | undefined;
  if (!store || (req.user!.role !== 'admin' && store.owner_id !== req.user!.id)) {
    res.status(403).json({ error: 'Forbidden or store not found' });
    return;
  }

  const resDel = db
    .prepare('DELETE FROM store_inventory WHERE id = ? AND store_id = ?')
    .run(String(req.params.itemId), String(req.params.id));
  if (resDel.changes === 0) {
    res.status(404).json({ error: 'Inventory item not found' });
    return;
  }
  res.json({ ok: true });
});

// Bulk CSV / Excel upload
router.post(
  '/:id/inventory/bulk-upload',
  requireAuth,
  requireRole('shopkeeper', 'admin'),
  upload.single('file'),
  (req, res) => {
    const db = getDb();
    const store = db.prepare('SELECT * FROM stores WHERE id = ?').get(String(req.params.id)) as StoreRow | undefined;
    if (!store || (req.user!.role !== 'admin' && store.owner_id !== req.user!.id)) {
      res.status(403).json({ error: 'Forbidden or store not found' });
      return;
    }

    if (!req.file) {
      res.status(400).json({ error: 'Please upload a .csv or .xlsx file in field "file"' });
      return;
    }

    const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
    const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(firstSheet);

    let inserted = 0;
    let updated = 0;
    let skipped = 0;

    const findExisting = db.prepare('SELECT id FROM store_inventory WHERE store_id = ? AND LOWER(sku_name) = LOWER(?)');
    const insertStmt = db.prepare(`
      INSERT INTO store_inventory (id, store_id, sku_name, brand, category, pack_size, unit, price, stock_qty, in_stock, aliases_text)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const updateStmt = db.prepare(`
      UPDATE store_inventory SET price = ?, stock_qty = ?, unit = ?, pack_size = ?, in_stock = ?, updated_at = datetime('now')
      WHERE id = ?
    `);

    for (const row of rows) {
      const skuName = String(row.sku_name || row.name || row.product || '').trim();
      const price = Number(row.price);
      const stockQty = Number(row.stock_qty ?? row.stock ?? 0);
      const unit = String(row.unit || 'piece').trim();
      const packSize = Number(row.pack_size || 1);
      if (!skuName || Number.isNaN(price) || price < 0) {
        skipped++;
        continue;
      }

      const existing = findExisting.get(String(req.params.id), skuName) as { id: string } | undefined;
      if (existing) {
        updateStmt.run(price, Math.max(0, stockQty), unit, packSize > 0 ? packSize : 1, stockQty > 0 ? 1 : 0, existing.id);
        updated++;
      } else {
        insertStmt.run(
          crypto.randomUUID(),
          String(req.params.id),
          skuName,
          row.brand ? String(row.brand) : null,
          String(row.category || 'Groceries'),
          packSize > 0 ? packSize : 1,
          unit,
          price,
          Math.max(0, stockQty),
          stockQty > 0 ? 1 : 0,
          String(row.aliases || row.aliases_text || '')
        );
        inserted++;
      }
    }

    res.json({ ok: true, total_rows: rows.length, inserted, updated, skipped });
  }
);

// Shopkeeper demand insights & DeadStock Inventory Monitoring
router.get('/:id/insights', requireAuth, requireRole('shopkeeper', 'admin'), (req, res) => {
  const db = getDb();
  const store = db.prepare('SELECT * FROM stores WHERE id = ?').get(String(req.params.id)) as StoreRow | undefined;
  if (!store || (req.user!.role !== 'admin' && store.owner_id !== req.user!.id)) {
    res.status(403).json({ error: 'Forbidden or store not found' });
    return;
  }

  const topSelling = db
    .prepare(`
      SELECT oi.item_name, SUM(oi.confirmed_qty) AS total_qty, COUNT(DISTINCT oi.order_id) AS order_count,
             SUM(oi.line_total) AS revenue
      FROM order_items oi
      JOIN orders o ON o.id = oi.order_id
      WHERE o.store_id = ? AND o.status != 'rejected' AND o.status != 'cancelled' AND oi.status != 'unavailable'
      GROUP BY oi.item_name
      ORDER BY total_qty DESC
      LIMIT 10
    `)
    .all(String(req.params.id));

  // DeadStock Inventory Monitoring: Items unsold or less frequently bought in the past 7 days
  const inventoryRows = db
    .prepare(`
      SELECT 
        si.id, si.sku_name, si.brand, si.category, si.price, si.stock_qty, si.unit, si.pack_size,
        si.supplier_name, si.supplier_id, si.lot_number, si.purchase_cost, COALESCE(si.do_not_reorder, 0) AS do_not_reorder,
        COALESCE(si.last_stocked_at, si.updated_at, datetime('now', '-10 days')) AS last_stocked_at,
        COALESCE(sales.total_sold_qty, 0) AS total_sold_qty,
        COALESCE(sales.orders_count, 0) AS orders_count,
        ROUND(si.price * si.stock_qty, 2) AS tied_up_capital,
        CAST(MAX(1, ROUND(julianday('now') - julianday(COALESCE(si.last_stocked_at, si.updated_at, datetime('now', '-10 days'))))) AS INTEGER) AS days_in_inventory
      FROM store_inventory si
      LEFT JOIN (
        SELECT 
          LOWER(oi.item_name) AS norm_name,
          SUM(oi.confirmed_qty) AS total_sold_qty,
          COUNT(DISTINCT oi.order_id) AS orders_count
        FROM order_items oi
        JOIN orders o ON o.id = oi.order_id
        WHERE o.store_id = ?
          AND o.status NOT IN ('rejected', 'cancelled')
          AND oi.status != 'unavailable'
          AND o.created_at >= datetime('now', '-7 days')
        GROUP BY LOWER(oi.item_name)
      ) sales ON LOWER(si.sku_name) = sales.norm_name
      WHERE si.store_id = ? AND si.stock_qty > 0
      ORDER BY total_sold_qty ASC, tied_up_capital DESC
    `)
    .all(String(req.params.id), String(req.params.id)) as Array<{
      id: string;
      sku_name: string;
      brand: string | null;
      category: string;
      price: number;
      stock_qty: number;
      unit: string;
      pack_size: number;
      supplier_name: string | null;
      supplier_id: string | null;
      lot_number: string | null;
      purchase_cost: number;
      do_not_reorder: number;
      last_stocked_at: string;
      total_sold_qty: number;
      orders_count: number;
      tied_up_capital: number;
      days_in_inventory: number;
    }>;

  // Filter items unsold or less frequently bought in 7 days
  const deadStockItems = inventoryRows
    .filter((it) => it.total_sold_qty <= 1)
    .map((it) => {
      const isZeroSale = it.total_sold_qty === 0;
      const flag = isZeroSale ? 'Zero Sales in 7 Days' : 'Less Frequently Bought Item';
      const severity = it.tied_up_capital >= 5000 ? 'high' : it.tied_up_capital >= 2000 ? 'medium' : 'low';

      let recommendation = '';
      if (isZeroSale) {
        recommendation = 'Do NOT reorder next time from supplier. Consider running a 10%-15% clearance discount to unlock capital.';
      } else {
        recommendation = 'Low buyer demand. Reduce future supplier lot size and bundle with fast-moving staples.';
      }

      return {
        ...it,
        flag,
        severity,
        recommendation,
      };
    });

  const totalDeadStockCapital = deadStockItems.reduce((sum, it) => sum + it.tied_up_capital, 0);
  const totalUnsoldUnits = deadStockItems.reduce((sum, it) => sum + it.stock_qty, 0);
  const zeroSalesCount = deadStockItems.filter((it) => it.total_sold_qty === 0).length;

  const deadStockSummary = {
    total_dead_stock_items: deadStockItems.length,
    zero_sales_items: zeroSalesCount,
    total_tied_up_capital: Math.round(totalDeadStockCapital),
    total_unsold_units: Math.round(totalUnsoldUnits),
    high_capital_locked_items: deadStockItems.filter((it) => it.severity === 'high').length,
  };

  const outOfStockRequests = db
    .prepare(`
      SELECT product_name_normalized AS item_name, COUNT(*) AS request_count, SUM(quantity) AS total_requested_qty
      FROM demand_events
      WHERE store_id = ? AND was_out_of_stock = 1
      GROUP BY product_name_normalized
      ORDER BY request_count DESC
      LIMIT 8
    `)
    .all(String(req.params.id));

  const dailySummary = db
    .prepare(`
      SELECT COUNT(*) AS orders_today, COALESCE(SUM(final_total), 0) AS revenue_today
      FROM orders
      WHERE store_id = ? AND date(created_at) = date('now') AND status NOT IN ('rejected', 'cancelled')
    `)
    .get(String(req.params.id));

  const weeklySummary = db
    .prepare(`
      SELECT COUNT(*) AS orders_week, COALESCE(SUM(final_total), 0) AS revenue_week
      FROM orders
      WHERE store_id = ? AND created_at >= datetime('now', '-7 days') AND status NOT IN ('rejected', 'cancelled')
    `)
    .get(String(req.params.id));

  const dailyTrend = db
    .prepare(`
      SELECT date(created_at) AS day, COUNT(*) AS orders_count, COALESCE(SUM(final_total), 0) AS revenue
      FROM orders
      WHERE store_id = ? AND created_at >= datetime('now', '-7 days')
      GROUP BY date(created_at)
      ORDER BY day ASC
    `)
    .all(String(req.params.id));

  res.json({
    top_selling: topSelling,
    dead_stock: deadStockItems,
    dead_stock_summary: deadStockSummary,
    out_of_stock_requests: outOfStockRequests,
    daily_summary: dailySummary,
    weekly_summary: weeklySummary,
    daily_trend: dailyTrend,
  });
});

// Receive a supplier stock lot and add up to inventory
router.post('/:id/inventory/receive-lot', requireAuth, requireRole('shopkeeper', 'admin'), (req, res) => {
  const db = getDb();
  const storeId = String(req.params.id);
  const store = db.prepare('SELECT * FROM stores WHERE id = ?').get(storeId) as StoreRow | undefined;
  if (!store || (req.user!.role !== 'admin' && store.owner_id !== req.user!.id)) {
    res.status(403).json({ error: 'Forbidden or store not found' });
    return;
  }

  const schema = z.object({
    sku_name: z.string().min(1),
    supplier_name: z.string().min(1),
    supplier_id: z.string().optional().nullable(),
    quantity_received: z.number().positive(),
    unit: z.string().default('piece'),
    purchase_cost: z.number().min(0).default(0),
    selling_price: z.number().positive(),
    category: z.string().default('Groceries'),
    brand: z.string().optional().nullable(),
    pack_size: z.number().positive().default(1),
    notes: z.string().optional(),
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid stock lot payload', details: parsed.error.flatten() });
    return;
  }

  const {
    sku_name,
    supplier_name,
    supplier_id,
    quantity_received,
    unit,
    purchase_cost,
    selling_price,
    category,
    brand,
    pack_size,
    notes,
  } = parsed.data;

  const lotNumber = `LOT-${sku_name.slice(0, 3).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;
  const lotId = crypto.randomUUID();

  db.exec('BEGIN TRANSACTION');
  try {
    // Find existing inventory item by SKU name
    const existing = db
      .prepare('SELECT id, stock_qty FROM store_inventory WHERE store_id = ? AND LOWER(sku_name) = LOWER(?)')
      .get(storeId, sku_name) as { id: string; stock_qty: number } | undefined;

    let inventoryId: string;
    if (existing) {
      inventoryId = existing.id;
      db.prepare(`
        UPDATE store_inventory 
        SET stock_qty = stock_qty + ?, 
            price = ?, 
            supplier_name = ?, 
            supplier_id = ?, 
            lot_number = ?, 
            purchase_cost = ?,
            last_stocked_at = datetime('now'),
            in_stock = 1,
            updated_at = datetime('now')
        WHERE id = ?
      `).run(quantity_received, selling_price, supplier_name, supplier_id || null, lotNumber, purchase_cost, inventoryId);
    } else {
      inventoryId = crypto.randomUUID();
      db.prepare(`
        INSERT INTO store_inventory (
          id, store_id, sku_name, brand, category, pack_size, unit,
          price, stock_qty, in_stock, supplier_name, supplier_id,
          lot_number, purchase_cost, last_stocked_at, aliases_text
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, datetime('now'), ?)
      `).run(
        inventoryId,
        storeId,
        sku_name,
        brand || null,
        category,
        pack_size,
        unit,
        selling_price,
        quantity_received,
        supplier_name,
        supplier_id || null,
        lotNumber,
        purchase_cost,
        sku_name.toLowerCase()
      );
    }

    // Insert into supplier_stock_lots
    db.prepare(`
      INSERT INTO supplier_stock_lots (
        id, store_id, supplier_id, supplier_name, inventory_id, sku_name,
        lot_number, quantity_received, unit, purchase_cost, selling_price,
        received_at, status, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), 'active', ?)
    `).run(
      lotId,
      storeId,
      supplier_id || null,
      supplier_name,
      inventoryId,
      sku_name,
      lotNumber,
      quantity_received,
      unit,
      purchase_cost,
      selling_price,
      notes || `Stock lot received from ${supplier_name}. Added ${quantity_received} ${unit} to inventory.`
    );

    db.exec('COMMIT');

    const updatedItem = db.prepare('SELECT * FROM store_inventory WHERE id = ?').get(inventoryId);
    const createdLot = db.prepare('SELECT * FROM supplier_stock_lots WHERE id = ?').get(lotId);

    res.json({
      ok: true,
      message: `Stock lot ${lotNumber} received successfully! Added ${quantity_received} ${unit} to inventory.`,
      item: updatedItem,
      lot: createdLot,
    });
  } catch (err) {
    db.exec('ROLLBACK');
    console.error('Error receiving supplier stock lot:', err);
    res.status(500).json({ error: (err as Error).message || 'Failed to receive stock lot' });
  }
});

// Get received supplier stock lots for store
router.get('/:id/inventory/stock-lots', requireAuth, requireRole('shopkeeper', 'admin'), (req, res) => {
  const db = getDb();
  const storeId = String(req.params.id);
  const store = db.prepare('SELECT * FROM stores WHERE id = ?').get(storeId) as StoreRow | undefined;
  if (!store || (req.user!.role !== 'admin' && store.owner_id !== req.user!.id)) {
    res.status(403).json({ error: 'Forbidden or store not found' });
    return;
  }

  const lots = db
    .prepare(`
      SELECT ssl.*, si.price AS current_selling_price, si.stock_qty AS current_stock
      FROM supplier_stock_lots ssl
      LEFT JOIN store_inventory si ON ssl.inventory_id = si.id
      WHERE ssl.store_id = ?
      ORDER BY ssl.received_at DESC
      LIMIT 50
    `)
    .all(storeId);

  res.json({ ok: true, lots });
});

// Toggle "Do Not Reorder / कम बिकने वाला सामान" flag on an inventory item
router.post('/:id/inventory/:itemId/toggle-do-not-reorder', requireAuth, requireRole('shopkeeper', 'admin'), (req, res) => {
  const db = getDb();
  const storeId = String(req.params.id);
  const itemId = String(req.params.itemId);

  const item = db.prepare('SELECT id, do_not_reorder, sku_name FROM store_inventory WHERE id = ? AND store_id = ?').get(itemId, storeId) as
    | { id: string; do_not_reorder: number; sku_name: string }
    | undefined;

  if (!item) {
    res.status(404).json({ error: 'Inventory item not found' });
    return;
  }

  const newStatus = item.do_not_reorder === 1 ? 0 : 1;
  db.prepare('UPDATE store_inventory SET do_not_reorder = ?, updated_at = datetime(\'now\') WHERE id = ?').run(newStatus, itemId);

  res.json({
    ok: true,
    do_not_reorder: newStatus,
    message: newStatus === 1
      ? `Flagged "${item.sku_name}" as Do Not Reorder. Supplier lot purchases will be avoided.`
      : `Removed Do Not Reorder flag from "${item.sku_name}".`,
  });
});

// Apply clearance discount to deadstock item to unlock capital
router.post('/:id/inventory/:itemId/clearance-discount', requireAuth, requireRole('shopkeeper', 'admin'), (req, res) => {
  const db = getDb();
  const storeId = String(req.params.id);
  const itemId = String(req.params.itemId);
  const { discount_percent } = req.body;

  const pct = Number(discount_percent) || 10;
  if (pct <= 0 || pct > 50) {
    res.status(400).json({ error: 'Discount percent must be between 1% and 50%' });
    return;
  }

  const item = db.prepare('SELECT id, price, sku_name FROM store_inventory WHERE id = ? AND store_id = ?').get(itemId, storeId) as
    | { id: string; price: number; sku_name: string }
    | undefined;

  if (!item) {
    res.status(404).json({ error: 'Inventory item not found' });
    return;
  }

  const oldPrice = item.price;
  const newPrice = Math.round(oldPrice * (1 - pct / 100));

  db.prepare('UPDATE store_inventory SET price = ?, updated_at = datetime(\'now\') WHERE id = ?').run(newPrice, itemId);

  res.json({
    ok: true,
    old_price: oldPrice,
    new_price: newPrice,
    discount_percent: pct,
    message: `Applied ${pct}% clearance discount on "${item.sku_name}". Price reduced from ₹${oldPrice} to ₹${newPrice}.`,
  });
});

export default router;
