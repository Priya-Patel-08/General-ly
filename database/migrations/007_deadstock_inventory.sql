-- Voice Kirana DeadStock Inventory & Supplier Stock Lots Migration (SQLite 3)
PRAGMA foreign_keys = ON;

-- 1. Table to record incoming supplier stock lots
CREATE TABLE IF NOT EXISTS supplier_stock_lots (
  id TEXT PRIMARY KEY,
  store_id TEXT NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  supplier_id TEXT REFERENCES suppliers(id) ON DELETE SET NULL,
  supplier_name TEXT NOT NULL,
  inventory_id TEXT REFERENCES store_inventory(id) ON DELETE SET NULL,
  sku_name TEXT NOT NULL,
  lot_number TEXT NOT NULL,
  quantity_received REAL NOT NULL CHECK (quantity_received > 0),
  unit TEXT NOT NULL DEFAULT 'piece',
  purchase_cost REAL NOT NULL DEFAULT 0.0,
  selling_price REAL NOT NULL DEFAULT 0.0,
  received_at TEXT NOT NULL DEFAULT (datetime('now')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'cleared', 'flagged_deadstock', 'returned')),
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_stock_lots_store ON supplier_stock_lots (store_id, received_at);
CREATE INDEX IF NOT EXISTS idx_stock_lots_inventory ON supplier_stock_lots (inventory_id);
