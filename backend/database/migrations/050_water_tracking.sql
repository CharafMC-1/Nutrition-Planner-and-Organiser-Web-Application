-- Water tracking: every drink is stored (so it can be edited or removed); the existing
-- Hydration table keeps the per-day total and goal, and is updated with every change.
CREATE TABLE IF NOT EXISTS WaterLog (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES UserAccount(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    ml INT NOT NULL CHECK (ml BETWEEN 1 AND 5000),
    label VARCHAR(50) NOT NULL DEFAULT 'Water',
    logged_time TIME,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_waterlog_user_date ON WaterLog (user_id, date);

-- Whether the user wants water reminders (no notifications are sent yet; this only stores the choice)
ALTER TABLE UserSettings ADD COLUMN IF NOT EXISTS water_reminders BOOLEAN NOT NULL DEFAULT TRUE;
