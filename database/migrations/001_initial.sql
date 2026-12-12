CREATE TABLE IF NOT EXISTS catalog_products (
  id text PRIMARY KEY,
  name text NOT NULL,
  category text NOT NULL CHECK (category IN ('pizza', 'friterie')),
  price_cents integer CHECK (price_cents >= 0),
  available boolean NOT NULL DEFAULT true
);
CREATE TABLE IF NOT EXISTS catalog_ingredients (id text PRIMARY KEY, name text NOT NULL);
CREATE TABLE IF NOT EXISTS catalog_recipe (
  product_id text REFERENCES catalog_products NOT NULL,
  ingredient_id text REFERENCES catalog_ingredients NOT NULL,
  position integer NOT NULL CHECK (position >= 0),
  PRIMARY KEY (product_id, ingredient_id)
);
CREATE TABLE IF NOT EXISTS demo_orders (
  session_hash text PRIMARY KEY,
  ticket_id bigint NOT NULL,
  stations jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS demo_order_lines (
  session_hash text REFERENCES demo_orders ON DELETE CASCADE,
  position integer NOT NULL,
  product_id text REFERENCES catalog_products NOT NULL,
  quantity integer NOT NULL CHECK (quantity BETWEEN 1 AND 99),
  selection text[] NOT NULL,
  unit_cents integer CHECK (unit_cents >= 0),
  PRIMARY KEY (session_hash, position)
);
