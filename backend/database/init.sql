-- ENUM TYPES

CREATE TYPE gender_type AS ENUM (
    'female',
    'male'
);

CREATE TYPE plan_status AS ENUM (
    'active',
    'completed',
    'cancelled'
);

CREATE TYPE goal_type AS ENUM (
    'weight loss',
    'weight gain',
    'maintain weight',
    'healthy eating',
    'build muscles'
);

CREATE TYPE preference_type AS ENUM (
    'favorite',
    'disliked'
);


-- USER ACCOUNT

CREATE TABLE UserAccount (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL
);


-- USER PROFILE

CREATE TABLE UserProfile (
    id SERIAL PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    user_id INT NOT NULL UNIQUE,
    gender gender_type NOT NULL,
    weight_kg DECIMAL(5,2) NOT NULL CHECK (weight_kg > 0),
    height_cm DECIMAL(5,2) NOT NULL CHECK (height_cm > 0),
    birthday DATE NOT NULL,
    goal_weight_kg DECIMAL(5,2) NOT NULL CHECK (goal_weight_kg > 0),

    FOREIGN KEY (user_id)
        REFERENCES UserAccount(id) ON DELETE CASCADE
);


-- ALLERGY

CREATE TABLE Allergy (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    description TEXT
);


-- USER ALLERGY

CREATE TABLE UserAllergy (
    user_id INT NOT NULL,
    allergy_id INT NOT NULL,

    PRIMARY KEY (user_id, allergy_id),

    FOREIGN KEY (user_id)
        REFERENCES UserAccount(id) ON DELETE CASCADE,

    FOREIGN KEY (allergy_id)
        REFERENCES Allergy(id) ON DELETE CASCADE
);


-- DISEASE

CREATE TABLE Disease (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    description TEXT
);


-- USER DISEASE

CREATE TABLE UserDisease (
    user_id INT NOT NULL,
    disease_id INT NOT NULL,

    PRIMARY KEY (user_id, disease_id),

    FOREIGN KEY (user_id)
        REFERENCES UserAccount(id) ON DELETE CASCADE,

    FOREIGN KEY (disease_id)
        REFERENCES Disease(id) ON DELETE CASCADE
);


-- MEAL CATEGORY

CREATE TABLE MealCategory (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);



-- HYDRATION


CREATE TABLE Hydration (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL,
    date DATE NOT NULL DEFAULT CURRENT_DATE,

    water_intake_ml INT NOT NULL DEFAULT 0
        CHECK (water_intake_ml >= 0),

    daily_goal_ml INT NOT NULL
        CHECK (daily_goal_ml > 0),

    goal_achieved BOOLEAN GENERATED ALWAYS AS (
        water_intake_ml >= daily_goal_ml
    ) STORED,

    FOREIGN KEY (user_id)
        REFERENCES UserAccount(id) ON DELETE CASCADE,

    UNIQUE (user_id, date)
);



-- INGREDIENT CATEGORY


CREATE TABLE Ingredient_Category (
    category_id SERIAL PRIMARY KEY,
    category_name VARCHAR(100) NOT NULL UNIQUE
);



-- INGREDIENT
-- Note that Nutritional values are based on 100 grams


CREATE TABLE Ingredient (
    ingredient_id SERIAL PRIMARY KEY,
    ingredient_name VARCHAR(100) NOT NULL,
    category_id INT NOT NULL,

    calories_per_100g DECIMAL(10,2) NOT NULL DEFAULT 0
        CHECK (calories_per_100g >= 0),

    protein_per_100g DECIMAL(10,2) NOT NULL DEFAULT 0
        CHECK (protein_per_100g >= 0),

    carbohydrates_per_100g DECIMAL(10,2) NOT NULL DEFAULT 0
        CHECK (carbohydrates_per_100g >= 0),

    fat_per_100g DECIMAL(10,2) NOT NULL DEFAULT 0
        CHECK (fat_per_100g >= 0),

    fiber_per_100g DECIMAL(10,2) NOT NULL DEFAULT 0
        CHECK (fiber_per_100g >= 0),

    FOREIGN KEY (category_id)
        REFERENCES Ingredient_Category(category_id),
    UNIQUE (ingredient_name, category_id)
);



-- MEAL HISTORY


CREATE TABLE MealHistory (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL,
    date DATE NOT NULL DEFAULT CURRENT_DATE,

    total_calories DECIMAL(10,2) NOT NULL DEFAULT 0
        CHECK (total_calories >= 0),

    total_protein DECIMAL(10,2) NOT NULL DEFAULT 0
        CHECK (total_protein >= 0),

    total_carbohydrates DECIMAL(10,2) NOT NULL DEFAULT 0
        CHECK (total_carbohydrates >= 0),

    total_fat DECIMAL(10,2) NOT NULL DEFAULT 0
        CHECK (total_fat >= 0),

    total_fiber DECIMAL(10,2) NOT NULL DEFAULT 0
        CHECK (total_fiber >= 0),

    FOREIGN KEY (user_id)
        REFERENCES UserAccount(id) ON DELETE CASCADE,

    UNIQUE (user_id, date)
);


-- MEAL


CREATE TABLE Meal (
    id SERIAL PRIMARY KEY,
    meal_history_id INT NOT NULL,
    category_id INT NOT NULL,

    name VARCHAR(150) NOT NULL,
    meal_time TIME,

    total_calories DECIMAL(10,2) NOT NULL DEFAULT 0
        CHECK (total_calories >= 0),

    total_protein DECIMAL(10,2) NOT NULL DEFAULT 0
        CHECK (total_protein >= 0),

    total_carbohydrates DECIMAL(10,2) NOT NULL DEFAULT 0
        CHECK (total_carbohydrates >= 0),

    total_fat DECIMAL(10,2) NOT NULL DEFAULT 0
        CHECK (total_fat >= 0),

    total_fiber DECIMAL(10,2) NOT NULL DEFAULT 0
        CHECK (total_fiber >= 0),

    FOREIGN KEY (meal_history_id)
        REFERENCES MealHistory(id) ON DELETE CASCADE,

    FOREIGN KEY (category_id)
        REFERENCES MealCategory(id),
    UNIQUE (meal_history_id, category_id) --Charaf Note: to restrict the user from eating the same meal category multiple times per day (ex: eating breakfast twice)     
);


-- MEAL ITEM, Charaf Note: The portion is the actual weight that the user ate


CREATE TABLE MealItem (
    id SERIAL PRIMARY KEY,
    meal_id INT NOT NULL,

    name VARCHAR(150) NOT NULL,

    total_weight_g DECIMAL(10,2) NOT NULL
        CHECK (total_weight_g > 0),

    portion_g DECIMAL(10,2) NOT NULL
        CHECK (portion_g > 0),

    calories DECIMAL(10,2) NOT NULL DEFAULT 0
        CHECK (calories >= 0),

    protein DECIMAL(10,2) NOT NULL DEFAULT 0
        CHECK (protein >= 0),

    carbohydrates DECIMAL(10,2) NOT NULL DEFAULT 0
        CHECK (carbohydrates >= 0),

    fat DECIMAL(10,2) NOT NULL DEFAULT 0
        CHECK (fat >= 0),

    fiber DECIMAL(10,2) NOT NULL DEFAULT 0
        CHECK (fiber >= 0),

    CHECK (portion_g <= total_weight_g),

    FOREIGN KEY (meal_id)
        REFERENCES Meal(id) ON DELETE CASCADE
);



-- MADE FROM


CREATE TABLE MadeFrom (
    meal_item_id INT NOT NULL,
    ingredient_id INT NOT NULL,

    weight_g DECIMAL(10,2) NOT NULL
        CHECK (weight_g > 0),

    PRIMARY KEY (meal_item_id, ingredient_id),

    FOREIGN KEY (meal_item_id)
        REFERENCES MealItem(id) ON DELETE CASCADE,

    FOREIGN KEY (ingredient_id)
        REFERENCES Ingredient(ingredient_id)
);



-- DIET PLAN


CREATE TABLE DietPlan (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL,

    plan_name VARCHAR(150) NOT NULL,
    goal goal_type NOT NULL,
    status plan_status NOT NULL DEFAULT 'active',

    daily_calories DECIMAL(8,2)
        CHECK (daily_calories >= 0),

    daily_protein DECIMAL(8,2)
        CHECK (daily_protein >= 0),

    daily_carbohydrates DECIMAL(8,2)
        CHECK (daily_carbohydrates >= 0),

    daily_fat DECIMAL(8,2)
        CHECK (daily_fat >= 0),

    start_date DATE NOT NULL,
    end_date DATE,

    CHECK (end_date >= start_date),

    FOREIGN KEY (user_id)
        REFERENCES UserAccount(id) ON DELETE CASCADE,

    UNIQUE (id, user_id)
);



-- DIET PLAN ITEM


CREATE TABLE DietPlanItem (
    id SERIAL PRIMARY KEY,
    diet_plan_id INT NOT NULL,
    meal_category_id INT NOT NULL,

    day_number INT NOT NULL CHECK (day_number > 0),

    meal_name VARCHAR(150) NOT NULL,
    description TEXT,
    meal_time TIME,

    calories DECIMAL(8,2) CHECK (calories >= 0),
    protein DECIMAL(8,2) CHECK (protein >= 0),
    carbohydrates DECIMAL(8,2) CHECK (carbohydrates >= 0),
    fat DECIMAL(8,2) CHECK (fat >= 0),

    FOREIGN KEY (diet_plan_id)
        REFERENCES DietPlan(id) ON DELETE CASCADE,

    FOREIGN KEY (meal_category_id)
        REFERENCES MealCategory(id),
    UNIQUE (diet_plan_id, day_number, meal_category_id)    
);



-- PROGRESS


CREATE TABLE Progress (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL,
    diet_plan_id INT,

    current_weight_kg DECIMAL(5,2) NOT NULL
        CHECK (current_weight_kg > 0),
    is_accomplished BOOLEAN NOT NULL DEFAULT FALSE,    

    date DATE NOT NULL DEFAULT CURRENT_DATE,

    FOREIGN KEY (user_id)
        REFERENCES UserAccount(id) ON DELETE CASCADE,

    FOREIGN KEY (diet_plan_id, user_id)
        REFERENCES DietPlan(id, user_id)
        ON DELETE SET NULL (diet_plan_id),

    UNIQUE (user_id, date)
);



-- RESPONSE CATEGORY


CREATE TABLE ResponseCategory (
    id SERIAL PRIMARY KEY,
    category_name VARCHAR(100) NOT NULL UNIQUE
);



-- AI RESPONSE


CREATE TABLE AIResponse (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL,
    category_id INT NOT NULL,

    response_text TEXT NOT NULL,

    created_at TIMESTAMPTZ NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id)
        REFERENCES UserAccount(id) ON DELETE CASCADE,

    FOREIGN KEY (category_id)
        REFERENCES ResponseCategory(id)
);



-- CUSTOMIZATION

CREATE TABLE Customization (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL,
    meal_category_id INT,

    food_name VARCHAR(100) NOT NULL,
    preference preference_type NOT NULL,
    additional_notes TEXT,
    UNIQUE NULLS NOT DISTINCT (
    user_id, food_name, meal_category_id
    ),

    FOREIGN KEY (user_id)
        REFERENCES UserAccount(id) ON DELETE CASCADE,

    FOREIGN KEY (meal_category_id)
        REFERENCES MealCategory(id)
);


CREATE UNIQUE INDEX one_active_plan_per_user
ON DietPlan (user_id)
WHERE status = 'active';