PRAGMA foreign_keys = ON;
CREATE TABLE drinks (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  price_m INTEGER NOT NULL CHECK (price_m >= 0),
  active INTEGER NOT NULL CHECK (active IN (0, 1))
);
CREATE TABLE extras (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  price INTEGER NOT NULL CHECK (price >= 0),
  active INTEGER NOT NULL CHECK (active IN (0, 1))
);
CREATE TABLE orders (
  id TEXT PRIMARY KEY NOT NULL,
  request_id TEXT NOT NULL UNIQUE,
  customer TEXT NOT NULL, phone TEXT NOT NULL,
  created_at TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN
    ('new', 'making', 'ready', 'done', 'cancelled'))
);
CREATE TABLE items (
  id INTEGER PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id),
  drink_id TEXT NOT NULL REFERENCES drinks(id),
  size TEXT NOT NULL CHECK (size IN ('M', 'L')),
  sugar INTEGER NOT NULL CHECK (sugar IN (0,30,50,70,100)),
  ice INTEGER NOT NULL CHECK (ice IN (0,50,100)),
  qty INTEGER NOT NULL CHECK (qty BETWEEN 1 AND 20),
  unit_price INTEGER NOT NULL CHECK (unit_price >= 0)
);
CREATE TABLE item_extras (
  item_id INTEGER NOT NULL REFERENCES items(id),
  extra_id TEXT NOT NULL REFERENCES extras(id),
  PRIMARY KEY (item_id, extra_id)
);
