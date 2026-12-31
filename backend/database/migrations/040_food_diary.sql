-- Food diary: the four meal categories used by the app, per-entry details on MealItem,
-- user-owned custom foods and favourite foods.
-- No food nutrition data is seeded: the Ingredient catalogue is filled by the team / admins,
-- and users can always log meals manually or create their own custom foods.

INSERT INTO MealCategory (name)
VALUES ('Breakfast'), ('Lunch'), ('Dinner'), ('Snack')
ON CONFLICT (name) DO NOTHING;

ALTER TABLE MealItem ADD COLUMN IF NOT EXISTS portion_label VARCHAR(100);
ALTER TABLE MealItem ADD COLUMN IF NOT EXISTS logged_time TIME;
ALTER TABLE MealItem ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP;

CREATE INDEX IF NOT EXISTS idx_mealhistory_user_date ON MealHistory (user_id, date);
CREATE INDEX IF NOT EXISTS idx_mealitem_meal ON MealItem (meal_id);

-- A food the user created ("My recipes"). Values are per the stated serving.
CREATE TABLE IF NOT EXISTS CustomFood (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES UserAccount(id) ON DELETE CASCADE,
    name VARCHAR(150) NOT NULL,
    serving VARCHAR(100) NOT NULL,
    calories DECIMAL(10,2) NOT NULL CHECK (calories >= 0),
    protein DECIMAL(10,2) NOT NULL DEFAULT 0 CHECK (protein >= 0),
    carbohydrates DECIMAL(10,2) NOT NULL DEFAULT 0 CHECK (carbohydrates >= 0),
    fat DECIMAL(10,2) NOT NULL DEFAULT 0 CHECK (fat >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_customfood_user ON CustomFood (user_id);

-- food_key is "i<ingredient id>" or "c<custom food id>"
CREATE TABLE IF NOT EXISTS FavoriteFood (
    user_id INT NOT NULL REFERENCES UserAccount(id) ON DELETE CASCADE,
    food_key VARCHAR(20) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, food_key)
);
