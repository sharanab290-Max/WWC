import sqlite3
import os

db_path = os.path.join(os.path.dirname(__file__), "wellbeing.db")
conn = sqlite3.connect(db_path, timeout=10.0)
c = conn.cursor()

c.execute("SELECT * FROM users WHERE LOWER(username) = 'war' OR LOWER(email) = 'war@gmail.com';")
u = c.fetchone()
print("User war:", u)

if u:
    uid = u[0]
    c.execute("SELECT * FROM user_profiles WHERE user_id = ?;", (uid,))
    print("Profile for war:", c.fetchone())
    c.execute("SELECT * FROM daily_checklists WHERE user_id = ?;", (uid,))
    print("Checklist for war:", c.fetchone())
    c.execute("SELECT * FROM subscriptions WHERE user_id = ?;", (uid,))
    print("Subscription for war:", c.fetchone())

conn.close()
