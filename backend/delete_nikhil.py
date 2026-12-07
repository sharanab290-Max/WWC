import sqlite3
import os

db_path = os.path.join(os.path.dirname(__file__), "wellbeing.db")
conn = sqlite3.connect(db_path, timeout=10.0)
conn.execute("PRAGMA foreign_keys = ON;")
c = conn.cursor()

# 1. Delete user_nikhil and any user with username 'nikhil'
nikhil_ids = [row[0] for row in c.execute("SELECT id FROM users WHERE LOWER(username) = 'nikhil' OR id = 'user_nikhil' OR LOWER(email) = 'nikhil@wellbeing.com';").fetchall()]
print("Found Nikhil user IDs to delete:", nikhil_ids)

for uid in nikhil_ids:
    c.execute("DELETE FROM user_profiles WHERE user_id = ?;", (uid,))
    c.execute("DELETE FROM user_wellness_goals WHERE user_id = ?;", (uid,))
    c.execute("DELETE FROM subscriptions WHERE user_id = ?;", (uid,))
    c.execute("DELETE FROM daily_checklists WHERE user_id = ?;", (uid,))
    c.execute("DELETE FROM chat_messages WHERE user_id = ?;", (uid,))
    c.execute("DELETE FROM meal_logs WHERE user_id = ?;", (uid,))
    c.execute("DELETE FROM follow_ups WHERE user_id = ?;", (uid,))
    c.execute("DELETE FROM family_members WHERE user_id = ?;", (uid,))
    c.execute("DELETE FROM family_sessions WHERE user_id = ?;", (uid,))
    c.execute("DELETE FROM referrals WHERE user_id = ?;", (uid,))
    c.execute("DELETE FROM rewards WHERE user_id = ?;", (uid,))
    c.execute("DELETE FROM coaching_sessions WHERE user_id = ?;", (uid,))
    c.execute("DELETE FROM users WHERE id = ?;", (uid,))

conn.commit()

# Verify deletion
c.execute("SELECT id, username, name FROM users;")
print("Remaining users after deletion:", c.fetchall())

# Ensure member user exists for regular member testing
c.execute("SELECT id FROM users WHERE username = 'member';")
if not c.fetchone():
    print("Seeding standard member account...")
    c.execute("""
    INSERT INTO users (id, username, name, email, password_hash, mobile, age, gender)
    VALUES ('user_member', 'member', 'Wellness Member', 'member@wellbeing.com', 'password123', '+91 9876543210', 28, 'Female');
    """)
    c.execute("""
    INSERT OR REPLACE INTO user_profiles (user_id, avatar_url, height_cm, start_weight_kg, current_weight_kg, goal_weight_kg, daily_score, streak_days, membership_plan, membership_days_left)
    VALUES ('user_member', '/assets/nikhil_avatar.png', 170.0, 75.0, 71.5, 68.0, 80, 5, '1 Month Plan (Active)', 25);
    """)
    c.execute("INSERT OR IGNORE INTO user_wellness_goals VALUES ('user_member', 'goal_weight');")
    c.execute("INSERT OR IGNORE INTO user_wellness_goals VALUES ('user_member', 'goal_fitness');")
    c.execute("""
    INSERT OR IGNORE INTO subscriptions (id, user_id, membership_id, status, start_date, end_date, is_trial)
    VALUES ('sub_member_1', 'user_member', 'plan_1m', 'active', '2026-10-20', '2026-11-20', 0);
    """)
    c.execute("""
    INSERT OR IGNORE INTO daily_checklists (id, user_id, date, day_number, meals_completed, meals_target, shake_completed, shake_target, water_current_l, water_target_l, exercise_current_min, exercise_target_min, steps_current, steps_target, snacks_completed, snacks_target, daily_weight_kg, score)
    VALUES ('chk_member_today', 'user_member', date('now'), 5, 3, 3, 1, 1, 2.5, 2.5, 30, 30, 6240, 10000, 1, 1, 71.5, 80);
    """)
    c.execute("""
    INSERT OR IGNORE INTO rewards (user_id, referral_code, total_earned_inr, pending_inr, reward_per_referral)
    VALUES ('user_member', 'WELL200', 400, 200, 200);
    """)

# Ensure admin user
c.execute("SELECT id FROM users WHERE username = 'admin';")
if not c.fetchone():
    c.execute("""
    INSERT INTO users (id, username, name, email, password_hash, mobile, age, gender)
    VALUES ('user_admin', 'admin', 'Wellness Administrator', 'admin@wellbeing.com', 'admin123', '+91 9876543211', 35, 'Female');
    """)
    c.execute("""
    INSERT OR REPLACE INTO user_profiles (user_id, avatar_url, height_cm, start_weight_kg, current_weight_kg, goal_weight_kg, daily_score, streak_days, membership_plan, membership_days_left)
    VALUES ('user_admin', '/assets/nikhil_avatar.png', 165.0, 68.0, 62.0, 60.0, 95, 14, '6 Months Plan (VIP)', 160);
    """)

conn.commit()
c.execute("SELECT id, username, name, password_hash FROM users;")
print("Final users in database:", c.fetchall())
conn.close()
print("Nikhil completely removed!")

