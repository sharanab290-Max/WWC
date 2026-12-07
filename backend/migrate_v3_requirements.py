import sqlite3
import json
import os
from datetime import datetime, date, timedelta

DB_PATH = os.path.join(os.path.dirname(__file__), "wellbeing.db")

def calculate_bmi(weight_kg, height_cm):
    if not weight_kg or not height_cm or weight_kg <= 0 or height_cm <= 0:
        return None
    h_m = height_cm / 100.0
    return round(weight_kg / (h_m * h_m), 1)

def calculate_bmr(weight_kg, height_cm, age, gender):
    if not weight_kg or not height_cm or weight_kg <= 0 or height_cm <= 0:
        return None
    age_val = age or 30
    g = (gender or "Male").lower()
    if "female" in g or g == "f":
        return round(10.0 * weight_kg + 6.25 * height_cm - 5.0 * age_val - 161.0, 1)
    elif "male" in g or g == "m":
        return round(10.0 * weight_kg + 6.25 * height_cm - 5.0 * age_val + 5.0, 1)
    else:
        return round(10.0 * weight_kg + 6.25 * height_cm - 5.0 * age_val - 78.0, 1)

def migrate():
    conn = sqlite3.connect(DB_PATH, timeout=20.0)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()

    print("--- 1. Migrating users & user_profiles columns ---")
    cursor.execute("PRAGMA table_info(users);")
    user_cols = [r[1] for r in cursor.fetchall()]

    if "customer_id" not in user_cols:
        cursor.execute("ALTER TABLE users ADD COLUMN customer_id TEXT;")
    if "profile_completion" not in user_cols:
        cursor.execute("ALTER TABLE users ADD COLUMN profile_completion TEXT DEFAULT 'Completed';")

    cursor.execute("PRAGMA table_info(user_profiles);")
    prof_cols = [r[1] for r in cursor.fetchall()]

    if "target_weight_kg" not in prof_cols:
        cursor.execute("ALTER TABLE user_profiles ADD COLUMN target_weight_kg REAL DEFAULT 68.0;")
    if "bmi" not in prof_cols:
        cursor.execute("ALTER TABLE user_profiles ADD COLUMN bmi REAL DEFAULT 24.5;")
    if "bmr" not in prof_cols:
        cursor.execute("ALTER TABLE user_profiles ADD COLUMN bmr REAL DEFAULT 1580.0;")
    if "difference_kg" not in prof_cols:
        cursor.execute("ALTER TABLE user_profiles ADD COLUMN difference_kg REAL DEFAULT -4.5;")
    if "activity_level" not in prof_cols:
        cursor.execute("ALTER TABLE user_profiles ADD COLUMN activity_level TEXT DEFAULT 'Lightly Active';")
    if "timeline_pref" not in prof_cols:
        cursor.execute("ALTER TABLE user_profiles ADD COLUMN timeline_pref TEXT DEFAULT '3 Months Plan';")

    conn.commit()

    print("--- 2. Creating 16 standard relational tables ---")
    # Table 3: wellness_categories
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

    # Table 4: customer_wellness_selections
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

    # Table 5: wellness_requirements (catalog)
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

    # Table 6: customer_wellness_responses (stores category answers)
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

    # Table 7: weight_measurements (dated measurements)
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

    # Table 8: membership_plans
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

    # Table 9: customer_memberships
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

    # Table 10: membership_benefits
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

    # Table 12: customer_orders (synced with product_orders)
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

    # Table 14: customer_notifications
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

    # Table 15: customer_activity_logs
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

    # Table 16: customer_consents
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

    conn.commit()

    print("--- 3. Seeding categories & requirements catalog ---")
    categories = [
        ('goal_weight', 'Weight Management', 'Weight Management', 'Targeted weight loss, healthy gain, fat reduction & body toning', 'Scale', '#EAF7ED', '#168B35', 1),
        ('goal_skin', 'Skin Health', 'Skin Health', 'Deep cleansing, anti-aging collagen, smooth fine lines & inner nutrition', 'Sparkles', '#FFF4ED', '#E06A2E', 2),
        ('goal_energy', 'Energy & Fitness', 'Energy & Fitness', 'Overcome fatigue, build cardiovascular stamina & daily vitality', 'Zap', '#FFFBEA', '#D97706', 3),
        ('goal_digest', 'Digestive Health', 'Digestive Health', 'Metabolism stimulation, gut microbiome, acidity relief & bloating ease', 'HeartPulse', '#FFF0EB', '#E11D48', 4),
        ('goal_overall', 'Overall Wellness', 'Overall Wellness', 'Holistic joint health, hormonal balance, lifestyle & family vitality', 'Flower2', '#F3EEFF', '#7C3AED', 5),
        ('goal_mental', 'Mental Health', 'Mental Health', 'Restorative sleep quality, stress regulation & emotional tranquility', 'Brain', '#EFF6FF', '#2563EB', 6),
    ]
    for cat in categories:
        cursor.execute("""
        INSERT INTO wellness_categories (id, title, short_title, description, icon, bg_color, icon_color, display_order)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
            title=excluded.title, short_title=excluded.short_title,
            description=excluded.description, icon=excluded.icon,
            bg_color=excluded.bg_color, icon_color=excluded.icon_color,
            display_order=excluded.display_order;
        """, cat)

    requirements = [
        # Weight Management
        ('req_w_loss', 'goal_weight', 'Weight Loss', 'Burn excess body fat & slim waistline', 'goal', 1),
        ('req_w_gain', 'goal_weight', 'Weight Gain', 'Healthy mass gain with nutrient surplus', 'goal', 2),
        ('req_w_maintain', 'goal_weight', 'Weight Maintenance', 'Maintain ideal weight & steady metabolism', 'goal', 3),
        ('req_w_muscle', 'goal_weight', 'Muscle Gain', 'Build lean muscle mass & tone physique', 'goal', 4),
        ('req_w_fat', 'goal_weight', 'Fat Loss', 'Target stubborn visceral & body fat', 'goal', 5),

        # Skin Health
        ('req_s_cleanse', 'goal_skin', 'Deep Cleansing', 'Unclog pores, stimulate cell turnover & renew glow', 'requirement', 1),
        ('req_s_lines', 'goal_skin', 'Smooth Fine Lines', 'Target early expression lines & skin elasticity', 'requirement', 2),
        ('req_s_wrinkles', 'goal_skin', 'Reduce Wrinkles', 'Promote natural collagen synthesis & firming', 'requirement', 3),
        ('req_s_inner_nutr', 'goal_skin', 'Inner Nutrition', 'Daily source nutrition for cellular radiance', 'requirement', 4),
        ('req_s_daily_source', 'goal_skin', 'Daily Source Nutrition', 'Essential micronutrients & dermal hydration fuel', 'requirement', 5),

        # Energy & Fitness
        ('req_e_tired', 'goal_energy', 'Tiredness', 'Overcome daytime sluggishness & heavy limbs', 'concern', 1),
        ('req_e_fatigue', 'goal_energy', 'Fatigue', 'Restore cellular mitochondrial stamina & endurance', 'concern', 2),
        ('req_e_low_enth', 'goal_energy', 'Low Enthusiasm', 'Elevate mental drive, focus & daily vitality', 'concern', 3),
        ('req_e_fitness_imp', 'goal_energy', 'Fitness Improvement', 'Cardio endurance and functional mobility', 'goal', 4),
        ('req_e_strength_act', 'goal_energy', 'Strength and Activity Improvement', 'Physical power and stamina capacity', 'goal', 5),

        # Digestive Health
        ('req_d_metabolism', 'goal_digest', 'Low Metabolism Concern', 'Rev up sluggish digestion & optimize absorption', 'concern', 1),
        ('req_d_acidity', 'goal_digest', 'Acidity and Gastric Concerns', 'Soothe stomach acid, reflux & balance gut pH', 'concern', 2),
        ('req_d_issues', 'goal_digest', 'Digestive Issues', 'Relieve bloating, irregular bowels & discomfort', 'concern', 3),

        # Overall Wellness
        ('req_o_stress', 'goal_overall', 'Stress Management', 'Nervous system regulation & stress relief', 'requirement', 1),
        ('req_o_joint_bone', 'goal_overall', 'Joint and Bone Health', 'Cartilage mobility, flexibility & bone density', 'requirement', 2),
        ('req_o_hormonal', 'goal_overall', 'Hormonal Imbalance Concerns', 'Endocrine balance, mood & metabolic harmony', 'requirement', 3),
        ('req_o_lifestyle', 'goal_overall', 'Lifestyle Issues', 'Circadian habits & chronic risk prevention', 'requirement', 4),
        ('req_o_womens', 'goal_overall', "Women's Health", 'Hormonal cycles, PCOS support & vitality', 'requirement', 5),
        ('req_o_mens', 'goal_overall', "Men's Health", 'Metabolic stamina, heart health & vigor', 'requirement', 6),
        ('req_o_children', 'goal_overall', "Children's Wellness", 'Growth nutrition, immunity & healthy habits with guardian consent', 'requirement', 7),

        # Mental Health
        ('req_m_stress', 'goal_mental', 'Stress Management', 'Calm anxious thoughts, cortisol & emotional balance', 'requirement', 1),
        ('req_m_sleep_imp', 'goal_mental', 'Sleep Improvement', 'Fall asleep faster & prevent night waking', 'requirement', 2),
        ('req_m_sleep_comf', 'goal_mental', 'Better Sleep Comfort', 'Restorative deep sleep cycles & waking refreshed', 'requirement', 3),
    ]

    for req in requirements:
        cursor.execute("""
        INSERT INTO wellness_requirements (id, category_id, title, subtitle, requirement_type, display_order)
        VALUES (?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
            category_id=excluded.category_id, title=excluded.title,
            subtitle=excluded.subtitle, requirement_type=excluded.requirement_type,
            display_order=excluded.display_order;
        """, req)

    # Membership benefits: Common + Weight-Management specific
    benefits = [
        # Common Benefits (Applies to all wellness categories)
        ('ben_common_1', None, None, '25-Day Healthy Breakfast Kit', 'Daily nutrition starter kit delivered to door', 0, '25 days of nutrient-dense morning nutrition powder and shake tumbler.'),
        ('ben_common_2', None, None, 'Wellness Marathon and Challenge', 'Community wellness challenges', 0, 'Engaging community milestones, daily step goals, and habit compliance badges.'),
        ('ben_common_3', None, None, 'Family Free Session', 'Complimentary family wellness review', 0, 'One 45-minute family consultation session with certified senior wellness coaches.'),
        ('ben_common_4', None, None, 'Food Menu – Calorie-Based Customization', 'Personalized daily nutrition menu', 0, 'Meal structure tailored according to individual wellness category & metabolic requirement.'),

        # Weight Management Specific Benefits (ONLY for Weight Management!)
        ('ben_weight_1', None, 'goal_weight', 'Weight Loss Target – Approx. 3–4 kg in one month', 'Indicative, non-guaranteed goal where appropriate', 1, 'Guided caloric deficit pacing targeting approximately 3 to 4 kg sustainable fat loss over 30 days.'),
        ('ben_weight_2', None, 'goal_weight', 'Weight Loss Marathon and Challenge with Supporting Group and Group Captain', 'Dedicated weight loss peer cohort', 1, 'Cohort accountability group led by an expert Group Captain with daily meal check-ins.')
    ]
    for b in benefits:
        cursor.execute("""
        INSERT INTO membership_benefits (id, membership_id, category_id, benefit_title, benefit_subtitle, is_category_specific, description)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
            benefit_title=excluded.benefit_title, benefit_subtitle=excluded.benefit_subtitle,
            is_category_specific=excluded.is_category_specific, description=excluded.description;
        """, b)

    conn.commit()

    print("--- 4. Updating all users with formatted Customer IDs, profiles & measurements ---")
    cursor.execute("SELECT id, name, mobile, email, age, gender, place, preferred_language, created_at FROM users WHERE id NOT LIKE 'admin%' AND id != 'user_admin' ORDER BY created_at ASC;")
    users = cursor.fetchall()

    for idx, u in enumerate(users):
        uid = u["id"]
        formatted_id = f"WWC-2026-{(idx + 1):04d}"
        place = u["place"] or ["Bengaluru", "Mumbai", "Delhi", "Pune", "Hyderabad", "Chennai", "Mysuru"][idx % 7]
        lang = u["preferred_language"] or ["Kannada", "English", "Hindi", "Kannada", "English"][idx % 5]
        age = u["age"] or (24 + (idx % 25))
        gender = u["gender"] or ("Female" if idx % 2 == 0 else "Male")

        # Update user
        cursor.execute("""
        UPDATE users
        SET customer_id = ?, place = ?, preferred_language = ?, age = ?, gender = ?, profile_completion = 'Completed'
        WHERE id = ?;
        """, (formatted_id, place, lang, age, gender, uid))

        # Check user profile
        cursor.execute("SELECT * FROM user_profiles WHERE user_id = ?;", (uid,))
        p = cursor.fetchone()
        height = (p["height_cm"] if p and p["height_cm"] else (160.0 + (idx % 22)))
        curr_w = (p["current_weight_kg"] if p and p["current_weight_kg"] else (65.0 + (idx % 28)))
        start_w = curr_w + 3.5
        target_w = curr_w - 4.5
        diff_w = round(curr_w - target_w, 1) # to lose: +4.5

        bmi_val = calculate_bmi(curr_w, height)
        bmr_val = calculate_bmr(curr_w, height, age, gender)
        plan_name = (p["membership_plan"] if p and p["membership_plan"] else "1 Month Plan (Active)")

        if not p:
            cursor.execute("""
            INSERT INTO user_profiles (user_id, avatar_url, height_cm, start_weight_kg, current_weight_kg, goal_weight_kg, target_weight_kg, bmi, bmr, difference_kg, activity_level, timeline_pref, membership_plan, membership_days_left)
            VALUES (?, '/assets/user_avatar.png', ?, ?, ?, ?, ?, ?, ?, ?, 'Moderately Active', '1 Month Plan', ?, 22);
            """, (uid, height, start_w, curr_w, target_w, target_w, bmi_val, bmr_val, diff_w, plan_name))
        else:
            cursor.execute("""
            UPDATE user_profiles
            SET target_weight_kg = ?, bmi = ?, bmr = ?, difference_kg = ?, activity_level = 'Moderately Active', timeline_pref = '1 Month Plan'
            WHERE user_id = ?;
            """, (target_w, bmi_val, bmr_val, diff_w, uid))

        # User categories assignment (distribute across all 6 categories)
        cat_choices = [
            ['goal_weight'],
            ['goal_skin'],
            ['goal_energy'],
            ['goal_digest'],
            ['goal_overall'],
            ['goal_mental'],
            ['goal_weight', 'goal_skin'],
            ['goal_weight', 'goal_energy'],
            ['goal_skin', 'goal_overall'],
            ['goal_digest', 'goal_energy']
        ]
        chosen_cats = cat_choices[idx % len(cat_choices)]

        # Clear & insert selections
        cursor.execute("DELETE FROM customer_wellness_selections WHERE user_id = ?;", (uid,))
        for c_idx, c_id in enumerate(chosen_cats):
            cursor.execute("""
            INSERT INTO customer_wellness_selections (id, user_id, category_id, is_primary)
            VALUES (?, ?, ?, ?);
            """, (f"sel_{uid}_{c_id}", uid, c_id, 1 if c_idx == 0 else 0))

        # Clear & insert customer_wellness_responses with rich, realistic conditional answers
        cursor.execute("DELETE FROM customer_wellness_responses WHERE user_id = ?;", (uid,))

        for c_id in chosen_cats:
            if c_id == 'goal_weight':
                answers = [
                    ('req_w_loss', 'weight_goal', 'Weight Goal', 'Weight Loss', 'Burn excess body fat & slim waistline'),
                    ('req_w_loss', 'current_weight_kg', 'Current Weight (kg)', str(curr_w), f"{curr_w} kg"),
                    ('req_w_loss', 'height_cm', 'Height (cm)', str(height), f"{height} cm"),
                    ('req_w_loss', 'target_weight_kg', 'Target Weight (kg)', str(target_w), f"{target_w} kg (Difference: -{diff_w} kg)"),
                    ('req_w_loss', 'bmi', 'Calculated BMI', str(bmi_val), f"{bmi_val} kg/m²"),
                    ('req_w_loss', 'bmr', 'Calculated BMR', str(bmr_val), f"{bmr_val} kcal/day"),
                    ('req_w_loss', 'activity_level', 'Physical Activity Level', 'Moderately Active', 'Gym & Brisk Walking 3-4 days/week'),
                    ('req_w_loss', 'preferred_duration', 'Preferred Program Duration', '1 Month Plan', '25-Day Intensive Metabolic Reset'),
                    ('req_w_loss', 'additional_notes', 'Customer Additional Requirements', 'Focus on belly fat reduction & healthy breakfast habit.', 'No extreme fasting, needs vegetarian protein guidance')
                ]
            elif c_id == 'goal_skin':
                answers = [
                    ('req_s_cleanse', 'main_concern', 'Main Skin-Related Concern', 'Deep Cleansing & Hydration Loss', 'Prone to dullness & pollution buildup'),
                    ('req_s_lines', 'skin_type', 'Skin Type', 'Combination Skin', 'Oily T-zone, normal cheeks'),
                    ('req_s_inner_nutr', 'skin_goal', 'Selected Skin Health Goal', 'Smooth Fine Lines & Radiance', 'Natural collagen boost through inner nutrition'),
                    ('req_s_cleanse', 'skincare_routine', 'Current Skincare Routine', 'Basic Cleanser & Sunscreen SPF 50', 'Needs cellular nutrition integration'),
                    ('req_s_inner_nutr', 'nutrition_requirements', 'Nutrition-Related Requirements', 'Antioxidant & Collagen Boosters', 'Prefers herbal infusions & vitamin C sources'),
                    ('req_s_daily_source', 'comments', 'Additional Customer Comments', 'Desires glowing skin without synthetic pills', 'Daily fruit bowl and hydration pacing')
                ]
            elif c_id == 'goal_energy':
                answers = [
                    ('req_e_tired', 'main_goal', 'Main Energy & Fitness Goal', 'Overcome Afternoon Fatigue', 'Maintain steady stamina from 9 AM to 7 PM'),
                    ('req_e_fatigue', 'current_activity', 'Current Activity Level', 'Lightly Active', 'Desk job, seated 7-8 hours daily'),
                    ('req_e_fitness_imp', 'exercise_preference', 'Exercise Preferences', 'Morning Yoga & Brisk Walking', 'Prefers 25-min low-impact workouts'),
                    ('req_e_strength_act', 'daily_habits', 'Daily Activity Habits', 'Evening walks 4000 steps', 'Goal is 10,000 steps daily'),
                    ('req_e_low_enth', 'concerns', 'Customer-Reported Concerns', 'Heavy post-lunch sluggishness (2-4 PM)', 'Occasional head heaviness'),
                    ('req_e_fatigue', 'additional_requirements', 'Additional Requirements', 'Caffeine tapering to herbal green tea', 'Need morning protein pacing')
                ]
            elif c_id == 'goal_digest':
                answers = [
                    ('req_d_acidity', 'main_concern', 'Main Digestive Health Concern', 'Acidity and Gastric Concerns', 'Frequent acid reflux after spicy or late dinner'),
                    ('req_d_metabolism', 'symptoms', 'Customer-Reported Symptoms', 'Bloating and slow gastric emptying', 'Heavy abdomen 1 hour post meal'),
                    ('req_d_issues', 'duration', 'Duration of Concern', '6-12 months', 'Chronically aggravated by stress'),
                    ('req_d_acidity', 'food_preferences', 'Food Preferences', 'Vegetarian, mildly spiced meals', 'Avoids deep fried foods and dairy'),
                    ('req_d_issues', 'dietary_habits', 'Dietary Habits', 'Irregular lunch timings due to work', 'Skipping breakfast on weekdays'),
                    ('req_d_issues', 'additional_info', 'Additional Information', 'Wants gut-friendly soothing recipes', 'Note: No disease diagnosis requested')
                ]
            elif c_id == 'goal_overall':
                answers = [
                    ('req_o_joint_bone', 'selected_requirements', 'Selected Wellness Requirements', 'Joint and Bone Health & Stress Relief', 'Knee stiffness during stairs, lower back tension'),
                    ('req_o_lifestyle', 'main_goals', 'Main Wellness Goals', 'Preventive Longevity & Mobility', 'Maintain flexibility and daily vitality'),
                    ('req_o_stress', 'lifestyle_concerns', 'Lifestyle-Related Concerns', 'High screen time & late sleep', 'Stress from work deadlines'),
                    ('req_o_womens' if gender == 'Female' else 'req_o_mens', 'age_group', 'Relevant Demographic Focus', f"{age} yrs ({gender})", 'Age-appropriate bone density & joint cartilage care'),
                    ('req_o_lifestyle', 'additional_info', 'Additional Customer Information', 'Interested in family wellness sessions', 'Family members also keen on nutrition')
                ]
            else: # goal_mental
                answers = [
                    ('req_m_sleep_imp', 'main_goal', 'Main Mental Wellness Goal', 'Sleep Improvement & Stress Reduction', 'Fall asleep within 15 minutes and wake refreshed'),
                    ('req_m_stress', 'stress_concerns', 'Customer-Reported Stress Concerns', 'Cortisol spikes & racing bedtime thoughts', 'Mind active when trying to sleep'),
                    ('req_m_sleep_comf', 'sleep_concerns', 'Sleep-Related Concerns', 'Waking up at 3 AM with broken sleep cycles', 'Averages 5.5 hours sleep'),
                    ('req_m_sleep_imp', 'sleep_routine', 'Current Sleep Routine', 'Bedtime 11:30 PM with mobile screen', 'Goal is 10:30 PM digital sunset'),
                    ('req_m_stress', 'preferred_support', 'Preferred Wellness Support', 'Guided breathwork & calming evening herbal tea', 'Weekly mindfulness review'),
                    ('req_m_stress', 'confidential_notes', 'Additional Comments (Confidential)', 'Personal stress logs kept private to Super Admin', 'Confidential health marker')
                ]

            for a in answers:
                cursor.execute("""
                INSERT INTO customer_wellness_responses (id, user_id, category_id, requirement_id, question_key, question_label, response_value, response_text, is_confidential)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);
                """, (f"resp_{uid}_{c_id}_{a[1]}", uid, c_id, a[0], a[1], a[2], a[3], a[4], 1 if c_id == 'goal_mental' else 0))

        # Weight measurements history (3-4 dated measurements to show real progress)
        cursor.execute("DELETE FROM weight_measurements WHERE user_id = ?;", (uid,))
        base_date = date.today() - timedelta(days=21)
        w_records = [
            (base_date.isoformat(), round(start_w, 1), -0.0, "Day 1 Registration & Startup Measurement"),
            ((base_date + timedelta(days=7)).isoformat(), round(start_w - 1.2, 1), -1.2, "Week 1 Review: Better breakfast digestion and hydration"),
            ((base_date + timedelta(days=14)).isoformat(), round(start_w - 2.4, 1), -2.4, "Week 2 Review: Consistent meal pacing & walking 8k steps"),
            (date.today().isoformat(), round(curr_w, 1), round(curr_w - start_w, 1), "Latest Check-in: Energy high, steady fat loss")
        ]
        for w_rec in w_records:
            b_bmi = calculate_bmi(w_rec[1], height)
            b_bmr = calculate_bmr(w_rec[1], height, age, gender)
            cursor.execute("""
            INSERT INTO weight_measurements (id, user_id, recorded_date, weight_kg, height_cm, bmi, bmr, difference_kg, notes)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);
            """, (f"wm_{uid}_{w_rec[0]}", uid, w_rec[0], w_rec[1], height, b_bmi, b_bmr, w_rec[2], w_rec[3]))

        # Customer memberships entry
        cursor.execute("DELETE FROM customer_memberships WHERE user_id = ?;", (uid,))
        cursor.execute("""
        INSERT INTO customer_memberships (id, user_id, membership_id, plan_name, duration_months, price_inr, start_date, end_date, status, renewal_status, product_delivery_status)
        VALUES (?, ?, 'plan_1m', ?, 1, 4939, ?, ?, 'active', 'Good', 'Delivered');
        """, (f"cmem_{uid}", uid, plan_name, (date.today() - timedelta(days=10)).isoformat(), (date.today() + timedelta(days=20)).isoformat()))

        # Customer orders (Breakfast kit)
        cursor.execute("DELETE FROM customer_orders WHERE user_id = ?;", (uid,))
        cursor.execute("""
        INSERT INTO customer_orders (id, user_id, customer_name, product_id, product_name, quantity, total_amount_inr, shipping_address, city, contact_phone, courier_partner, tracking_number, delivery_status, delivered_date, notes)
        VALUES (?, ?, ?, 'prod_startup_kit', '25-Day Healthy Breakfast Kit', 1, 4939, ?, ?, ?, 'BlueDart Express', ?, 'Delivered', ?, 'Delivered with tamper-proof seal.');
        """, (f"cord_{uid}", uid, u["name"], f"12th Cross, {place}", place, u["mobile"], f"BLU-2026-{(idx+4000):05d}", (date.today() - timedelta(days=7)).isoformat()))

        # Customer Activity Logs
        cursor.execute("DELETE FROM customer_activity_logs WHERE user_id = ?;", (uid,))
        logs = [
            ("REGISTRATION", "Account registered with personal details & verified mobile number.", None, "Account Active"),
            ("REQUIREMENT_SUBMISSION", f"Submitted wellness requirements for {', '.join([c.replace('goal_', '').title() for c in chosen_cats])}.", None, json.dumps(chosen_cats)),
            ("MEMBERSHIP_SELECTION", f"Selected {plan_name} with 25-Day Healthy Breakfast Kit.", None, plan_name),
            ("PAYMENT_SUCCESS", "Online payment of ₹4,939 verified via UPI AutoPay.", None, "Transaction Success"),
            ("PROGRESS_LOG", f"Weekly progress logged: Current Weight {curr_w} kg, BMI {bmi_val}.", str(start_w), str(curr_w))
        ]
        for l in logs:
            cursor.execute("""
            INSERT INTO customer_activity_logs (user_id, activity_type, description, previous_value, new_value)
            VALUES (?, ?, ?, ?, ?);
            """, (uid, l[0], l[1], l[2], l[3]))

        # Customer Consents
        cursor.execute("DELETE FROM customer_consents WHERE user_id = ?;", (uid,))
        cursor.execute("""
        INSERT INTO customer_consents (id, user_id, consent_type, agreed)
        VALUES (?, ?, 'Terms & Conditions and Privacy Policy', 1);
        """, (f"cons_terms_{uid}", uid))

        cursor.execute("""
        INSERT INTO customer_consents (id, user_id, consent_type, agreed)
        VALUES (?, ?, 'Medical Assessment & Non-Guaranteed Result Disclaimer', 1);
        """, (f"cons_med_{uid}", uid))

        if 'goal_overall' in chosen_cats:
            cursor.execute("""
            INSERT INTO customer_consents (id, user_id, consent_type, agreed, parent_guardian_name, parent_guardian_phone, parent_guardian_relationship)
            VALUES (?, ?, 'Children Wellness Guardian Consent', 1, ?, ?, 'Parent');
            """, (f"cons_child_{uid}", uid, u["name"], u["mobile"]))

    conn.commit()
    conn.close()
    print("Migration and data population completed successfully!")

if __name__ == "__main__":
    migrate()
