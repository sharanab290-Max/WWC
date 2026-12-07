import sqlite3
import json
import os
from datetime import datetime, date

DB_PATH = os.path.join(os.path.dirname(__file__), "wellbeing.db")

def get_connection():
    conn = sqlite3.connect(DB_PATH, timeout=30.0, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    conn.execute("PRAGMA busy_timeout = 30000;")
    return conn

def init_db(mode="demo"):
    conn = get_connection()
    try:
        conn.execute("PRAGMA journal_mode = WAL;")
    except Exception:
        pass
    cursor = conn.cursor()

    # 1. Users table with dedicated username column
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        username TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        email TEXT,
        password_hash TEXT NOT NULL,
        mobile TEXT,
        age INTEGER,
        gender TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """)

    # Safe migration in case username column is missing in an existing users table
    cursor.execute("PRAGMA table_info(users);")
    columns = [row[1] for row in cursor.fetchall()]
    if "username" not in columns:
        try:
            cursor.execute("ALTER TABLE users ADD COLUMN username TEXT;")
            conn.commit()
        except Exception as e:
            print("Migration notice:", e)

    if "place" not in columns:
        try:
            cursor.execute("ALTER TABLE users ADD COLUMN place TEXT;")
            conn.commit()
        except Exception:
            pass

    if "preferred_language" not in columns:
        try:
            cursor.execute("ALTER TABLE users ADD COLUMN preferred_language TEXT DEFAULT '';")
            conn.commit()
        except Exception:
            pass

    if "status" not in columns:
        try:
            cursor.execute("ALTER TABLE users ADD COLUMN status TEXT DEFAULT 'active';")
            conn.commit()
        except Exception:
            pass

    if "customer_id" not in columns:
        try:
            cursor.execute("ALTER TABLE users ADD COLUMN customer_id TEXT;")
            conn.commit()
        except Exception:
            pass

    if "profile_completion" not in columns:
        try:
            cursor.execute("ALTER TABLE users ADD COLUMN profile_completion TEXT DEFAULT 'Completed';")
            conn.commit()
        except Exception:
            pass

    # Ensure Nikhil is permanently deleted if present
    cursor.execute("DELETE FROM users WHERE LOWER(username) = 'nikhil' OR id = 'user_nikhil' OR LOWER(email) = 'nikhil@wellbeing.com';")
    conn.commit()

    # 2. User Profiles
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS user_profiles (
        user_id TEXT PRIMARY KEY,
        avatar_url TEXT,
        height_cm REAL DEFAULT 175.0,
        start_weight_kg REAL DEFAULT 87.0,
        current_weight_kg REAL DEFAULT 82.5,
        goal_weight_kg REAL DEFAULT 78.0,
        target_weight_kg REAL DEFAULT 78.0,
        bmi REAL DEFAULT 24.5,
        bmr REAL DEFAULT 1650.0,
        difference_kg REAL DEFAULT -4.5,
        activity_level TEXT DEFAULT 'Moderately Active',
        timeline_pref TEXT DEFAULT '1 Month Plan',
        daily_score INTEGER DEFAULT 80,
        streak_days INTEGER DEFAULT 5,
        membership_plan TEXT DEFAULT '1 Month Plan (Active)',
        membership_days_left INTEGER DEFAULT 25,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    """)

    # Safe migration for user_profiles
    cursor.execute("PRAGMA table_info(user_profiles);")
    p_cols = [row[1] for row in cursor.fetchall()]
    for col_name, col_type in [
        ("target_weight_kg", "REAL"),
        ("bmi", "REAL"),
        ("bmr", "REAL"),
        ("difference_kg", "REAL"),
        ("activity_level", "TEXT"),
        ("timeline_pref", "TEXT")
    ]:
        if col_name not in p_cols:
            try:
                cursor.execute(f"ALTER TABLE user_profiles ADD COLUMN {col_name} {col_type};")
                conn.commit()
            except Exception:
                pass

    # 3. Wellness Goals
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS wellness_goals (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        category TEXT,
        icon TEXT,
        bg_color TEXT
    );
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS user_wellness_goals (
        user_id TEXT,
        goal_id TEXT,
        PRIMARY KEY (user_id, goal_id),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (goal_id) REFERENCES wellness_goals(id)
    );
    """)

    # 4. Memberships & Subscriptions
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS memberships (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        duration_months INTEGER NOT NULL,
        price_inr INTEGER NOT NULL,
        original_price_inr INTEGER,
        discount_label TEXT,
        programme_included BOOLEAN DEFAULT 1,
        features TEXT
    );
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS subscriptions (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        membership_id TEXT NOT NULL,
        status TEXT DEFAULT 'active',
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        is_trial BOOLEAN DEFAULT 0,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (membership_id) REFERENCES memberships(id)
    );
    """)

    # 5. Wellness Programmes & Days
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS wellness_programmes (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        duration_days INTEGER DEFAULT 25,
        description TEXT
    );
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS programme_days (
        id TEXT PRIMARY KEY,
        programme_id TEXT NOT NULL,
        day_number INTEGER NOT NULL,
        title TEXT NOT NULL,
        week_number INTEGER NOT NULL,
        description TEXT,
        meals_guidance TEXT,
        exercise_guidance TEXT,
        mindfulness_guidance TEXT,
        is_completed BOOLEAN DEFAULT 0,
        FOREIGN KEY (programme_id) REFERENCES wellness_programmes(id) ON DELETE CASCADE
    );
    """)

    # 6. Daily Checklists & Habits
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS daily_checklists (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        date DATE NOT NULL,
        day_number INTEGER DEFAULT 1,
        meals_completed INTEGER DEFAULT 0,
        meals_target INTEGER DEFAULT 3,
        shake_completed INTEGER DEFAULT 0,
        shake_target INTEGER DEFAULT 1,
        water_current_l REAL DEFAULT 0.0,
        water_target_l REAL DEFAULT 2.5,
        exercise_current_min INTEGER DEFAULT 0,
        exercise_target_min INTEGER DEFAULT 30,
        steps_current INTEGER DEFAULT 0,
        steps_target INTEGER DEFAULT 10000,
        snacks_completed INTEGER DEFAULT 0,
        snacks_target INTEGER DEFAULT 1,
        daily_weight_kg REAL DEFAULT 82.5,
        score INTEGER DEFAULT 0,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    """)

    # 7. Coach Profiles & Bookings
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS coach_profiles (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        title TEXT NOT NULL,
        specialties TEXT,
        experience_years INTEGER NOT NULL,
        rating REAL DEFAULT 4.9,
        reviews_count INTEGER DEFAULT 1000,
        photo_url TEXT,
        bio TEXT,
        is_available BOOLEAN DEFAULT 1,
        is_featured BOOLEAN DEFAULT 0
    );
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS coaching_sessions (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        coach_id TEXT NOT NULL,
        session_date TEXT NOT NULL,
        session_time TEXT NOT NULL,
        status TEXT DEFAULT 'Booked',
        notes TEXT,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (coach_id) REFERENCES coach_profiles(id)
    );
    """)

    # 8. Chat Messages
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS chat_messages (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        sender TEXT NOT NULL,
        message TEXT NOT NULL,
        recommendation_card TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    """)

    # 9. Meals & Nutrition Analysis
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS meal_logs (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        meal_type TEXT NOT NULL,
        notes TEXT,
        image_url TEXT,
        calories INTEGER DEFAULT 320,
        protein_g REAL DEFAULT 18.0,
        carbs_g REAL DEFAULT 45.0,
        fats_g REAL DEFAULT 8.0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    """)

    # 10. Follow-up Sessions
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS follow_ups (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        title TEXT NOT NULL,
        day_milestone INTEGER NOT NULL,
        session_date TEXT NOT NULL,
        session_time TEXT NOT NULL,
        status TEXT NOT NULL,
        description TEXT,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    """)

    # 11. Family Members & Sessions
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS family_members (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        name TEXT NOT NULL,
        relation TEXT NOT NULL,
        status TEXT DEFAULT 'Active',
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS family_sessions (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        session_date TEXT NOT NULL,
        session_time TEXT NOT NULL,
        status TEXT DEFAULT 'Scheduled',
        attendees_count INTEGER DEFAULT 4,
        notes TEXT,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    """)

    # 12. Referrals & Rewards
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS referrals (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        referral_code TEXT NOT NULL,
        friend_name TEXT NOT NULL,
        status TEXT DEFAULT 'Joined',
        reward_inr INTEGER DEFAULT 200,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS rewards (
        user_id TEXT PRIMARY KEY,
        referral_code TEXT NOT NULL,
        total_earned_inr INTEGER DEFAULT 600,
        pending_inr INTEGER DEFAULT 200,
        reward_per_referral INTEGER DEFAULT 200,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS activity_verifications (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        category TEXT NOT NULL,
        title TEXT NOT NULL,
        photo_url TEXT NOT NULL,
        source TEXT DEFAULT 'camera',
        notes TEXT DEFAULT '',
        metric_value TEXT DEFAULT '',
        status TEXT DEFAULT 'pending',
        coach_feedback TEXT DEFAULT '',
        coach_name TEXT DEFAULT 'Priya Sharma',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        reviewed_at TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    """)

    # 13. Admin Users
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS admin_users (
        id TEXT PRIMARY KEY,
        username TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'super_admin',
        permissions TEXT NOT NULL,
        phone TEXT,
        is_active BOOLEAN DEFAULT 1,
        last_login TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """)

    # 14. Payments Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS payments (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        customer_name TEXT NOT NULL,
        customer_mobile TEXT,
        customer_email TEXT,
        membership_id TEXT NOT NULL,
        plan_name TEXT NOT NULL,
        amount_inr INTEGER NOT NULL,
        payment_method TEXT NOT NULL DEFAULT 'UPI',
        gateway_order_id TEXT,
        gateway_payment_id TEXT,
        status TEXT NOT NULL DEFAULT 'Success',
        invoice_number TEXT UNIQUE NOT NULL,
        category_id TEXT,
        refund_amount_inr INTEGER DEFAULT 0,
        refund_reason TEXT,
        refunded_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    """)

    # 15. Admin Activity Logs
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS admin_activity_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        admin_id TEXT NOT NULL,
        admin_name TEXT NOT NULL,
        action TEXT NOT NULL,
        target_type TEXT,
        target_id TEXT,
        details TEXT,
        ip_address TEXT DEFAULT '127.0.0.1',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """)

    # 15b. Admin Active Sessions (Strict Token-Based RBAC)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS admin_sessions (
        token TEXT PRIMARY KEY,
        admin_id TEXT NOT NULL,
        username TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'super_admin',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        expires_at TIMESTAMP NOT NULL,
        ip_address TEXT DEFAULT '127.0.0.1',
        FOREIGN KEY (admin_id) REFERENCES admin_users(id) ON DELETE CASCADE
    );
    """)

    # 16. Customer Admin Notes
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS customer_admin_notes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT NOT NULL,
        admin_name TEXT NOT NULL,
        note_text TEXT NOT NULL,
        priority TEXT DEFAULT 'normal',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    """)

    # 17. Customer Communication Logs
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS customer_communication_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT NOT NULL,
        customer_name TEXT,
        channel TEXT NOT NULL,
        template_type TEXT NOT NULL,
        subject TEXT,
        message_body TEXT NOT NULL,
        status TEXT DEFAULT 'Sent',
        sent_by TEXT DEFAULT 'System',
        sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    """)

    # 18. Breakfast Kit Deliveries
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS breakfast_kit_deliveries (
        id TEXT PRIMARY KEY,
        user_id TEXT UNIQUE NOT NULL,
        customer_name TEXT NOT NULL,
        shipping_address TEXT NOT NULL,
        city TEXT NOT NULL,
        contact_phone TEXT NOT NULL,
        courier_partner TEXT DEFAULT 'BlueDart Express',
        tracking_number TEXT,
        delivery_status TEXT DEFAULT 'Pending',
        dispatched_date TEXT,
        estimated_delivery TEXT,
        delivered_date TEXT,
        notes TEXT,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    """)

    # 19. User Wellness Questionnaires
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS user_wellness_questionnaires (
        user_id TEXT PRIMARY KEY,
        categories_json TEXT DEFAULT '[]',
        subcategories_json TEXT DEFAULT '[]',
        responses_json TEXT DEFAULT '{}',
        height_cm REAL,
        current_weight_kg REAL,
        target_weight_kg REAL,
        medical_history TEXT,
        dietary_pref TEXT,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS customer_wellness_assessments (
        user_id TEXT PRIMARY KEY,
        overall_wellness_rating INTEGER NOT NULL,
        overall_wellness_label TEXT NOT NULL,
        previous_nutrition_experience TEXT NOT NULL,
        zoom_meeting_slot TEXT NOT NULL,
        submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS free_trial_feedback (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        customer_name TEXT,
        customer_email TEXT,
        customer_mobile TEXT,
        star_rating INTEGER NOT NULL,
        rating_label TEXT NOT NULL,
        continuation_choice TEXT NOT NULL,
        feedback_text TEXT NOT NULL,
        trial_plan TEXT DEFAULT '2-Day Free Trial',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """)

    # 20. Wellness Measurements
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS wellness_measurements (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        category TEXT NOT NULL,
        recorded_date DATE NOT NULL,
        weight_kg REAL,
        bmi REAL,
        hydration_liters REAL,
        sleep_hours REAL,
        steps_count INTEGER,
        energy_score INTEGER,
        stress_level TEXT,
        notes TEXT,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    """)

    # 21. Products Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        price_inr INTEGER NOT NULL,
        cost_inr INTEGER NOT NULL,
        stock_qty INTEGER NOT NULL DEFAULT 50,
        low_stock_threshold INTEGER DEFAULT 15,
        sku TEXT UNIQUE NOT NULL,
        description TEXT,
        benefits TEXT,
        image_url TEXT,
        is_active BOOLEAN DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """)

    # 22. Product Orders
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS product_orders (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        customer_name TEXT NOT NULL,
        product_id TEXT NOT NULL,
        product_name TEXT NOT NULL,
        quantity INTEGER DEFAULT 1,
        total_amount_inr INTEGER NOT NULL,
        shipping_address TEXT NOT NULL,
        city TEXT NOT NULL,
        contact_phone TEXT NOT NULL,
        courier_partner TEXT DEFAULT 'BlueDart Express',
        tracking_number TEXT,
        delivery_status TEXT DEFAULT 'Pending',
        dispatched_date TEXT,
        estimated_delivery TEXT,
        delivered_date TEXT,
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES products(id)
    );
    """)

    # 23. Refunds Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS refunds (
        id TEXT PRIMARY KEY,
        payment_id TEXT NOT NULL,
        user_id TEXT NOT NULL,
        amount_inr INTEGER NOT NULL,
        reason TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'Completed',
        processed_by TEXT NOT NULL DEFAULT 'Super Admin',
        processed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (payment_id) REFERENCES payments(id),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    """)

    # 24. Standard 16 Customer & Requirement Management Tables
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS wellness_categories (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        short_title TEXT NOT NULL,
        description TEXT,
        icon TEXT,
        bg_color TEXT,
        icon_color TEXT,
        display_order INTEGER DEFAULT 1
    );
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS customer_wellness_selections (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        category_id TEXT NOT NULL,
        is_primary BOOLEAN DEFAULT 0,
        selected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (category_id) REFERENCES wellness_categories(id)
    );
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS wellness_requirements (
        id TEXT PRIMARY KEY,
        category_id TEXT NOT NULL,
        title TEXT NOT NULL,
        subtitle TEXT,
        requirement_type TEXT,
        display_order INTEGER DEFAULT 1,
        FOREIGN KEY (category_id) REFERENCES wellness_categories(id)
    );
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS customer_wellness_responses (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        category_id TEXT NOT NULL,
        requirement_id TEXT,
        question_key TEXT NOT NULL,
        question_label TEXT,
        response_value TEXT,
        response_text TEXT,
        is_confidential BOOLEAN DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (category_id) REFERENCES wellness_categories(id)
    );
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS weight_measurements (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        recorded_date DATE NOT NULL,
        weight_kg REAL NOT NULL,
        height_cm REAL,
        bmi REAL,
        bmr REAL,
        difference_kg REAL,
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS membership_plans (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        duration_months INTEGER NOT NULL,
        price_inr INTEGER NOT NULL,
        original_price_inr INTEGER,
        discount_label TEXT,
        programme_included BOOLEAN DEFAULT 1,
        features_json TEXT
    );
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS customer_memberships (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        membership_id TEXT NOT NULL,
        plan_name TEXT NOT NULL,
        duration_months INTEGER DEFAULT 1,
        price_inr INTEGER NOT NULL,
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        status TEXT DEFAULT 'active',
        renewal_status TEXT DEFAULT 'Good',
        product_delivery_status TEXT DEFAULT 'Delivered',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS membership_benefits (
        id TEXT PRIMARY KEY,
        membership_id TEXT,
        category_id TEXT,
        benefit_title TEXT NOT NULL,
        benefit_subtitle TEXT,
        is_category_specific BOOLEAN DEFAULT 0,
        description TEXT
    );
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS customer_orders (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        customer_name TEXT NOT NULL,
        product_id TEXT NOT NULL,
        product_name TEXT NOT NULL,
        quantity INTEGER DEFAULT 1,
        total_amount_inr INTEGER NOT NULL,
        shipping_address TEXT NOT NULL,
        city TEXT NOT NULL,
        contact_phone TEXT NOT NULL,
        courier_partner TEXT DEFAULT 'BlueDart Express',
        tracking_number TEXT,
        delivery_status TEXT DEFAULT 'Pending',
        dispatched_date TEXT,
        estimated_delivery TEXT,
        delivered_date TEXT,
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS customer_notifications (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        customer_name TEXT,
        channel TEXT NOT NULL,
        template_type TEXT NOT NULL,
        subject TEXT,
        message_body TEXT NOT NULL,
        status TEXT DEFAULT 'Sent',
        sent_by TEXT DEFAULT 'Super Admin',
        sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS customer_activity_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT NOT NULL,
        activity_type TEXT NOT NULL,
        description TEXT NOT NULL,
        previous_value TEXT,
        new_value TEXT,
        ip_address TEXT DEFAULT '127.0.0.1',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS customer_consents (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        consent_type TEXT NOT NULL,
        agreed BOOLEAN DEFAULT 1,
        parent_guardian_name TEXT,
        parent_guardian_phone TEXT,
        parent_guardian_relationship TEXT,
        consented_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS achievement_gifts (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        gift_name TEXT NOT NULL,
        eligibility_criteria TEXT NOT NULL,
        milestone_type TEXT NOT NULL,
        milestone_target INTEGER DEFAULT 1,
        badge_icon TEXT DEFAULT 'Award',
        badge_color TEXT DEFAULT '#168B35',
        is_active BOOLEAN DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS customer_achievements (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        achievement_id TEXT NOT NULL,
        status TEXT DEFAULT 'earned',
        earned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        redeemed_at TIMESTAMP,
        UNIQUE(user_id, achievement_id),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    """)

    # Safe schema migrations for referrals and rewards
    migration_cols = [
        ("referrals", "referred_user_id", "TEXT"),
        ("referrals", "friend_email", "TEXT"),
        ("referrals", "friend_mobile", "TEXT"),
        ("referrals", "payment_verified", "BOOLEAN DEFAULT 0"),
        ("referrals", "payment_id", "TEXT"),
        ("referrals", "fraud_flag", "BOOLEAN DEFAULT 0"),
        ("referrals", "fraud_reason", "TEXT"),
        ("rewards", "free_renewal_unlocked", "BOOLEAN DEFAULT 0"),
        ("rewards", "free_renewal_redeemed", "BOOLEAN DEFAULT 0"),
        ("rewards", "free_renewal_unlocked_at", "TIMESTAMP"),
        ("rewards", "free_renewal_redeemed_at", "TIMESTAMP"),
    ]
    for tbl, col, col_type in migration_cols:
        try:
            cursor.execute(f"ALTER TABLE {tbl} ADD COLUMN {col} {col_type};")
        except Exception:
            pass

    # Seed achievement gifts catalog
    default_gifts = [
        ("ach_first_step", "First Wellness Step", "Completed your initial wellness assessment & goal selection.", "Personalized Wellness Guide", "Complete Wellness Goals & Assessment", "assessment", 1, "Sparkles", "#168B35"),
        ("ach_streak_5", "5-Day Consistency Streak", "Logged daily wellness habits consistently for 5 days.", "Herbal Detox Tea Pack", "Maintain a 5-day habit streak", "streak", 5, "Flame", "#EA580C"),
        ("ach_hydration_hero", "Hydration Hero", "Achieved 2.5L+ daily water intake goal.", "WWC Insulated Wellness Bottle", "Reach 2.5L daily water intake", "water", 1, "Droplet", "#0284C7"),
        ("ach_meal_tracker", "Mindful Nutritionist", "Uploaded 3+ verified healthy meal logs.", "Healthy Protein Snack Box", "Upload 3 verified meal entries", "meals", 3, "Utensils", "#7C3AED"),
        ("ach_refer_5", "WWC Ambassador (5/5)", "Referred 5 unique friends who completed paid memberships.", "1 FREE Membership Renewal", "Refer 5 paid WWC members", "referrals", 5, "Crown", "#D97706"),
    ]
    for g in default_gifts:
        cursor.execute("""
        INSERT OR IGNORE INTO achievement_gifts (id, title, description, gift_name, eligibility_criteria, milestone_type, milestone_target, badge_icon, badge_color)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);
        """, g)

    conn.commit()
    seed_data(cursor, conn, mode=mode)
    conn.commit()
    conn.close()

def reset_db(mode="clean"):
    conn = get_connection()
    cursor = conn.cursor()
    tables = [
        "activity_verifications", "referrals", "rewards", "family_sessions", "family_members",
        "follow_ups", "meal_logs", "chat_messages", "coaching_sessions",
        "coach_profiles", "daily_checklists", "programme_days",
        "wellness_programmes", "subscriptions", "memberships",
        "user_wellness_goals", "wellness_goals", "user_profiles", "users"
    ]
    cursor.execute("PRAGMA foreign_keys = OFF;")
    for t in tables:
        cursor.execute(f"DROP TABLE IF EXISTS {t};")
    cursor.execute("PRAGMA foreign_keys = ON;")
    conn.commit()
    conn.close()
    init_db(mode=mode)

def seed_data(cursor, conn, mode="demo"):
    # Always seed static catalogs if not present
    cursor.execute("SELECT COUNT(*) FROM wellness_goals;")
    if cursor.fetchone()[0] == 0:
        # Wellness Goals Catalog
        goals = [
            ('goal_weight', 'Weight Loss', 'Body', 'Scale', '#EAF7ED'),
            ('goal_skin', 'Skin Health', 'Wellness', 'Sparkles', '#FFF4ED'),
            ('goal_energy', 'More Energy', 'Vitality', 'Zap', '#FFFBEA'),
            ('goal_digest', 'Digestive Health', 'Gut', 'HeartPulse', '#FFF0EB'),
            ('goal_fitness', 'Fitness & Strength', 'Exercise', 'Dumbbell', '#EBF7EE'),
            ('goal_overall', 'Overall Wellness', 'MindBody', 'Flower2', '#F3EEFF'),
            ('goal_sleep', 'Better Sleep', 'Rest', 'Moon', '#EFF6FF'),
            ('goal_stress', 'Stress Management', 'Mental', 'Brain', '#FDF2F8')
        ]
        for g in goals:
            cursor.execute("INSERT OR IGNORE INTO wellness_goals VALUES (?, ?, ?, ?, ?);", g)

        # Memberships Catalog
        plans = [
            ('plan_1m', '1 Month Plan', 1, 4939, 4939, '25-Day Programme Included', 1, json.dumps(["Full 25-Day Programme", "AI Wellness Coach 24/7", "Habit & Meal Tracking", "1 Expert Coach Consultation"])),
            ('plan_3m', '3 Months Plan', 3, 13999, 14817, 'Save 5%', 1, json.dumps(["All 1-Month Features", "Weekly 1-on-1 Coach Calls", "Customised Diet Plans", "Family Wellness Session"])),
            ('plan_6m', '6 Months Plan', 6, 26999, 29634, 'Save 15%', 1, json.dumps(["All 3-Month Features", "Priority AI & Coach Support", "Monthly Medical Review", "Free Wellness Starter Kit"]))
        ]
        for p in plans:
            cursor.execute("INSERT OR IGNORE INTO memberships VALUES (?, ?, ?, ?, ?, ?, ?, ?);", p)

        # 25-Day Programme Catalog
        cursor.execute("""
        INSERT OR IGNORE INTO wellness_programmes (id, title, duration_days, description)
        VALUES ('prog_25day', '25-Day Wellness Programme', 25, 'A structured, guided plan for visible and sustainable results.');
        """)

        for d in range(1, 26):
            week = (d - 1) // 7 + 1
            if week == 1:
                w_title = "Kickstart the routine, follow meal plan & build healthy habits."
            elif week == 2:
                w_title = "Stay consistent, improve activity & see early changes."
            elif week == 3:
                w_title = "Boost metabolism, enhance energy & stay on track."
            else:
                w_title = "Consolidate progress, assess results & plan your next steps."

            done = 1 if (mode == "demo" and d <= 5) else 0
            cursor.execute("""
            INSERT OR IGNORE INTO programme_days (id, programme_id, day_number, title, week_number, description, meals_guidance, exercise_guidance, mindfulness_guidance, is_completed)
            VALUES (?, 'prog_25day', ?, ?, ?, ?, ?, ?, ?, ?);
            """, (
                f'prog_day_{d}',
                d,
                f'Day {d} - {w_title}',
                week,
                f'Personalised Day {d} activities focused on balanced metabolism and healthy habit formation.',
                'Breakfast: Oats & berries, Lunch: Grilled paneer/chicken salad, Dinner: Steamed greens & broth',
                '30 min brisk walking + 15 min core activation',
                '10 min morning box breathing & gratitude meditation',
                done
            ))

        # Coaches Catalog with verified HD portraits
        coaches = [
            ('coach_priya', 'Priya Sharma', 'Senior Wellness Coach', json.dumps(['Weight Loss', 'Nutrition', 'Lifestyle']), 8, 4.9, 1240, '/assets/priya_coach.png', 'Certified clinical nutritionist and holistic lifestyle expert with 8+ years coaching 1200+ clients.', 1, 1),
            ('coach_rahul', 'Rahul Verma', 'Fitness & Strength Coach', json.dumps(['Exercise', 'Strength', 'HIIT']), 6, 4.8, 890, '/assets/coach_rahul.png', 'Specialised in functional mobility, fat loss conditioning, and posture alignment.', 0, 1),
            ('coach_neha', 'Neha Patil', 'Nutrition Specialist', json.dumps(['Diet Plan', 'PCOS', 'Weight Loss']), 7, 4.9, 1100, '/assets/coach_neha.png', 'Expert in therapeutic medical diets, hormonal balance, gut health, and clean eating.', 0, 1),
            ('coach_arjun', 'Arjun Desai', 'Lifestyle & Mindset Coach', json.dumps(['Habit Building', 'Mindset', 'Sleep']), 5, 4.8, 750, '/assets/coach_arjun.png', 'Helps high-performers break stress loops, master deep sleep, and build automatic routines.', 0, 0)
        ]
        for c in coaches:
            cursor.execute("INSERT OR IGNORE INTO coach_profiles VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);", c)

    # In clean mode, stop here! No user data pre-added!
    if mode == "clean":
        conn.commit()
        return

    # Seed Standard Member User if not present
    cursor.execute("SELECT id FROM users WHERE username = 'member' OR id = 'user_member';")
    if not cursor.fetchone():
        cursor.execute("""
        INSERT INTO users (id, username, name, email, password_hash, mobile, age, gender)
        VALUES ('user_member', 'member', 'Wellness Member', 'member@wellbeing.com', 'password123', '+91 9876543210', 28, 'Female');
        """)

        cursor.execute("""
        INSERT INTO user_profiles (user_id, avatar_url, height_cm, start_weight_kg, current_weight_kg, goal_weight_kg, daily_score, streak_days, membership_plan, membership_days_left)
        VALUES ('user_member', '/assets/user_avatar.png', 170.0, 75.0, 71.5, 68.0, 80, 5, '1 Month Plan (Active)', 25);
        """)

        # Attach default user goals
        for gid in ['goal_weight', 'goal_fitness', 'goal_overall']:
            cursor.execute("INSERT OR IGNORE INTO user_wellness_goals VALUES ('user_member', ?);", (gid,))

        # Subscriptions
        cursor.execute("""
        INSERT OR IGNORE INTO subscriptions (id, user_id, membership_id, status, start_date, end_date, is_trial)
        VALUES ('sub_member_1', 'user_member', 'plan_1m', 'active', '2026-10-20', '2026-11-20', 0);
        """)

        # Daily Checklist for today
        today_str = date.today().isoformat()
        cursor.execute("""
        INSERT OR IGNORE INTO daily_checklists (id, user_id, date, day_number, meals_completed, meals_target, shake_completed, shake_target, water_current_l, water_target_l, exercise_current_min, exercise_target_min, steps_current, steps_target, snacks_completed, snacks_target, daily_weight_kg, score)
        VALUES ('chk_today', 'user_member', ?, 5, 3, 3, 1, 1, 2.5, 2.5, 30, 30, 6240, 10000, 1, 1, 71.5, 80);
        """, (today_str,))

        # Initial Chat Messages
        initial_messages = [
            ('msg_1', 'user_member', 'user', "Hi Coach, I've completed today's workout and meal plan. Is this meal okay for dinner?", None, '2026-11-14 10:24:00'),
            ('msg_2', 'user_member', 'coach', "Hi! 👋 Yes, your dinner looks good. It's balanced and supports your wellness goals. Keep it up! 💪", json.dumps({
                'title': 'Recommended Dinner Options',
                'subtitle': 'High protein • Low calorie',
                'action': 'View Recipe'
            }), '2026-11-14 10:28:00'),
            ('msg_3', 'user_member', 'user', "Great, Thank you! 😊", None, '2026-11-14 10:30:00')
        ]
        for m in initial_messages:
            cursor.execute("INSERT OR IGNORE INTO chat_messages VALUES (?, ?, ?, ?, ?, ?);", m)

        # Meal Logs
        cursor.execute("""
        INSERT OR IGNORE INTO meal_logs (id, user_id, meal_type, notes, image_url, calories, protein_g, carbs_g, fats_g)
        VALUES ('meal_1', 'user_member', 'Breakfast', 'Oats with banana, berries and nuts.', '/assets/food_oats_bowl.png', 320, 18.0, 45.0, 8.0);
        """)

        # Follow-Ups
        followups = [
            ('fol_1', 'user_member', 'Day 3 - Initial Check-in', 3, 'Mar 03, 2026', '11:00 AM', 'Completed', 'Review your start, plan adherence and initial progress.'),
            ('fol_2', 'user_member', 'Day 7 - Progress Review', 7, 'Mar 07, 2026', '11:00 AM', 'Completed', 'Track changes, address challenges and fine-tune your plan.'),
            ('fol_3', 'user_member', 'Day 15 - Mid-Program Review', 15, 'Mar 15, 2026', '11:00 AM', 'Upcoming', 'Assess your progress, update goals and boost results.'),
            ('fol_4', 'user_member', 'Day 25 - Final Review', 25, 'Mar 25, 2026', '11:00 AM', 'Upcoming', 'See your final results, celebrate achievements and plan the next phase.')
        ]
        for f in followups:
            cursor.execute("INSERT OR IGNORE INTO follow_ups VALUES (?, ?, ?, ?, ?, ?, ?, ?);", f)

        # Family Members
        fmembers = [
            ('fam_1', 'user_member', 'Sunita Member', 'Spouse', 'Active'),
            ('fam_2', 'user_member', 'Aarav Member', 'Son', 'Active'),
            ('fam_3', 'user_member', 'Ramachandra Member', 'Father', 'Active')
        ]
        for fm in fmembers:
            cursor.execute("INSERT OR IGNORE INTO family_members VALUES (?, ?, ?, ?, ?);", fm)

        # Rewards
        cursor.execute("""
        INSERT OR IGNORE INTO rewards (user_id, referral_code, total_earned_inr, pending_inr, reward_per_referral)
        VALUES ('user_member', 'WELL200', 600, 200, 200);
        """)

        referral_list = [
            ('ref_1', 'user_member', 'WELL200', 'Amit Shah', 'Completed (Paid)', 1, 200),
            ('ref_2', 'user_member', 'WELL200', 'Pooja Hegde', 'Completed (Paid)', 1, 200),
            ('ref_3', 'user_member', 'WELL200', 'Rohan Kulkarni', 'Pending Payment', 0, 200)
        ]
        for r in referral_list:
            cursor.execute("""
            INSERT OR IGNORE INTO referrals (id, user_id, referral_code, friend_name, status, payment_verified, reward_inr, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP);
            """, r)

    # Seed Super Admin User in admin_users if not present
    cursor.execute("SELECT id FROM admin_users WHERE username = 'admin' OR id = 'admin_super';")
    if not cursor.fetchone():
        try:
            from backend.security import hash_password
            admin_hash = hash_password("Admin@WWC2026")
        except Exception:
            admin_hash = "Admin@WWC2026"
        cursor.execute("""
        INSERT INTO admin_users (id, username, name, email, password_hash, role, permissions, phone, is_active)
        VALUES ('admin_super', 'admin', 'Dr. Ramesh Hegde', 'admin@wellbeing.com', ?, 'super_admin', '["all", "view_customers", "edit_customers", "export_data", "manage_memberships", "manage_payments", "manage_services", "send_communications", "system_settings"]', '+91 9845012345', 1);
        """, (admin_hash,))

    conn.commit()

if __name__ == "__main__":
    init_db()
    print("Database initialised and seeded successfully!")
