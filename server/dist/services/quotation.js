import crypto from 'node:crypto';
import { matchItemAgainstStoreInventory } from './matching.js';
export function haversineKm(lat1, lng1, lat2, lng2) {
    const toRad = (deg) => (deg * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a = Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Number((R * c).toFixed(2));
}
export function generateQuotationsForStores(db, customerId, listId, storeIds, customerLat, customerLng) {
    const listItems = db
        .prepare('SELECT * FROM list_items WHERE list_id = ? ORDER BY sort_order ASC')
        .all(listId);
    if (listItems.length === 0) {
        throw new Error('Shopping list has no items to quote.');
    }
    const results = [];
    for (const storeId of storeIds) {
        const store = db
            .prepare("SELECT * FROM stores WHERE id = ? AND approval_status = 'approved'")
            .get(storeId);
        if (!store)
            continue;
        const quotationId = crypto.randomUUID();
        let subtotal = 0;
        let availableCount = 0;
        let partialCount = 0;
        let unavailableCount = 0;
        const itemViews = [];
        // Insert parent quotation row first so quotation_items FK constraint is satisfied
        db.prepare(`
      INSERT INTO quotations (
        id, list_id, store_id, customer_id, subtotal, tax_amount, delivery_fee,
        estimated_total, available_count, partial_count, unavailable_count
      ) VALUES (?, ?, ?, ?, 0, 0, 0, 0, 0, 0, 0)
    `).run(quotationId, listId, storeId, customerId);
        const insertQItem = db.prepare(`
      INSERT INTO quotation_items (
        id, quotation_id, list_item_id, inventory_id, requested_name, requested_qty,
        requested_unit, matched_name, match_status, match_score, fulfilled_qty,
        unit_price, line_total, alternatives_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
        const insertDemand = db.prepare(`
      INSERT INTO demand_events (id, store_id, product_name_normalized, was_out_of_stock, quantity)
      VALUES (?, ?, ?, ?, ?)
    `);
        for (const item of listItems) {
            const match = matchItemAgainstStoreInventory(db, storeId, item.product_name_normalized, item.quantity, item.unit, item.brand_preference);
            if (match.match_status === 'available')
                availableCount++;
            else if (match.match_status === 'partial')
                partialCount++;
            else
                unavailableCount++;
            subtotal += match.line_total;
            insertDemand.run(crypto.randomUUID(), storeId, item.product_name_normalized, match.match_status === 'unavailable' ? 1 : 0, item.quantity);
            const qItemId = crypto.randomUUID();
            insertQItem.run(qItemId, quotationId, item.id, match.inventory?.id || null, item.product_name_normalized, item.quantity, item.unit, match.inventory?.sku_name || null, match.match_status, match.match_score, match.fulfilled_qty, match.unit_price, match.line_total, JSON.stringify(match.alternatives));
            itemViews.push({
                id: qItemId,
                list_item_id: item.id,
                inventory_id: match.inventory?.id || null,
                requested_name: item.product_name_normalized,
                requested_qty: item.quantity,
                requested_unit: item.unit,
                matched_name: match.inventory?.sku_name || null,
                match_status: match.match_status,
                match_score: match.match_score,
                fulfilled_qty: match.fulfilled_qty,
                unit_price: match.unit_price,
                line_total: match.line_total,
                alternatives: match.alternatives,
            });
        }
        subtotal = Number(subtotal.toFixed(2));
        // Blended GST ~2.5% on packaged staples (fresh produce & unpackaged staples are 0%)
        const taxAmount = Number((subtotal * 0.025).toFixed(2));
        const deliveryFee = store.delivery_available ? store.delivery_fee : 0;
        const estimatedTotal = Number((subtotal + taxAmount + deliveryFee).toFixed(2));
        db.prepare(`
      UPDATE quotations SET
        subtotal = ?,
        tax_amount = ?,
        delivery_fee = ?,
        estimated_total = ?,
        available_count = ?,
        partial_count = ?,
        unavailable_count = ?
      WHERE id = ?
    `).run(subtotal, taxAmount, deliveryFee, estimatedTotal, availableCount, partialCount, unavailableCount, quotationId);
        const distanceKm = customerLat !== undefined && customerLng !== undefined
            ? haversineKm(customerLat, customerLng, store.lat, store.lng)
            : undefined;
        results.push({
            quotation_id: quotationId,
            store: { ...store, distance_km: distanceKm },
            subtotal,
            tax_amount: taxAmount,
            delivery_fee: deliveryFee,
            estimated_total: estimatedTotal,
            available_count: availableCount,
            partial_count: partialCount,
            unavailable_count: unavailableCount,
            items: itemViews,
        });
    }
    return results;
}
