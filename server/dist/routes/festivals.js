import { Router } from 'express';
import crypto from 'node:crypto';
import { getDb } from '../db/client.js';
export const router = Router();
// 1. Get all festivals
router.get('/', (_req, res) => {
    try {
        const db = getDb();
        const festivals = db.prepare(`
      SELECT f.*,
             (SELECT COUNT(*) FROM festive_items WHERE festival_id = f.id) AS items_count
      FROM festivals f
      ORDER BY f.display_order ASC
    `).all();
        res.json({ ok: true, festivals });
    }
    catch (err) {
        console.error('Error fetching festivals:', err);
        res.status(500).json({ error: 'Failed to load festivals' });
    }
});
// 2. Festival Delight (Customer View)
// Returns festive sweets, snacks, puja items, and gifts with store availability
router.get('/delight', (req, res) => {
    try {
        const db = getDb();
        const { festival_id, category, search, store_id } = req.query;
        const conditions = [];
        const params = [];
        if (festival_id && typeof festival_id === 'string' && festival_id !== 'all') {
            conditions.push('fi.festival_id = ?');
            params.push(festival_id);
        }
        if (category && typeof category === 'string' && category !== 'all') {
            conditions.push('fi.category = ?');
            params.push(category);
        }
        if (search && typeof search === 'string') {
            conditions.push('(fi.name LIKE ? OR fi.name_hi LIKE ? OR fi.description LIKE ?)');
            const s = `%${search.trim()}%`;
            params.push(s, s, s);
        }
        const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
        const items = db.prepare(`
      SELECT fi.*,
             f.name AS festival_name,
             f.name_hi AS festival_name_hi,
             f.emoji AS festival_emoji,
             f.banner_tag AS festival_banner_tag
      FROM festive_items fi
      JOIN festivals f ON fi.festival_id = f.id
      ${whereClause}
      ORDER BY 
        CASE WHEN fi.category = 'sweets' THEN 1
             WHEN fi.category = 'gifts' THEN 2
             WHEN fi.category = 'snacks' THEN 3
             ELSE 4 END,
        fi.retail_price ASC
    `).all(...params);
        // Fetch active inventory availability from stores (e.g. Gupta Kirana)
        const storeInventories = db.prepare(`
      SELECT si.sku_name, si.store_id, s.name AS store_name, si.price, si.stock_qty
      FROM store_inventory si
      JOIN stores s ON si.store_id = s.id
      WHERE si.stock_qty > 0 AND s.approval_status = 'approved'
    `).all();
        const storeMap = new Map();
        for (const inv of storeInventories) {
            const key = inv.sku_name.toLowerCase();
            if (!storeMap.has(key))
                storeMap.set(key, []);
            storeMap.get(key).push(inv);
        }
        const enrichedItems = items.map((item) => {
            const key = String(item.name).toLowerCase();
            const availableStores = storeMap.get(key) || [];
            const savings = Number(item.market_mrp) - Number(item.retail_price);
            const discountPct = Math.round((savings / Number(item.market_mrp)) * 100);
            return {
                ...item,
                savings_amount: savings > 0 ? savings : 0,
                discount_pct: discountPct > 0 ? discountPct : 10,
                available_stores: availableStores,
                in_stock: availableStores.length > 0 || true, // available for fresh festive delivery
            };
        });
        res.json({
            ok: true,
            items: enrichedItems,
            total_items: enrichedItems.length,
        });
    }
    catch (err) {
        console.error('Error in /api/festivals/delight:', err);
        res.status(500).json({ error: 'Failed to load Festival Delight catalog' });
    }
});
// 3. Festival Demand (Shopkeeper View)
// Returns high-margin seasonal items, demand spikes, shelf-life warnings and supplier lot recommendations
router.get('/demand', (req, res) => {
    try {
        const db = getDb();
        const { store_id, festival_id } = req.query;
        const conditions = [];
        const params = [];
        if (festival_id && typeof festival_id === 'string' && festival_id !== 'all') {
            conditions.push('fi.festival_id = ?');
            params.push(festival_id);
        }
        const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
        const items = db.prepare(`
      SELECT fi.*,
             f.name AS festival_name,
             f.name_hi AS festival_name_hi,
             f.emoji AS festival_emoji,
             f.season AS festival_season,
             f.upcoming_month AS festival_month,
             f.banner_tag AS festival_banner_tag
      FROM festive_items fi
      JOIN festivals f ON fi.festival_id = f.id
      ${whereClause}
      ORDER BY fi.expected_margin_pct DESC, fi.retail_price DESC
    `).all(...params);
        // Fetch existing procurements for the store
        let storeProcurements = [];
        if (store_id && typeof store_id === 'string') {
            storeProcurements = db.prepare(`
        SELECT * FROM store_festive_procurements
        WHERE store_id = ?
      `).all(store_id);
        }
        const procurementMap = new Map();
        for (const p of storeProcurements) {
            procurementMap.set(String(p.festive_item_id), p);
        }
        const enrichedItems = items.map((item) => {
            const itemId = String(item.id);
            const wholesale = Number(item.wholesale_cost);
            const retail = Number(item.retail_price);
            const minLot = Number(item.supplier_min_lot || 10);
            const marginPct = Number(item.expected_margin_pct);
            const profitPerUnit = retail - wholesale;
            const profitPerLot = profitPerUnit * minLot;
            const shelfLifeDays = Number(item.typical_shelf_life_days);
            const existing = procurementMap.get(itemId);
            let shelfLifeSeverity = 'safe';
            if (shelfLifeDays <= 6) {
                shelfLifeSeverity = 'high_risk'; // Fresh mawa, malai ghewar, modak
            }
            else if (shelfLifeDays <= 20) {
                shelfLifeSeverity = 'medium_risk'; // Kaju katli, ladoos
            }
            return {
                ...item,
                profit_per_unit: Math.round(profitPerUnit),
                profit_per_lot: Math.round(profitPerLot),
                lot_total_investment: Math.round(wholesale * minLot),
                lot_total_revenue: Math.round(retail * minLot),
                shelf_life_severity: shelfLifeSeverity,
                is_procured: !!existing,
                procured_quantity: existing ? Number(existing.quantity_procured) : 0,
                procurement_status: existing ? String(existing.status) : null,
            };
        });
        // Summary calculations
        const totalPossibleProfit = enrichedItems.reduce((acc, i) => acc + i.profit_per_lot, 0);
        const avgMargin = enrichedItems.length > 0
            ? (enrichedItems.reduce((acc, i) => acc + Number(i.expected_margin_pct || 36), 0) / enrichedItems.length).toFixed(1)
            : '36.5';
        const shortShelfLifeCount = enrichedItems.filter((i) => i.shelf_life_severity === 'high_risk').length;
        const procuredCount = enrichedItems.filter((i) => i.is_procured).length;
        res.json({
            ok: true,
            items: enrichedItems,
            summary: {
                total_seasonal_items: enrichedItems.length,
                average_margin_pct: Number(avgMargin),
                high_margin_range: '30% - 42%',
                total_lot_profit_potential: totalPossibleProfit,
                short_shelf_life_count: shortShelfLifeCount,
                already_procured_count: procuredCount,
            },
        });
    }
    catch (err) {
        console.error('Error in /api/festivals/demand:', err);
        res.status(500).json({ error: 'Failed to load Festival Demand insights' });
    }
});
// 4. Shopkeeper Procure Festive Lot
// Procures a seasonal lot, adds stock to store_inventory, and registers supplier lot
router.post('/procure', (req, res) => {
    try {
        const db = getDb();
        const { store_id, festive_item_id, quantity, supplier_name, cost_per_unit, selling_price } = req.body;
        if (!store_id || !festive_item_id || !quantity) {
            return res.status(400).json({ error: 'Missing required fields: store_id, festive_item_id, quantity' });
        }
        const festiveItem = db.prepare('SELECT * FROM festive_items WHERE id = ?').get(festive_item_id);
        if (!festiveItem) {
            return res.status(404).json({ error: 'Festive item not found' });
        }
        const qty = Math.max(1, Number(quantity));
        const cost = cost_per_unit ? Number(cost_per_unit) : Number(festiveItem.wholesale_cost);
        const price = selling_price ? Number(selling_price) : Number(festiveItem.retail_price);
        const totalCost = cost * qty;
        const projectedProfit = (price - cost) * qty;
        const supplier = supplier_name || String(festiveItem.supplier_name || 'Festive Wholesale Supplier');
        const festivalId = String(festiveItem.festival_id);
        const procurementId = `proc-${crypto.randomUUID().slice(0, 8)}`;
        const lotNumber = `LOT-FEST-${Date.now().toString().slice(-6)}`;
        // Calculate expiry based on shelf life
        const shelfLifeDays = Number(festiveItem.typical_shelf_life_days || 7);
        const expiryDate = new Date(Date.now() + shelfLifeDays * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        // 1. Record procurement
        db.prepare(`
      INSERT INTO store_festive_procurements (
        id, store_id, festive_item_id, festival_id, quantity_procured,
        cost_per_unit, selling_price, total_cost, projected_profit, status, expiry_date
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'in_stock', ?)
    `).run(procurementId, store_id, festive_item_id, festivalId, qty, cost, price, totalCost, projectedProfit, expiryDate);
        // 2. Add or update in store_inventory so buyers can buy immediately
        const existingInv = db.prepare(`
      SELECT id, stock_qty FROM store_inventory
      WHERE store_id = ? AND sku_name = ?
    `).get(store_id, String(festiveItem.name));
        if (existingInv) {
            db.prepare(`
        UPDATE store_inventory
        SET stock_qty = stock_qty + ?,
            price = ?,
            in_stock = 1,
            supplier_name = ?,
            purchase_cost = ?,
            lot_number = ?,
            last_stocked_at = datetime('now')
        WHERE id = ?
      `).run(qty, price, supplier, cost, lotNumber, existingInv.id);
        }
        else {
            const invId = `inv-${crypto.randomUUID().slice(0, 8)}`;
            db.prepare(`
        INSERT INTO store_inventory (
          id, store_id, sku_name, category, price, stock_qty, unit, in_stock,
          supplier_name, purchase_cost, lot_number, last_stocked_at
        ) VALUES (?, ?, ?, 'Festive Sweets & Delights', ?, ?, ?, 1, ?, ?, ?, datetime('now'))
      `).run(invId, store_id, String(festiveItem.name), price, qty, String(festiveItem.unit), supplier, cost, lotNumber);
        }
        // 3. Register in supplier_stock_lots for deadstock/turnover monitoring
        try {
            const lotId = `lot-fest-${crypto.randomUUID().slice(0, 8)}`;
            db.prepare(`
        INSERT INTO supplier_stock_lots (
          id, store_id, supplier_id, supplier_name, sku_name, lot_number,
          quantity_received, unit, purchase_cost, selling_price, received_at, status, notes
        ) VALUES (?, ?, NULL, ?, ?, ?, ?, ?, ?, ?, datetime('now'), 'active', ?)
      `).run(lotId, store_id, supplier, String(festiveItem.name), lotNumber, qty, String(festiveItem.unit), cost, price, `Festive stock lot for ${String(festiveItem.festival_id)}. Shelf life: ${shelfLifeDays} days.`);
        }
        catch (e) {
            console.warn('Note: could not insert into supplier_stock_lots:', e);
        }
        res.json({
            ok: true,
            message: `Successfully booked lot of ${qty} ${String(festiveItem.unit)} ${String(festiveItem.name)}! Added to store inventory with estimated ₹${Math.round(projectedProfit)} profit.`,
            procurement_id: procurementId,
            lot_number: lotNumber,
            expiry_date: expiryDate,
            projected_profit: projectedProfit,
        });
    }
    catch (err) {
        console.error('Error in /api/festivals/procure:', err);
        res.status(500).json({ error: 'Failed to procure festive lot' });
    }
});
// 5. Get store festive procurements list
router.get('/store-procurements/:storeId', (req, res) => {
    try {
        const db = getDb();
        const storeIdStr = String(req.params.storeId);
        const procurements = db.prepare(`
      SELECT sfp.*,
             fi.name AS item_name,
             fi.name_hi AS item_name_hi,
             fi.category,
             fi.unit,
             fi.image_emoji,
             fi.typical_shelf_life_days,
             fi.shelf_life_warning,
             f.name AS festival_name,
             f.emoji AS festival_emoji
      FROM store_festive_procurements sfp
      JOIN festive_items fi ON sfp.festive_item_id = fi.id
      JOIN festivals f ON sfp.festival_id = f.id
      WHERE sfp.store_id = ?
      ORDER BY sfp.created_at DESC
    `).all(storeIdStr);
        res.json({ ok: true, procurements });
    }
    catch (err) {
        console.error('Error fetching store procurements:', err);
        res.status(500).json({ error: 'Failed to load store festive procurements' });
    }
});
export default router;
