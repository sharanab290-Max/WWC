import sqlite3
import os

db_path = os.path.join(os.path.dirname(__file__), "wellbeing.db")
conn = sqlite3.connect(db_path, timeout=10.0)
c = conn.cursor()

# Remove Nikhil completely if exists
c.execute("DELETE FROM users WHERE LOWER(username) = 'nikhil' OR id = 'user_nikhil' OR LOWER(email) = 'nikhil@wellbeing.com';")
c.execute("DELETE FROM users WHERE username IS NULL OR username = '';")

conn.commit()
c.execute("SELECT id, username, name, password_hash FROM users;")
print("Clean valid users in db:", c.fetchall())
conn.close()
