-- Migration 008: Festive Demand & Festival Delight (Seasonal Inventory & Delicacies)

CREATE TABLE IF NOT EXISTS festivals (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  name_hi TEXT,
  season TEXT NOT NULL,
  upcoming_month TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active', -- active, upcoming, archived
  description TEXT,
  banner_tag TEXT,
  emoji TEXT DEFAULT '🪔',
  display_order INTEGER DEFAULT 1,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS festive_items (
  id TEXT PRIMARY KEY,
  festival_id TEXT NOT NULL REFERENCES festivals(id),
  name TEXT NOT NULL,
  name_hi TEXT,
  category TEXT NOT NULL, -- sweets, snacks, puja_items, gifts, beverages
  description TEXT,
  typical_shelf_life_days INTEGER NOT NULL DEFAULT 7,
  shelf_life_warning TEXT,
  wholesale_cost REAL NOT NULL,
  retail_price REAL NOT NULL,
  market_mrp REAL NOT NULL,
  expected_margin_pct REAL NOT NULL, -- e.g. 35.5% (between 30% and 42%)
  expected_demand_spike TEXT, -- e.g. "5.2x normal demand spike"
  supplier_name TEXT,
  supplier_min_lot INTEGER DEFAULT 10,
  unit TEXT NOT NULL DEFAULT 'box',
  is_pure_desi_ghee INTEGER DEFAULT 0,
  image_emoji TEXT DEFAULT '🪔',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS store_festive_procurements (
  id TEXT PRIMARY KEY,
  store_id TEXT NOT NULL REFERENCES stores(id),
  festive_item_id TEXT NOT NULL REFERENCES festive_items(id),
  festival_id TEXT NOT NULL,
  quantity_procured INTEGER NOT NULL,
  cost_per_unit REAL NOT NULL,
  selling_price REAL NOT NULL,
  total_cost REAL NOT NULL,
  projected_profit REAL NOT NULL,
  status TEXT NOT NULL DEFAULT 'in_stock', -- ordered, in_stock, sold_out
  expiry_date TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
