-- Profile: personal details and display preferences that are not part of the body metrics
-- stored in UserProfile (weight, height, ...). One optional row per user.
CREATE TABLE IF NOT EXISTS UserSettings (
    user_id INT PRIMARY KEY,
    display_name VARCHAR(50),
    phone VARCHAR(30),
    country CHAR(2),
    language VARCHAR(10) NOT NULL DEFAULT 'en',
    units VARCHAR(10) NOT NULL DEFAULT 'metric'
        CHECK (units IN ('metric', 'imperial')),
    time_zone VARCHAR(64),
    bio VARCHAR(300),

    -- Profile photo (JPG or PNG, at most 5 MB)
    avatar BYTEA,
    avatar_type VARCHAR(20),
    avatar_updated_at TIMESTAMPTZ,

    FOREIGN KEY (user_id)
        REFERENCES UserAccount(id) ON DELETE CASCADE
);
