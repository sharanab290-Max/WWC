import sqlite3
import os
from datetime import date

db_path = os.path.join(os.path.dirname(__file__), "wellbeing.db")
conn = sqlite3.connect(db_path, timeout=10.0)
c = conn.cursor()

# 1. Update war password to 123456
c.execute("UPDATE users SET password_hash = '123456' WHERE LOWER(username) = 'war' OR LOWER(email) = 'war@gmail.com';")

# 2. Ensure profile exists with good defaults
c.execute("""
INSERT OR REPLACE INTO user_profiles (user_id, avatar_url, height_cm, start_weight_kg, current_weight_kg, goal_weight_kg, daily_score, streak_days, membership_plan, membership_days_left)
VALUES ('user_789edd48', '/assets/nikhil_avatar.png', 175.0, 80.0, 75.0, 70.0, 80, 5, '1 Month Plan (Active)', 25);
""")

# 3. Ensure goals exist
c.execute("INSERT OR IGNORE INTO user_wellness_goals VALUES ('user_789edd48', 'goal_weight');")
c.execute("INSERT OR IGNORE INTO user_wellness_goals VALUES ('user_789edd48', 'goal_fitness');")

# 4. Ensure active subscription
c.execute("""
INSERT OR IGNORE INTO subscriptions (id, user_id, membership_id, status, start_date, end_date, is_trial)
VALUES ('sub_war_1', 'user_789edd48', 'plan_1m', 'active', '2026-11-01', '2026-12-01', 0);
""")

# 5. Ensure today's checklist
today_str = date.today().isoformat()
c.execute("""
INSERT OR IGNORE INTO daily_checklists (id, user_id, date, day_number, meals_completed, meals_target, shake_completed, shake_target, water_current_l, water_target_l, exercise_current_min, exercise_target_min, steps_current, steps_target, snacks_completed, snacks_target, daily_weight_kg, score)
VALUES ('chk_war_today', 'user_789edd48', ?, 5, 3, 3, 1, 1, 2.5, 2.5, 30, 30, 6240, 10000, 1, 1, 75.0, 80);
""", (today_str,))

conn.commit()
c.execute("SELECT id, username, name, email, password_hash FROM users WHERE username = 'war';")
print("Updated war account:", c.fetchone())
conn.close()
