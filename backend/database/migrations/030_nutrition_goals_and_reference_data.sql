-- Onboarding: the user's nutrition goal, activity level, dietary restrictions and the daily
-- targets calculated from them. One row per user.
CREATE TABLE IF NOT EXISTS NutritionGoal (
    user_id INT PRIMARY KEY,
    goal goal_type NOT NULL,
    target_weight_kg DECIMAL(5,2) CHECK (target_weight_kg > 0),
    target_date DATE,
    weekly_pace_kg DECIMAL(3,2) CHECK (weekly_pace_kg > 0),
    activity_level VARCHAR(20) NOT NULL DEFAULT 'light'
        CHECK (activity_level IN ('sedentary', 'light', 'moderate', 'active', 'very_active')),
    dietary_restrictions TEXT[] NOT NULL DEFAULT '{}',

    -- Calculated targets (see modules/NutritionGoals/calculator.ts)
    daily_calories INT NOT NULL CHECK (daily_calories > 0),
    daily_protein_g INT NOT NULL CHECK (daily_protein_g >= 0),
    daily_carbs_g INT NOT NULL CHECK (daily_carbs_g >= 0),
    daily_fat_g INT NOT NULL CHECK (daily_fat_g >= 0),
    daily_water_ml INT NOT NULL CHECK (daily_water_ml > 0),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id)
        REFERENCES UserAccount(id) ON DELETE CASCADE
);


-- Reference lists shown in onboarding (names only; no nutritional data).
INSERT INTO Allergy (name, description) VALUES
    ('Peanuts', 'Peanuts and peanut products'),
    ('Tree nuts', 'Almonds, walnuts, cashews, pistachios and similar'),
    ('Milk', 'Cow''s milk protein and dairy products'),
    ('Eggs', 'Eggs and egg products'),
    ('Fish', 'Finned fish'),
    ('Shellfish', 'Shrimp, crab, lobster and similar'),
    ('Soy', 'Soybeans and soy products'),
    ('Wheat', 'Wheat and wheat products'),
    ('Sesame', 'Sesame seeds and tahini')
ON CONFLICT (name) DO NOTHING;

INSERT INTO Disease (name, description) VALUES
    ('Type 1 diabetes', 'Insulin-dependent diabetes'),
    ('Type 2 diabetes', 'Blood sugar management through diet and lifestyle'),
    ('Hypertension', 'High blood pressure'),
    ('High cholesterol', 'Raised blood cholesterol levels'),
    ('Heart disease', 'Cardiovascular conditions'),
    ('Celiac disease', 'Gluten intolerance'),
    ('Lactose intolerance', 'Difficulty digesting lactose'),
    ('Chronic kidney disease', 'Reduced kidney function'),
    ('Irritable bowel syndrome', 'IBS'),
    ('Hypothyroidism', 'Underactive thyroid'),
    ('PCOS', 'Polycystic ovary syndrome')
ON CONFLICT (name) DO NOTHING;
