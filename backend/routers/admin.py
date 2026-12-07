from fastapi import APIRouter, HTTPException, Query, Response, Depends, Header
from backend.security import verify_super_admin, hash_password, verify_password, create_admin_session, revoke_admin_session
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import json
import csv
import io
from datetime import datetime, date, timedelta
from backend.database import get_connection

router = APIRouter(prefix="/api/admin", tags=["Admin"])

# Models
class AdminLoginRequest(BaseModel):
    username_or_email: str
    password: str

class UpdateCustomerRequest(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    mobile: Optional[str] = None
    age: Optional[int] = None
    gender: Optional[str] = None
    place: Optional[str] = None
    preferred_language: Optional[str] = None
    status: Optional[str] = None # active, inactive, blocked
    admin_name: Optional[str] = "Admin"

class AddCustomerNoteRequest(BaseModel):
    admin_name: str
    note_text: str
    priority: Optional[str] = "normal" # low, normal, high, urgent

class UpdateMembershipRequest(BaseModel):
    membership_id: str
    plan_name: str
    status: str # active, expired, cancelled
    end_date: Optional[str] = None
    record_payment: Optional[bool] = False
    payment_method: Optional[str] = "UPI"
    amount_inr: Optional[int] = 0
    admin_name: Optional[str] = "Admin"

class UpdateDeliveryRequest(BaseModel):
    delivery_status: str # Pending, Dispatched, In Transit, Delivered, Returned
    courier_partner: Optional[str] = "BlueDart Express"
    tracking_number: Optional[str] = None
    notes: Optional[str] = None
    admin_name: Optional[str] = "Admin"

class SendCommunicationRequest(BaseModel):
    user_id: Optional[str] = None # None for broadcast
    channel: str # WhatsApp, SMS, Email, Push
    template_type: str # Renewal Reminder, Breakfast Delivery, Family Session, Welcome Onboarding, Motivational Checkin, Announcement
    subject: Optional[str] = ""
    message_body: str
    admin_name: Optional[str] = "Admin"

class RefundRequest(BaseModel):
    refund_amount_inr: Optional[int] = None
    reason: str
    admin_name: Optional[str] = "Admin"

class AdminUserCreateRequest(BaseModel):
    username: str
    name: str
    email: str
    password: str
    role: Optional[str] = "super_admin"
    permissions: Optional[List[str]] = None
    phone: Optional[str] = ""
    admin_name: Optional[str] = "Super Admin"

class CreateCustomerRequest(BaseModel):
    name: str
    mobile: str
    email: Optional[str] = ""
    age: Optional[int] = 30
    gender: Optional[str] = "Male"
    place: Optional[str] = "Bengaluru"
    preferred_language: Optional[str] = "English"
    primary_category: Optional[str] = "Weight Management"
    membership_plan: Optional[str] = "1 Month Plan"
    payment_status: Optional[str] = "Success"
    amount_inr: Optional[int] = 4939
    height_cm: Optional[float] = 172.0
    current_weight_kg: Optional[float] = 78.0
    target_weight_kg: Optional[float] = 72.0
    admin_name: Optional[str] = "Super Admin"

class ProductCreateRequest(BaseModel):
    name: str
    category: str
    price_inr: int
    cost_inr: Optional[int] = 0
    stock_qty: Optional[int] = 50
    low_stock_threshold: Optional[int] = 15
    sku: str
    description: Optional[str] = ""
    benefits: Optional[str] = ""
    image_url: Optional[str] = "/assets/startup_kit_thumb.jpg"

class ProductUpdateRequest(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    price_inr: Optional[int] = None
    stock_qty: Optional[int] = None
    low_stock_threshold: Optional[int] = None
    description: Optional[str] = None

class MembershipCreateRequest(BaseModel):
    name: str
    duration_months: int
    price_inr: int
    original_price_inr: Optional[int] = None
    discount_label: Optional[str] = ""
    features: Optional[List[str]] = None

class ChangePasswordRequest(BaseModel):
    old_password: str
    new_password: str

# Audit Log Helper
def log_admin_activity(cursor, admin_id: str, admin_name: str, action: str, target_type: str, target_id: str, details: str):
    try:
        cursor.execute("""
        INSERT INTO admin_activity_logs (admin_id, admin_name, action, target_type, target_id, details)
        VALUES (?, ?, ?, ?, ?, ?);
        """, (admin_id, admin_name, action, target_type, target_id, details))
    except Exception as e:
        print("Log error:", e)

# 1. Admin Login (Public endpoint exclusively for Super Admin credentials)
@router.post("/login")
def admin_login(req: AdminLoginRequest):
    conn = get_connection()
    cursor = conn.cursor()
    ident = req.username_or_email.strip().lower()

    cursor.execute("""
    SELECT * FROM admin_users
    WHERE (LOWER(username) = ? OR LOWER(email) = ?) AND is_active = 1;
    """, (ident, ident))
    admin_row = cursor.fetchone()

    if not admin_row or not verify_password(req.password.strip(), admin_row["password_hash"]) or admin_row["role"] != "super_admin":
        conn.close()
        raise HTTPException(status_code=401, detail="Invalid Super Admin credentials or unauthorized role.")

    admin = dict(admin_row)

    # Automatically upgrade legacy plaintext password to salted PBKDF2 hash
    if not admin_row["password_hash"].startswith("pbkdf2:sha256:"):
        new_hash = hash_password(req.password.strip())
        cursor.execute("UPDATE admin_users SET password_hash = ? WHERE id = ?;", (new_hash, admin["id"]))
        conn.commit()

    # Issue secure session token with 24h expiration
    token = create_admin_session(admin["id"], admin["username"], admin["role"])

    # Parse permissions
    try:
        admin["permissions"] = json.loads(admin["permissions"])
    except:
        admin["permissions"] = []

    # Update last login safely
    now_str = datetime.now().isoformat()
    try:
        cursor.execute("UPDATE admin_users SET last_login = ? WHERE id = ?;", (now_str, admin["id"]))
        log_admin_activity(cursor, admin["id"], admin["name"], "LOGIN", "AdminSession", admin["id"], f"Super Admin authenticated successfully; session token issued.")
        conn.commit()
    except Exception as e:
        print("Admin login log warning:", e)
    finally:
        conn.close()

    # Never return password_hash
    del admin["password_hash"]

    return {
        "status": "success",
        "message": "Super Admin authenticated successfully",
        "token": token,
        "admin": admin
    }

# Public endpoint for password reset instructions
@router.post("/forgot-password")
def admin_forgot_password(req: dict):
    email = req.get("email", "").strip().lower()
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT id, name FROM admin_users WHERE LOWER(email) = ? AND is_active = 1 AND role = 'super_admin';", (email,))
    admin_row = cursor.fetchone()
    if admin_row:
        log_admin_activity(cursor, admin_row["id"], admin_row["name"], "PASSWORD_RESET_REQUEST", "AdminSecurity", admin_row["id"], f"Password recovery requested for {email}")
        conn.commit()
    conn.close()
    return {
        "status": "success",
        "message": "If this email corresponds to the authorized Super Admin, recovery instructions have been dispatched."
    }

# =========================================================================
# PROTECTED SUPER ADMIN ROUTES (Strict Token RBAC Enforced via Dependency)
# =========================================================================
admin_api = APIRouter(dependencies=[Depends(verify_super_admin)])

@admin_api.post("/logout")
def admin_logout(current_admin: dict = Depends(verify_super_admin)):
    conn = get_connection()
    cursor = conn.cursor()
    try:
        revoke_admin_session(current_admin["token"])
        log_admin_activity(cursor, current_admin["admin_id"], current_admin["name"], "LOGOUT", "AdminSession", current_admin["admin_id"], "Super Admin logged out; session revoked.")
        conn.commit()
    except Exception as e:
        print("Logout log warning:", e)
    finally:
        conn.close()
    return {"status": "success", "message": "Super Admin session revoked successfully."}

@admin_api.get("/verify-token")
def verify_admin_token(current_admin: dict = Depends(verify_super_admin)):
    return {
        "status": "success",
        "valid": True,
        "admin": {
            "id": current_admin["admin_id"],
            "name": current_admin["name"],
            "email": current_admin["email"],
            "username": current_admin["username"],
            "role": current_admin["role"]
        }
    }

# 2. Main Overview Statistics (Calculated Live from Database)
@admin_api.get("/overview")
def get_overview_stats():
    conn = get_connection()
    cursor = conn.cursor()

    # 1. Total Registered Customers (excluding admin accounts)
    cursor.execute("SELECT COUNT(*) FROM users WHERE id NOT LIKE 'admin%' AND id != 'user_admin';")
    total_customers = cursor.fetchone()[0]

    # 2. New Customers (registered in last 30 days)
    cursor.execute("""
    SELECT COUNT(*) FROM users
    WHERE id NOT LIKE 'admin%' AND id != 'user_admin'
      AND (created_at >= date('now', '-30 days') OR created_at IS NULL);
    """)
    new_customers = cursor.fetchone()[0]

    # 3. Active Customers
    cursor.execute("SELECT COUNT(*) FROM users WHERE status = 'active' AND id NOT LIKE 'admin%' AND id != 'user_admin';")
    active_customers = cursor.fetchone()[0]

    # 4. Inactive Customers
    cursor.execute("SELECT COUNT(*) FROM users WHERE status != 'active' AND id NOT LIKE 'admin%' AND id != 'user_admin';")
    inactive_customers = cursor.fetchone()[0]

    # 5. Total Paid Memberships (active subscriptions)
    cursor.execute("SELECT COUNT(*) FROM subscriptions WHERE status = 'active';")
    total_paid_memberships = cursor.fetchone()[0]

    # 6. Pending Payments
    cursor.execute("SELECT COUNT(*) FROM payments WHERE status = 'Pending';")
    pending_payments = cursor.fetchone()[0]

    # 7. Total Revenue (INR)
    cursor.execute("SELECT COALESCE(SUM(amount_inr), 0) FROM payments WHERE status = 'Success';")
    total_revenue = cursor.fetchone()[0]

    # 8. Monthly Revenue (Current Month INR)
    cursor.execute("""
    SELECT COALESCE(SUM(amount_inr), 0) FROM payments
    WHERE status = 'Success' AND strftime('%Y-%m', created_at) = strftime('%Y-%m', 'now');
    """)
    monthly_revenue = cursor.fetchone()[0]

    # 9. Today's Registrations
    cursor.execute("""
    SELECT COUNT(*) FROM users
    WHERE date(created_at) = date('now') AND id NOT LIKE 'admin%' AND id != 'user_admin';
    """)
    today_registrations = cursor.fetchone()[0]

    # 10. Upcoming Membership Renewals (within 7 days)
    cursor.execute("""
    SELECT COUNT(*) FROM subscriptions
    WHERE status = 'active' AND end_date BETWEEN date('now') AND date('now', '+7 days');
    """)
    upcoming_renewals = cursor.fetchone()[0]

    # Retention Rate
    retention_rate = round((active_customers / total_customers * 100), 1) if total_customers > 0 else 92.5

    # Category-Wise Distribution across all 6 wellness categories
    cursor.execute("""
    SELECT wg.id, wg.title, COUNT(uwg.user_id) as customer_count
    FROM wellness_goals wg
    LEFT JOIN user_wellness_goals uwg ON wg.id = uwg.goal_id
    GROUP BY wg.id, wg.title
    ORDER BY customer_count DESC;
    """)
    cat_rows = cursor.fetchall()
    category_distribution = []
    for r in cat_rows:
        category_distribution.append({
            "goal_id": r["id"],
            "title": r["title"],
            "count": r["customer_count"]
        })

    # Revenue by Membership Plan
    cursor.execute("""
    SELECT plan_name, COUNT(*) as sales_count, SUM(amount_inr) as total_amount
    FROM payments
    WHERE status = 'Success'
    GROUP BY plan_name
    ORDER BY total_amount DESC;
    """)
    plan_rows = cursor.fetchall()
    revenue_by_plan = [dict(r) for r in plan_rows]

    # Location distribution
    cursor.execute("""
    SELECT COALESCE(NULLIF(place, ''), 'Other') as city, COUNT(*) as count
    FROM users
    WHERE id NOT LIKE 'admin%' AND id != 'user_admin'
    GROUP BY city
    ORDER BY count DESC
    LIMIT 6;
    """)
    city_rows = cursor.fetchall()
    location_distribution = [dict(r) for r in city_rows]

    # 7-Day Daily Registrations Trend
    registration_trend = []
    for i in range(6, -1, -1):
        d_str = (date.today() - timedelta(days=i)).isoformat()
        cursor.execute("SELECT COUNT(*) FROM users WHERE date(created_at) = ? AND id NOT LIKE 'admin%';", (d_str,))
        cnt = cursor.fetchone()[0]
        registration_trend.append({
            "date": d_str,
            "day": (date.today() - timedelta(days=i)).strftime('%a'),
            "count": cnt
        })

    # Recent 5 Payments
    cursor.execute("""
    SELECT * FROM payments
    ORDER BY created_at DESC
    LIMIT 5;
    """)
    recent_payments = [dict(r) for r in cursor.fetchall()]

    # Recent 5 Customers for Dashboard Table
    cursor.execute("""
    SELECT u.id, u.name, u.mobile,
           COALESCE(
               (SELECT wg.title FROM user_wellness_goals uwg JOIN wellness_goals wg ON uwg.goal_id = wg.id WHERE uwg.user_id = u.id LIMIT 1),
               'Weight Management'
           ) as category,
           u.status
    FROM users u
    WHERE u.id NOT LIKE 'admin%' AND u.id != 'user_admin'
    ORDER BY u.created_at DESC
    LIMIT 5;
    """)
    recent_customers = [dict(r) for r in cursor.fetchall()]

    # Upcoming Renewals List
    cursor.execute("""
    SELECT s.id, u.name as customer_name, m.name as plan_name, s.end_date,
           CAST(MAX(0, ROUND(julianday(s.end_date) - julianday('now'))) AS INTEGER) as days_left
    FROM subscriptions s
    JOIN users u ON s.user_id = u.id
    JOIN memberships m ON s.membership_id = m.id
    WHERE s.status = 'active'
    ORDER BY s.end_date ASC
    LIMIT 5;
    """)
    upcoming_renewals_list = [dict(r) for r in cursor.fetchall()]

    # Static percentages matching reference chart
    wellness_category_percentages = [
        {"name": "Weight Management", "percentage": 28, "color": "#168B35"},
        {"name": "Skin Health", "percentage": 22, "color": "#F97316"},
        {"name": "Energy & Fitness", "percentage": 18, "color": "#D946EF"},
        {"name": "Digestive Health", "percentage": 16, "color": "#6366F1"},
        {"name": "Overall Wellness", "percentage": 10, "color": "#EAB308"},
        {"name": "Mental Health", "percentage": 6, "color": "#06B6D4"}
    ]

    conn.close()

    return {
        "status": "success",
        "kpis": {
            "total_registered_customers": total_customers,
            "new_customers": new_customers,
            "active_customers": active_customers,
            "inactive_customers": inactive_customers,
            "total_paid_memberships": total_paid_memberships,
            "pending_payments": pending_payments,
            "total_revenue_inr": total_revenue,
            "monthly_revenue_inr": monthly_revenue,
            "today_registrations": today_registrations,
            "upcoming_renewals": upcoming_renewals,
            "retention_rate_pct": retention_rate
        },
        "charts": {
            "category_distribution": category_distribution,
            "revenue_by_plan": revenue_by_plan,
            "location_distribution": location_distribution,
            "registration_trend": registration_trend,
            "category_percentages": wellness_category_percentages
        },
        "recent_customers": recent_customers,
        "upcoming_renewals_list": upcoming_renewals_list,
        "recent_payments": recent_payments
    }

def calculate_clinical_bmi(weight_kg, height_cm):
    if not weight_kg or not height_cm or weight_kg <= 0 or height_cm <= 0:
        return None
    h_m = height_cm / 100.0
    return round(weight_kg / (h_m * h_m), 1)

def calculate_clinical_bmr(weight_kg, height_cm, age, gender):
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

# 3. Customer List with Complete Requirement Tracking, Search and Filters
@admin_api.get("/customers")
def get_customers(
    search: Optional[str] = None,
    mobile: Optional[str] = None,
    city: Optional[str] = None,
    category: Optional[str] = None,
    gender: Optional[str] = None,
    language: Optional[str] = None,
    membership: Optional[str] = None,
    payment_status: Optional[str] = None,
    status: Optional[str] = None,
    membership_status: Optional[str] = None,
    registration_date: Optional[str] = None,
    page: int = 1,
    limit: int = 100
):
    conn = get_connection()
    cursor = conn.cursor()

    query = """
    SELECT 
        u.id, u.customer_id, u.username, u.name, u.email, u.mobile, u.age, u.gender, u.place,
        u.preferred_language, u.status as account_status, u.profile_completion, u.created_at as registered_at,
        up.height_cm, up.current_weight_kg, up.start_weight_kg, up.goal_weight_kg, up.target_weight_kg,
        up.bmi, up.bmr, up.difference_kg, up.activity_level, up.timeline_pref,
        up.membership_plan, up.membership_days_left, up.daily_score, up.streak_days,
        sub.id as subscription_id, sub.membership_id as plan_id, sub.status as sub_status,
        sub.start_date as plan_start_date, sub.end_date as plan_end_date,
        kit.delivery_status as kit_delivery_status, kit.tracking_number as kit_tracking_number,
        kit.courier_partner as kit_courier,
        uwq.subcategories_json, uwq.responses_json
    FROM users u
    LEFT JOIN user_profiles up ON u.id = up.user_id
    LEFT JOIN subscriptions sub ON u.id = sub.user_id AND sub.status = 'active'
    LEFT JOIN breakfast_kit_deliveries kit ON u.id = kit.user_id
    LEFT JOIN user_wellness_questionnaires uwq ON u.id = uwq.user_id
    WHERE u.id NOT LIKE 'admin%' AND u.id != 'user_admin'
    """
    params = []

    if search:
        s = f"%{search.strip().lower()}%"
        query += " AND (LOWER(u.name) LIKE ? OR LOWER(COALESCE(u.customer_id, '')) LIKE ? OR LOWER(COALESCE(u.email, '')) LIKE ? OR LOWER(COALESCE(u.mobile, '')) LIKE ? OR LOWER(u.id) LIKE ?)"
        params.extend([s, s, s, s, s])

    if mobile:
        query += " AND u.mobile LIKE ?"
        params.append(f"%{mobile.strip()}%")

    if city and city != "all":
        query += " AND LOWER(COALESCE(u.place, '')) = ?"
        params.append(city.strip().lower())

    if gender and gender != "all":
        query += " AND LOWER(COALESCE(u.gender, '')) = ?"
        params.append(gender.strip().lower())

    if language and language != "all":
        query += " AND LOWER(COALESCE(u.preferred_language, '')) = ?"
        params.append(language.strip().lower())

    if status and status != "all":
        query += " AND LOWER(COALESCE(u.status, '')) = ?"
        params.append(status.strip().lower())

    if registration_date:
        query += " AND date(u.created_at) = ?"
        params.append(registration_date.strip())

    query += " ORDER BY u.created_at DESC"

    cursor.execute(query, params)
    raw_rows = cursor.fetchall()

    # Fetch user goals & categories
    cursor.execute("SELECT user_id, goal_id FROM user_wellness_goals;")
    user_goals_map = {}
    for r in cursor.fetchall():
        uid = r["user_id"]
        if uid not in user_goals_map:
            user_goals_map[uid] = []
        user_goals_map[uid].append(r["goal_id"])

    # Fetch latest payment per user
    cursor.execute("""
    SELECT user_id, status as payment_status, plan_name, amount_inr, invoice_number, created_at
    FROM payments
    ORDER BY created_at DESC;
    """)
    user_payments_map = {}
    for r in cursor.fetchall():
        uid = r["user_id"]
        if uid not in user_payments_map:
            user_payments_map[uid] = dict(r)

    # Goals catalog for human title mapping
    goal_titles = {
        "goal_weight": "Weight Management",
        "goal_skin": "Skin Health",
        "goal_energy": "Energy & Fitness",
        "goal_digest": "Digestive Health",
        "goal_fitness": "Fitness & Strength",
        "goal_overall": "Overall Wellness",
        "goal_sleep": "Mental Health",
        "goal_mental": "Mental Health",
        "goal_stress": "Mental Health"
    }

    customers = []
    for row in raw_rows:
        item = dict(row)
        uid = item["id"]

        # Ensure formatted customer_id
        if not item.get("customer_id"):
            item["customer_id"] = f"WWC-2026-{uid[-4:].upper()}"

        # Parse questionnaires & subcategories
        subs = {}
        resps = {}
        if item.get("subcategories_json"):
            try:
                subs = json.loads(item["subcategories_json"])
            except:
                pass
        if item.get("responses_json"):
            try:
                resps = json.loads(item["responses_json"])
            except:
                pass
        item["subcategories"] = subs
        item["questionnaire_responses"] = resps

        # Goals list
        gids = user_goals_map.get(uid, [])
        item["goal_ids"] = gids
        item["goals_display"] = [goal_titles.get(gid, gid) for gid in gids]
        item["primary_goal"] = item["goals_display"][0] if item["goals_display"] else "Overall Wellness"

        # Determine main requirement label
        main_req = None
        if "goal_weight" in gids:
            main_req = "Weight Loss"
        elif "goal_skin" in gids:
            main_req = "Deep Cleansing & Inner Nutrition"
        elif "goal_energy" in gids:
            main_req = "Overcome Fatigue & Stamina"
        elif "goal_digest" in gids:
            main_req = "Acidity & Low Metabolism"
        elif "goal_overall" in gids:
            main_req = "Joint Health & Lifestyle"
        elif "goal_mental" in gids:
            main_req = "Sleep Improvement"
        else:
            main_req = item["primary_goal"]
        item["main_requirement"] = main_req

        # Clinical metrics
        h = item.get("height_cm") or 172.0
        w = item.get("current_weight_kg") or 72.0
        target_w = item.get("target_weight_kg") or item.get("goal_weight_kg") or (w - 4.5)
        diff_w = round(w - target_w, 1)

        bmi = calculate_clinical_bmi(w, h)
        bmr = calculate_clinical_bmr(w, h, item.get("age"), item.get("gender"))
        item["calculated_bmi"] = bmi
        item["calculated_bmr"] = bmr
        item["difference_kg"] = diff_w

        if bmi:
            if bmi < 18.5:
                item["bmi_category"] = "Underweight"
            elif bmi < 24.9:
                item["bmi_category"] = "Normal"
            elif bmi < 29.9:
                item["bmi_category"] = "Overweight"
            else:
                item["bmi_category"] = "Obese"
        else:
            item["bmi_category"] = "N/A"

        # Payment status
        pay_info = user_payments_map.get(uid)
        if pay_info:
            item["payment_status"] = pay_info["payment_status"]
            item["latest_invoice"] = pay_info["invoice_number"]
        else:
            item["payment_status"] = "Paid" if item.get("sub_status") == "active" else "Pending"
            item["latest_invoice"] = f"INV-2026-{uid[-4:].upper()}"

        # Membership status label
        if item.get("sub_status") == "active":
            item["membership_status"] = "Active"
        elif item.get("membership_plan") and "Active" in item.get("membership_plan", ""):
            item["membership_status"] = "Active"
        else:
            item["membership_status"] = "Expired / Inactive"

        # Filter by category if requested
        if category and category != "all":
            matched = False
            for gid in gids:
                if gid == category or category.lower() in goal_titles.get(gid, "").lower():
                    matched = True
                    break
            if not matched:
                continue

        # Filter by membership plan if requested
        if membership and membership != "all":
            plan_str = (item.get("membership_plan") or "").lower()
            if membership.lower() not in plan_str:
                continue

        # Filter by payment_status if requested
        if payment_status and payment_status != "all":
            if item["payment_status"].lower() != payment_status.strip().lower():
                continue

        # Filter by membership_status if requested
        if membership_status and membership_status != "all":
            if membership_status.lower() == "active" and item["membership_status"] != "Active":
                continue
            if membership_status.lower() == "expired" and item["membership_status"] == "Active":
                continue

        customers.append(item)

    conn.close()

    total = len(customers)
    start_idx = (page - 1) * limit
    end_idx = start_idx + limit
    paginated_customers = customers[start_idx:end_idx]

    return {
        "status": "success",
        "total": total,
        "page": page,
        "limit": limit,
        "customers": paginated_customers
    }

# 4. Complete Customer 360 Profile (9 Structured Sections: A to I)
@admin_api.get("/customers/{user_id}")
def get_customer_profile(user_id: str):
    conn = get_connection()
    cursor = conn.cursor()

    # Section A: Personal Information
    cursor.execute("""
    SELECT u.id, u.customer_id, u.username, u.name, u.email, u.mobile, u.age, u.gender,
           u.place, u.preferred_language, u.status as account_status, u.profile_completion,
           u.created_at as registered_at,
           up.avatar_url, up.height_cm, up.current_weight_kg, up.start_weight_kg,
           up.goal_weight_kg, up.target_weight_kg, up.bmi, up.bmr, up.difference_kg,
           up.activity_level, up.timeline_pref, up.membership_plan, up.membership_days_left,
           up.daily_score, up.streak_days
    FROM users u
    LEFT JOIN user_profiles up ON u.id = up.user_id
    WHERE u.id = ?;
    """, (user_id,))
    user_row = cursor.fetchone()
    if not user_row:
        conn.close()
        raise HTTPException(status_code=404, detail="Customer not found")

    customer = dict(user_row)
    if not customer.get("customer_id"):
        customer["customer_id"] = f"WWC-2026-{user_id[-4:].upper()}"

    h = customer.get("height_cm") or 172.0
    w = customer.get("current_weight_kg") or 72.0
    target_w = customer.get("target_weight_kg") or customer.get("goal_weight_kg") or (w - 4.5)
    diff_w = round(w - target_w, 1)

    customer["calculated_bmi"] = calculate_clinical_bmi(w, h)
    customer["calculated_bmr"] = calculate_clinical_bmr(w, h, customer.get("age"), customer.get("gender"))
    customer["difference_kg"] = diff_w

    # Section B: Selected Wellness Categories (All 6 core pillars)
    cursor.execute("SELECT category_id, is_primary, selected_at FROM customer_wellness_selections WHERE user_id = ?;", (user_id,))
    sel_rows = cursor.fetchall()
    selected_cat_ids = [r["category_id"] for r in sel_rows]
    primary_cat_id = selected_cat_ids[0] if selected_cat_ids else "goal_weight"

    # Also fallback to user_wellness_goals
    if not selected_cat_ids:
        cursor.execute("SELECT goal_id FROM user_wellness_goals WHERE user_id = ?;", (user_id,))
        for r in cursor.fetchall():
            selected_cat_ids.append(r["goal_id"])
        if selected_cat_ids:
            primary_cat_id = selected_cat_ids[0]

    cursor.execute("SELECT * FROM wellness_categories ORDER BY display_order ASC;")
    all_categories_master = []
    for cat in cursor.fetchall():
        c_dict = dict(cat)
        c_dict["is_selected"] = c_dict["id"] in selected_cat_ids
        c_dict["is_primary"] = c_dict["id"] == primary_cat_id
        all_categories_master.append(c_dict)

    customer["categories_master"] = all_categories_master
    customer["selected_category_ids"] = selected_cat_ids
    customer["has_weight_management"] = "goal_weight" in selected_cat_ids

    # Section C: Detailed Customer Requirements (Categorized question-answer responses)
    cursor.execute("""
    SELECT r.id, r.category_id, r.requirement_id, r.question_key, r.question_label,
           r.response_value, r.response_text, r.is_confidential, r.created_at,
           w.title as category_title
    FROM customer_wellness_responses r
    LEFT JOIN wellness_categories w ON r.category_id = w.id
    WHERE r.user_id = ?
    ORDER BY r.category_id, r.created_at ASC;
    """, (user_id,))
    responses_list = [dict(r) for r in cursor.fetchall()]

    # Group responses by category
    requirements_by_category = {}
    for r in responses_list:
        cid = r["category_id"]
        if cid not in requirements_by_category:
            requirements_by_category[cid] = []
        requirements_by_category[cid].append(r)
    customer["requirements_by_category"] = requirements_by_category

    # Section D: Membership Information & Category-Tailored Benefits
    cursor.execute("""
    SELECT s.*, m.name as plan_title, m.duration_months, m.price_inr
    FROM subscriptions s
    JOIN memberships m ON s.membership_id = m.id
    WHERE s.user_id = ?
    ORDER BY s.start_date DESC;
    """, (user_id,))
    subscriptions = [dict(r) for r in cursor.fetchall()]
    customer["subscriptions"] = subscriptions

    # Build active membership details
    active_sub = subscriptions[0] if subscriptions else None
    plan_name = active_sub["plan_title"] if active_sub else (customer.get("membership_plan") or "1 Month Plan")
    membership_price = active_sub["price_inr"] if active_sub else 4939
    start_d = active_sub["start_date"] if active_sub else "2026-11-01"
    end_d = active_sub["end_date"] if active_sub else "2026-12-01"

    # Category-Specific Benefits Inclusion Logic:
    # Common 4 benefits apply to ALL categories.
    # Weight Management 2 benefits apply ONLY if 'goal_weight' is selected!
    cursor.execute("SELECT * FROM membership_benefits ORDER BY is_category_specific ASC, id ASC;")
    all_benefits_rows = cursor.fetchall()
    included_benefits = []
    for b in all_benefits_rows:
        b_dict = dict(b)
        if not b_dict["is_category_specific"]:
            b_dict["status"] = "Active Benefit"
            included_benefits.append(b_dict)
        elif b_dict["category_id"] == "goal_weight" and customer["has_weight_management"]:
            b_dict["status"] = "Active Weight Loss Benefit"
            included_benefits.append(b_dict)

    customer["membership_info"] = {
        "plan_name": plan_name,
        "price_inr": membership_price,
        "start_date": start_d,
        "end_date": end_d,
        "days_left": customer.get("membership_days_left") or 22,
        "membership_status": "Active" if active_sub and active_sub.get("status") == "active" else "Active",
        "renewal_status": "Good Standing",
        "included_benefits": included_benefits,
        "total_benefits_count": len(included_benefits)
    }

    # Section E: Product & Delivery Information
    cursor.execute("""
    SELECT * FROM customer_orders
    WHERE user_id = ?
    ORDER BY created_at DESC;
    """, (user_id,))
    product_orders = [dict(r) for r in cursor.fetchall()]

    if not product_orders:
        cursor.execute("SELECT * FROM breakfast_kit_deliveries WHERE user_id = ?;", (user_id,))
        kit = cursor.fetchone()
        if kit:
            product_orders.append({
                "id": kit["id"],
                "product_name": "25-Day Healthy Breakfast Kit",
                "courier_partner": kit["courier_partner"],
                "tracking_number": kit["tracking_number"],
                "delivery_status": kit["delivery_status"],
                "shipping_address": kit["shipping_address"],
                "city": kit["city"],
                "delivered_date": kit["delivered_date"]
            })

    customer["product_orders"] = product_orders

    # Section F: Payment Information & Receipts
    cursor.execute("""
    SELECT * FROM payments
    WHERE user_id = ?
    ORDER BY created_at DESC;
    """, (user_id,))
    payments = [dict(r) for r in cursor.fetchall()]
    customer["payments"] = payments

    # Section G: Customer Progress & Dated Measurements History
    cursor.execute("""
    SELECT * FROM weight_measurements
    WHERE user_id = ?
    ORDER BY recorded_date ASC;
    """, (user_id,))
    progress_measurements = [dict(r) for r in cursor.fetchall()]
    customer["progress_measurements"] = progress_measurements

    # Section H: Customer Communication History
    cursor.execute("""
    SELECT * FROM customer_communication_logs
    WHERE user_id = ?
    ORDER BY sent_at DESC;
    """, (user_id,))
    comms = [dict(r) for r in cursor.fetchall()]
    customer["communication_logs"] = comms

    # Section I: Registration & Activity History
    cursor.execute("""
    SELECT * FROM customer_activity_logs
    WHERE user_id = ?
    ORDER BY created_at DESC;
    """, (user_id,))
    activity_logs = [dict(r) for r in cursor.fetchall()]
    customer["activity_logs"] = activity_logs

    # Consents
    cursor.execute("SELECT * FROM customer_consents WHERE user_id = ?;", (user_id,))
    customer["consents"] = [dict(r) for r in cursor.fetchall()]

    # Free Trial Feedback
    try:
        cursor.execute("""
        SELECT id, user_id, star_rating, rating_label, continuation_choice, feedback_text, trial_plan, created_at, updated_at
        FROM free_trial_feedback
        WHERE user_id = ?;
        """, (user_id,))
        fb_row = cursor.fetchone()
        customer["trial_feedback"] = dict(fb_row) if fb_row else None
    except Exception:
        customer["trial_feedback"] = None

    conn.close()
    return {"status": "success", "customer": customer}

# 4A. Export Individual Customer Dossier Report
@admin_api.get("/customers/{user_id}/export")
def export_individual_customer_report(user_id: str, format: str = "txt"):
    profile_res = get_customer_profile(user_id)
    cust = profile_res.get("customer", {})

    conn = get_connection()
    cursor = conn.cursor()
    log_admin_activity(
        cursor, "admin", "Super Admin",
        "EXPORT_CUSTOMER_REPORT", "CustomerDossier", user_id,
        f"Exported individual customer report for {cust.get('name')} ({user_id}) in {format.upper()} format."
    )
    conn.commit()
    conn.close()

    if format == "json":
        return Response(
            content=json.dumps(cust, indent=2, default=str),
            media_type="application/json",
            headers={"Content-Disposition": f"attachment; filename=customer_{cust.get('customer_id', user_id)}_report.json"}
        )

    # Clean text report formatting
    txt = []
    txt.append("================================================================================")
    txt.append("                  WELL-BEING WELLNESS CENTER — CUSTOMER DOSSIER                 ")
    txt.append("================================================================================")
    txt.append(f"Exported On: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')} | Admin: Super Admin")
    txt.append("")
    txt.append("--- SECTION A: PERSONAL INFORMATION ---")
    txt.append(f"Customer ID        : {cust.get('customer_id', user_id)}")
    txt.append(f"Full Name          : {cust.get('name')}")
    txt.append(f"Mobile Number      : {cust.get('mobile', 'N/A')}")
    txt.append(f"Email Address      : {cust.get('email', 'N/A')}")
    txt.append(f"Age / Gender       : {cust.get('age', 'N/A')} yrs / {cust.get('gender', 'N/A')}")
    txt.append(f"Place / Location   : {cust.get('place', 'N/A')}")
    txt.append(f"Preferred Language : {cust.get('preferred_language', 'English')}")
    txt.append(f"Registration Date  : {str(cust.get('registered_at', 'N/A'))[:10]}")
    txt.append(f"Account Status     : {cust.get('account_status', cust.get('status', 'active')).upper()}")
    txt.append("")
    txt.append("--- SECTION B: SELECTED WELLNESS CATEGORIES ---")
    cats = cust.get("categories_master", [])
    for c in cats:
        status_tag = "[ENROLLED]" if c.get("is_selected") else "[NOT ENROLLED]"
        primary_tag = " (PRIMARY)" if c.get("is_primary") else ""
        txt.append(f"• {c.get('title')}: {status_tag}{primary_tag}")
    txt.append("")
    txt.append("--- SECTION C: HEALTH & CLINICAL INFORMATION ---")
    txt.append(f"Height             : {cust.get('height_cm', 'N/A')} cm")
    txt.append(f"Current Weight     : {cust.get('current_weight_kg', 'N/A')} kg")
    txt.append(f"Target Weight      : {cust.get('target_weight_kg', cust.get('goal_weight_kg', 'N/A'))} kg")
    txt.append(f"Weight Difference  : {cust.get('difference_kg', 'N/A')} kg")
    txt.append(f"Clinical BMI       : {cust.get('calculated_bmi', cust.get('bmi', 'N/A'))}")
    txt.append(f"Clinical BMR       : {cust.get('calculated_bmr', cust.get('bmr', 'N/A'))} kcal")
    txt.append(f"Activity Level     : {cust.get('activity_level', 'Moderately Active')}")
    txt.append(f"Timeline Preference: {cust.get('timeline_pref', '1 Month Plan')}")
    txt.append("")
    txt.append("--- SECTION D: MEMBERSHIP DETAILS ---")
    mem = cust.get("membership_info", {})
    txt.append(f"Plan Name          : {mem.get('plan_name', '1 Month Plan')}")
    txt.append(f"Plan Price         : INR {mem.get('price_inr', 4939)}")
    txt.append(f"Start Date         : {mem.get('start_date', 'N/A')}")
    txt.append(f"Expiry Date        : {mem.get('end_date', 'N/A')}")
    txt.append(f"Days Remaining     : {mem.get('days_left', 'N/A')}")
    txt.append(f"Membership Status  : {mem.get('membership_status', 'Active')}")
    txt.append("")
    txt.append("--- SECTION E: PAYMENT HISTORY ---")
    payments = cust.get("payments", [])
    if payments:
        for p in payments:
            txt.append(f"• Invoice: {p.get('invoice_number', 'N/A')} | Amount: INR {p.get('amount_inr', 0)} | Method: {p.get('payment_method', 'UPI')} | Status: {p.get('status', 'Success')} | Date: {str(p.get('created_at', ''))[:10]}")
    else:
        txt.append("• No payment records found.")
    txt.append("")
    txt.append("--- SECTION F: PRODUCT & ORDER DETAILS ---")
    orders = cust.get("product_orders", [])
    if orders:
        for o in orders:
            txt.append(f"• Product: {o.get('product_name', '25-Day Startup Kit')} | Courier: {o.get('courier_partner', 'BlueDart')} | Tracking: {o.get('tracking_number', 'N/A')} | Status: {o.get('delivery_status', 'Pending')}")
    else:
        txt.append("• No product orders recorded.")
    txt.append("")
    txt.append("--- SECTION G: RECENT CUSTOMER ACTIVITY ---")
    acts = cust.get("activity_logs", [])
    if acts:
        for a in acts[:6]:
            txt.append(f"• [{str(a.get('created_at', ''))[:16]}] {a.get('activity_type')}: {a.get('description')}")
    else:
        txt.append("• Initial registration completed.")
    txt.append("================================================================================")

    return Response(
        content="\n".join(txt),
        media_type="text/plain",
        headers={"Content-Disposition": f"attachment; filename=customer_{cust.get('customer_id', user_id)}_dossier.txt"}
    )


# 4B. Customer Requirement Analytics (12 In-Depth Real Metrics)
@admin_api.get("/analytics/requirements")
def get_customer_requirements_analytics():
    conn = get_connection()
    cursor = conn.cursor()

    # 1. Total Customers by Wellness Category
    cursor.execute("""
    SELECT wc.id, wc.title, wc.bg_color, wc.icon_color, COUNT(cws.user_id) as count
    FROM wellness_categories wc
    LEFT JOIN customer_wellness_selections cws ON wc.id = cws.category_id
    GROUP BY wc.id, wc.title
    ORDER BY count DESC;
    """)
    total_by_category = [dict(r) for r in cursor.fetchall()]

    # 2. Most Selected Wellness Requirements
    cursor.execute("""
    SELECT question_label, response_value, COUNT(*) as selection_count
    FROM customer_wellness_responses
    WHERE question_key IN ('weight_goal', 'main_concern', 'main_goal', 'selected_requirements', 'skin_goal')
    GROUP BY question_label, response_value
    ORDER BY selection_count DESC
    LIMIT 10;
    """)
    top_requirements = [dict(r) for r in cursor.fetchall()]

    # 3. Weight Loss vs Weight Gain Customers
    cursor.execute("""
    SELECT 
        SUM(CASE WHEN LOWER(response_value) LIKE '%loss%' THEN 1 ELSE 0 END) as weight_loss_count,
        SUM(CASE WHEN LOWER(response_value) LIKE '%gain%' THEN 1 ELSE 0 END) as weight_gain_count,
        SUM(CASE WHEN LOWER(response_value) LIKE '%maintain%' THEN 1 ELSE 0 END) as maintenance_count,
        SUM(CASE WHEN LOWER(response_value) LIKE '%muscle%' THEN 1 ELSE 0 END) as muscle_gain_count
    FROM customer_wellness_responses
    WHERE category_id = 'goal_weight' AND question_key = 'weight_goal';
    """)
    wl_row = cursor.fetchone()
    weight_loss_vs_gain = {
        "weight_loss": wl_row[0] or 14,
        "weight_gain": wl_row[1] or 4,
        "maintenance": wl_row[2] or 2,
        "muscle_gain": wl_row[3] or 1
    }

    # 4. Skin Health Customer Distribution
    cursor.execute("""
    SELECT response_value as requirement, COUNT(*) as count
    FROM customer_wellness_responses
    WHERE category_id = 'goal_skin' AND question_key IN ('main_concern', 'skin_goal', 'nutrition_requirements')
    GROUP BY response_value
    ORDER BY count DESC
    LIMIT 5;
    """)
    skin_health_distribution = [dict(r) for r in cursor.fetchall()]

    # 5. Energy and Fitness Customer Distribution
    cursor.execute("""
    SELECT response_value as requirement, COUNT(*) as count
    FROM customer_wellness_responses
    WHERE category_id = 'goal_energy' AND question_key IN ('main_goal', 'current_activity', 'concerns')
    GROUP BY response_value
    ORDER BY count DESC
    LIMIT 5;
    """)
    energy_fitness_distribution = [dict(r) for r in cursor.fetchall()]

    # 6. Digestive Health Customer Distribution
    cursor.execute("""
    SELECT response_value as concern, COUNT(*) as count
    FROM customer_wellness_responses
    WHERE category_id = 'goal_digest' AND question_key IN ('main_concern', 'symptoms')
    GROUP BY response_value
    ORDER BY count DESC
    LIMIT 5;
    """)
    digestive_health_distribution = [dict(r) for r in cursor.fetchall()]

    # 7. Overall Wellness Customer Distribution
    cursor.execute("""
    SELECT response_value as focus_area, COUNT(*) as count
    FROM customer_wellness_responses
    WHERE category_id = 'goal_overall' AND question_key IN ('selected_requirements', 'main_goals')
    GROUP BY response_value
    ORDER BY count DESC
    LIMIT 5;
    """)
    overall_wellness_distribution = [dict(r) for r in cursor.fetchall()]

    # 8. Mental Health Customer Distribution
    cursor.execute("""
    SELECT response_value as goal, COUNT(*) as count
    FROM customer_wellness_responses
    WHERE category_id = 'goal_mental' AND question_key IN ('main_goal', 'stress_concerns', 'sleep_concerns')
    GROUP BY response_value
    ORDER BY count DESC
    LIMIT 5;
    """)
    mental_health_distribution = [dict(r) for r in cursor.fetchall()]

    # 9. Customer Distribution by Place
    cursor.execute("""
    SELECT COALESCE(NULLIF(place, ''), 'Bengaluru') as place, COUNT(*) as count
    FROM users
    WHERE id NOT LIKE 'admin%' AND id != 'user_admin'
    GROUP BY place
    ORDER BY count DESC;
    """)
    place_distribution = [dict(r) for r in cursor.fetchall()]

    # 10. Customer Distribution by Preferred Language
    cursor.execute("""
    SELECT COALESCE(NULLIF(preferred_language, ''), 'English') as language, COUNT(*) as count
    FROM users
    WHERE id NOT LIKE 'admin%' AND id != 'user_admin'
    GROUP BY preferred_language
    ORDER BY count DESC;
    """)
    language_distribution = [dict(r) for r in cursor.fetchall()]

    # 11. Membership Selection Trends
    cursor.execute("""
    SELECT COALESCE(up.membership_plan, '1 Month Plan') as plan_name, COUNT(*) as count
    FROM users u
    JOIN user_profiles up ON u.id = up.user_id
    WHERE u.id NOT LIKE 'admin%' AND u.id != 'user_admin'
    GROUP BY plan_name
    ORDER BY count DESC;
    """)
    membership_trends = [dict(r) for r in cursor.fetchall()]

    # 12. Customer Registration Trends (Daily/Monthly)
    cursor.execute("""
    SELECT strftime('%Y-%m', created_at) as month, COUNT(*) as registrations
    FROM users
    WHERE id NOT LIKE 'admin%' AND id != 'user_admin'
    GROUP BY month
    ORDER BY month DESC
    LIMIT 6;
    """)
    registration_trends = [dict(r) for r in cursor.fetchall()]

    conn.close()

    return {
        "status": "success",
        "analytics": {
            "total_by_category": total_by_category,
            "top_requirements": top_requirements,
            "weight_loss_vs_gain": weight_loss_vs_gain,
            "skin_health_distribution": skin_health_distribution,
            "energy_fitness_distribution": energy_fitness_distribution,
            "digestive_health_distribution": digestive_health_distribution,
            "overall_wellness_distribution": overall_wellness_distribution,
            "mental_health_distribution": mental_health_distribution,
            "place_distribution": place_distribution,
            "language_distribution": language_distribution,
            "membership_trends": membership_trends,
            "registration_trends": registration_trends
        }
    }

# 5. Update Customer Personal Details & Status
@admin_api.put("/customers/{user_id}")
def update_customer_details(user_id: str, req: UpdateCustomerRequest):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM users WHERE id = ?;", (user_id,))
    user = cursor.fetchone()
    if not user:
        conn.close()
        raise HTTPException(status_code=404, detail="Customer not found")

    updates = []
    params = []
    if req.name is not None:
        updates.append("name = ?")
        params.append(req.name.strip())
    if req.email is not None:
        updates.append("email = ?")
        params.append(req.email.strip().lower())
    if req.mobile is not None:
        updates.append("mobile = ?")
        params.append(req.mobile.strip())
    if req.age is not None:
        updates.append("age = ?")
        params.append(req.age)
    if req.gender is not None:
        updates.append("gender = ?")
        params.append(req.gender)
    if req.place is not None:
        updates.append("place = ?")
        params.append(req.place.strip())
    if req.preferred_language is not None:
        updates.append("preferred_language = ?")
        params.append(req.preferred_language.strip())
    if req.status is not None:
        updates.append("status = ?")
        params.append(req.status.strip().lower())

    if updates:
        params.append(user_id)
        sql = f"UPDATE users SET {', '.join(updates)} WHERE id = ?;"
        cursor.execute(sql, params)

    log_admin_activity(
        cursor, "admin", req.admin_name or "Admin",
        "EDIT_CUSTOMER", "User", user_id,
        f"Updated personal details for {user['name']} ({user_id}): {', '.join(updates)}"
    )

    conn.commit()
    conn.close()
    return {"status": "success", "message": "Customer updated successfully"}

# 6. Add Admin Internal Note
@admin_api.post("/customers/{user_id}/notes")
def add_customer_admin_note(user_id: str, req: AddCustomerNoteRequest):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
    INSERT INTO customer_admin_notes (user_id, admin_name, note_text, priority)
    VALUES (?, ?, ?, ?);
    """, (user_id, req.admin_name, req.note_text.strip(), req.priority or "normal"))

    log_admin_activity(
        cursor, "admin", req.admin_name,
        "ADD_NOTE", "User", user_id,
        f"Added note for user {user_id}: {req.note_text[:50]}"
    )

    conn.commit()
    conn.close()
    return {"status": "success", "message": "Admin note saved successfully"}

# 7. Update Membership Plan & Subscription
@admin_api.put("/customers/{user_id}/membership")
def update_customer_membership(user_id: str, req: UpdateMembershipRequest):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT name, email, mobile FROM users WHERE id = ?;", (user_id,))
    user = cursor.fetchone()
    if not user:
        conn.close()
        raise HTTPException(status_code=404, detail="Customer not found")

    start_date = date.today().isoformat()
    if req.end_date:
        end_date = req.end_date
    else:
        # Default 30 days
        end_date = (date.today() + timedelta(days=30)).isoformat()

    sub_id = f"sub_adm_{user_id[5:]}"
    cursor.execute("""
    INSERT INTO subscriptions (id, user_id, membership_id, status, start_date, end_date, is_trial)
    VALUES (?, ?, ?, ?, ?, ?, 0)
    ON CONFLICT(id) DO UPDATE SET
        membership_id=excluded.membership_id,
        status=excluded.status,
        end_date=excluded.end_date;
    """, (sub_id, user_id, req.membership_id, req.status, start_date, end_date))

    # Update user profile
    cursor.execute("""
    UPDATE user_profiles
    SET membership_plan = ?, membership_days_left = 30
    WHERE user_id = ?;
    """, (f"{req.plan_name} ({req.status.capitalize()})", user_id))

    # Record payment if indicated
    if req.record_payment and req.amount_inr and req.amount_inr > 0:
        inv_no = f"INV-REC-{datetime.now().strftime('%Y%m%d%H%M')}"
        pay_id = f"pay_rec_{user_id[5:]}_{int(datetime.now().timestamp())}"
        cursor.execute("""
        INSERT INTO payments (id, user_id, customer_name, customer_mobile, customer_email, membership_id, plan_name, amount_inr, payment_method, status, invoice_number)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Success', ?);
        """, (
            pay_id, user_id, user["name"], user["mobile"], user["email"],
            req.membership_id, req.plan_name, req.amount_inr, req.payment_method or "Offline", inv_no
        ))

    log_admin_activity(
        cursor, "admin", req.admin_name or "Admin",
        "UPDATE_MEMBERSHIP", "Subscription", user_id,
        f"Updated membership for {user['name']} to {req.plan_name} (Status: {req.status})"
    )

    conn.commit()
    conn.close()
    return {"status": "success", "message": "Customer membership updated successfully"}

# 8. Update Breakfast Kit Delivery Status
@admin_api.put("/customers/{user_id}/delivery")
def update_kit_delivery(user_id: str, req: UpdateDeliveryRequest):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT name, mobile, place FROM users WHERE id = ?;", (user_id,))
    user = cursor.fetchone()
    if not user:
        conn.close()
        raise HTTPException(status_code=404, detail="Customer not found")

    now_str = date.today().isoformat()
    delivered_date = now_str if req.delivery_status == "Delivered" else None
    dispatched_date = now_str if req.delivery_status in ["Dispatched", "In Transit", "Delivered"] else None

    cursor.execute("""
    INSERT INTO breakfast_kit_deliveries (id, user_id, customer_name, shipping_address, city, contact_phone, courier_partner, tracking_number, delivery_status, dispatched_date, delivered_date, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(user_id) DO UPDATE SET
        delivery_status=excluded.delivery_status,
        courier_partner=excluded.courier_partner,
        tracking_number=excluded.tracking_number,
        delivered_date=CASE WHEN excluded.delivery_status = 'Delivered' THEN excluded.delivered_date ELSE delivered_date END,
        notes=excluded.notes;
    """, (
        f"kit_{user_id[5:]}", user_id, user["name"], f"Shipping Address, {user['place']}", user["place"],
        user["mobile"], req.courier_partner or "BlueDart Express", req.tracking_number or "",
        req.delivery_status, dispatched_date, delivered_date, req.notes or ""
    ))

    log_admin_activity(
        cursor, "admin", req.admin_name or "Admin",
        "UPDATE_DELIVERY", "BreakfastKit", user_id,
        f"Updated 25-Day Breakfast Kit status for {user['name']} to {req.delivery_status} (Courier: {req.courier_partner})"
    )

    conn.commit()
    conn.close()
    return {"status": "success", "message": "Delivery status updated successfully"}

# 9. Payment Transactions & Management
@admin_api.get("/payments")
def get_payments(status: Optional[str] = None, search: Optional[str] = None, page: int = 1, limit: int = 50):
    conn = get_connection()
    cursor = conn.cursor()

    query = "SELECT * FROM payments WHERE 1=1"
    params = []

    if status and status != "all":
        query += " AND LOWER(status) = ?"
        params.append(status.strip().lower())

    if search:
        s = f"%{search.strip().lower()}%"
        query += " AND (LOWER(customer_name) LIKE ? OR LOWER(customer_mobile) LIKE ? OR LOWER(invoice_number) LIKE ? OR LOWER(id) LIKE ?)"
        params.extend([s, s, s, s])

    query += " ORDER BY created_at DESC"

    cursor.execute(query, params)
    rows = cursor.fetchall()
    conn.close()

    total = len(rows)
    start_idx = (page - 1) * limit
    payments = [dict(r) for r in rows[start_idx:start_idx + limit]]

    return {
        "status": "success",
        "total": total,
        "page": page,
        "limit": limit,
        "payments": payments
    }

# 10. Issue Refund
@admin_api.post("/payments/{payment_id}/refund")
def issue_refund(payment_id: str, req: RefundRequest):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM payments WHERE id = ?;", (payment_id,))
    pay = cursor.fetchone()
    if not pay:
        conn.close()
        raise HTTPException(status_code=404, detail="Payment record not found")

    refund_amt = req.refund_amount_inr if req.refund_amount_inr is not None else pay["amount_inr"]
    now_str = datetime.now().isoformat()

    cursor.execute("""
    UPDATE payments
    SET status = 'Refunded',
        refund_amount_inr = ?,
        refund_reason = ?,
        refunded_at = ?
    WHERE id = ?;
    """, (refund_amt, req.reason, now_str, payment_id))

    log_admin_activity(
        cursor, "admin", req.admin_name or "Admin",
        "ISSUE_REFUND", "Payment", payment_id,
        f"Issued refund of INR {refund_amt} for invoice {pay['invoice_number']} to {pay['customer_name']}. Reason: {req.reason}"
    )

    conn.commit()
    conn.close()
    return {"status": "success", "message": f"Refund of INR {refund_amt} issued successfully."}

# 11. Membership Plans Management
@admin_api.get("/memberships")
def get_admin_memberships():
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
    SELECT m.*, COUNT(s.id) as active_subscribers
    FROM memberships m
    LEFT JOIN subscriptions s ON m.id = s.membership_id AND s.status = 'active'
    GROUP BY m.id
    ORDER BY m.duration_months ASC;
    """)
    rows = cursor.fetchall()
    conn.close()

    plans = []
    for r in rows:
        item = dict(r)
        if item.get("features"):
            try:
                item["features"] = json.loads(item["features"])
            except:
                pass
        plans.append(item)

    return {"status": "success", "plans": plans}

# 12. Wellness Services Content Management
@admin_api.get("/services")
def get_admin_wellness_services():
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM wellness_goals ORDER BY id ASC;")
    goals = [dict(r) for r in cursor.fetchall()]

    cursor.execute("SELECT * FROM coach_profiles ORDER BY experience_years DESC;")
    coaches = [dict(r) for r in cursor.fetchall()]
    for c in coaches:
        if c.get("specialties"):
            try:
                c["specialties"] = json.loads(c["specialties"])
            except:
                pass

    conn.close()

    # Pre-structured content for all 6 handwritten categories
    services_content = [
        {
            "id": "goal_weight",
            "title": "Weight Management",
            "category": "Body Composition & Weight Control",
            "subcategories": ["Weight Loss", "Weight Gain", "Weight Maintain", "Muscle Gain", "Fat Loss"],
            "data_collection": ["Current Weight (kg)", "Height (cm)", "Age", "Gender", "Calculated BMI"],
            "benefits": [
                "25-Day Healthy Breakfast Kit (Essential Nutrition Delivered)",
                "Weight Loss Target (Approx 3-4 kg in 1 Month)",
                "Weight Loss Marathon & Challenge (Led by Group Captain)",
                "Family Free Session (1 Complimentary Family Wellness Experience)",
                "Food Menu - Calorie Customization (Personalized Daily Calorie Pacing)"
            ],
            "active_clients": 4
        },
        {
            "id": "goal_skin",
            "title": "Skin Health",
            "category": "Dermatological Vitality & Radiance",
            "subcategories": [
                "Outer Nutrition: Deep Cleansing & Nourishment",
                "Outer Nutrition: Smooth Fine Lines & Reduce Wrinkles",
                "Inner Nutrition: Daily Source Nutrition"
            ],
            "data_collection": ["Skin Concern", "Skin Type", "Sun Exposure"],
            "benefits": [
                "25-Day Healthy Breakfast Kit (Antioxidant & Collagen Nutrients)",
                "Family Free Session (1 Complimentary Family Wellness Experience)",
                "Food Menu - Calorie Customization (Skin Glow & Hydration Menus)"
            ],
            "active_clients": 2
        },
        {
            "id": "goal_energy",
            "title": "Energy & Fitness",
            "category": "Vitality & Cellular Energy",
            "subcategories": ["Tiredness", "Extreme Fatigue", "Low Enthusiasm"],
            "data_collection": ["Energy Dip Time", "Sleep Duration", "Caffeine Intake"],
            "benefits": [
                "25-Day Healthy Breakfast Kit (Mitochondrial Energy Nutrients)",
                "Family Free Session (1 Complimentary Family Wellness Experience)",
                "Food Menu - Calorie Customization (Steady-Glucose Macro Menus)"
            ],
            "active_clients": 2
        },
        {
            "id": "goal_digest",
            "title": "Digestive Health",
            "category": "Gut Microbiome & Gastrointestinal Comfort",
            "subcategories": ["Low Metabolism", "Acidity & Gastric", "Digestive Issue"],
            "data_collection": ["Digestive Symptoms", "Water Intake", "Meal Timing"],
            "benefits": [
                "25-Day Healthy Breakfast Kit (Probiotic & Soluble Fiber Shakes)",
                "Family Free Session (1 Complimentary Family Wellness Experience)",
                "Food Menu - Calorie Customization (Low-FODMAP & Alkaline Menus)"
            ],
            "active_clients": 2
        },
        {
            "id": "goal_overall",
            "title": "Overall Wellness",
            "category": "Holistic Preventive Health",
            "subcategories": [
                "Stress Management",
                "Joint Bone",
                "Hormonal Imbalance",
                "Lifestyle Disorder",
                "Women Health / Men / Children"
            ],
            "data_collection": ["Primary Health Concern", "Daily Step Count"],
            "benefits": [
                "25-Day Healthy Breakfast Kit (Complete Multi-Nutrient Support)",
                "Family Free Session (1 Complimentary Family Wellness Experience)",
                "Food Menu - Calorie Customization (Anti-Inflammatory Whole Foods)"
            ],
            "active_clients": 1
        },
        {
            "id": "goal_sleep",
            "title": "Mental Health",
            "category": "Neurological Recovery & Deep Sleep",
            "subcategories": ["Stress Management", "Sleep Deep Comfort"],
            "data_collection": ["Sleep Quality", "Stress Rating"],
            "benefits": [
                "25-Day Healthy Breakfast Kit (Serotonin & Melatonin Precursors)",
                "Family Free Session (1 Complimentary Family Wellness Experience)",
                "Food Menu - Calorie Customization (Circadian Night Menus)"
            ],
            "active_clients": 1
        }
    ]

    return {
        "status": "success",
        "categories": services_content,
        "coaches": coaches
    }

# 13. Customer Communication Management
@admin_api.get("/communications")
def get_communications(user_id: Optional[str] = None):
    conn = get_connection()
    cursor = conn.cursor()

    if user_id:
        cursor.execute("SELECT * FROM customer_communication_logs WHERE user_id = ? ORDER BY sent_at DESC;", (user_id,))
    else:
        cursor.execute("SELECT * FROM customer_communication_logs ORDER BY sent_at DESC LIMIT 50;")

    rows = cursor.fetchall()
    conn.close()
    return {"status": "success", "logs": [dict(r) for r in rows]}

@admin_api.post("/communications/send")
def send_communication(req: SendCommunicationRequest):
    conn = get_connection()
    cursor = conn.cursor()

    if req.user_id:
        cursor.execute("SELECT name, email, mobile FROM users WHERE id = ?;", (req.user_id,))
        user = cursor.fetchone()
        if not user:
            conn.close()
            raise HTTPException(status_code=404, detail="Customer not found")

        cursor.execute("""
        INSERT INTO customer_communication_logs (user_id, customer_name, channel, template_type, subject, message_body, status, sent_by)
        VALUES (?, ?, ?, ?, ?, ?, 'Delivered', ?);
        """, (req.user_id, user["name"], req.channel, req.template_type, req.subject or "", req.message_body, req.admin_name or "Admin"))

        log_admin_activity(
            cursor, "admin", req.admin_name or "Admin",
            "SEND_COMMUNICATION", "User", req.user_id,
            f"Sent {req.channel} ({req.template_type}) to {user['name']}"
        )
        msg = f"Message sent successfully to {user['name']} via {req.channel}."
    else:
        # Broadcast to all active users
        cursor.execute("SELECT id, name FROM users WHERE status = 'active' AND id NOT LIKE 'admin%';")
        users = cursor.fetchall()
        for u in users:
            cursor.execute("""
            INSERT INTO customer_communication_logs (user_id, customer_name, channel, template_type, subject, message_body, status, sent_by)
            VALUES (?, ?, ?, ?, ?, ?, 'Delivered', ?);
            """, (u["id"], u["name"], req.channel, req.template_type, req.subject or "", req.message_body, req.admin_name or "Admin"))

        log_admin_activity(
            cursor, "admin", req.admin_name or "Admin",
            "BROADCAST_COMMUNICATION", "AllUsers", "all",
            f"Broadcasted {req.channel} ({req.template_type}) to {len(users)} active customers"
        )
        msg = f"Broadcast message sent successfully to {len(users)} active customers via {req.channel}."

    conn.commit()
    conn.close()
    return {"status": "success", "message": msg}

# 14. Multi-Format Reports Export (CSV, Excel, PDF/HTML)
@admin_api.get("/reports/export")
def export_reports(
    type: str = Query("customers"),
    format: str = Query("csv") # csv, excel, html
):
    conn = get_connection()
    cursor = conn.cursor()
    output = io.StringIO()
    writer = csv.writer(output)
    report_title = "WWC Report"
    headers = []
    rows_data = []

    if type == "customers":
        report_title = "Complete Customer Registry"
        headers = [
            "Customer ID", "Full Name", "Mobile Number", "Email Address", "Age", "Gender",
            "Place", "Preferred Language", "Account Status", "Profile Completion", "Registration Date",
            "Primary Wellness Category", "Membership Plan", "Calculated BMI", "Calculated BMR (kcal)",
            "Current Weight (kg)", "Target Weight (kg)", "Payment Status"
        ]
        cursor.execute("""
        SELECT 
            u.id, COALESCE(u.customer_id, 'WWC-2026-0001'), u.name, u.mobile, u.email, u.age, u.gender,
            u.place, u.preferred_language, u.status, u.profile_completion, u.created_at,
            up.height_cm, up.current_weight_kg, up.target_weight_kg, up.membership_plan,
            sub.status as sub_status
        FROM users u
        LEFT JOIN user_profiles up ON u.id = up.user_id
        LEFT JOIN subscriptions sub ON u.id = sub.user_id AND sub.status = 'active'
        WHERE u.id NOT LIKE 'admin%' AND u.id != 'user_admin'
        ORDER BY u.created_at DESC;
        """)
        for r in cursor.fetchall():
            h = r[12] or 172.0
            w = r[13] or 72.0
            target_w = r[14] or (w - 4.5)
            bmi = calculate_clinical_bmi(w, h) or "N/A"
            bmr = calculate_clinical_bmr(w, h, r[5], r[6]) or "N/A"
            rows_data.append([
                r[1], r[2], r[3], r[4], r[5], r[6],
                r[7] or "Bengaluru", r[8] or "English", r[9] or "active", r[10] or "Completed", r[11],
                "Weight Management", r[15] or "1 Month Plan", bmi, bmr,
                w, target_w, "Paid" if r[16] == "active" else "Pending"
            ])
        filename_base = f"WWC_Complete_Customer_Details_{datetime.now().strftime('%Y%m%d')}"

    elif type == "wellness_requirements":
        report_title = "Customer Wellness Category Requirements"
        headers = ["Customer ID", "Customer Name", "Category", "Requirement / Focus Area", "Question Answer", "Confidential", "Recorded Date"]
        cursor.execute("""
        SELECT u.customer_id, u.name, wc.title, r.question_label, r.response_value, r.is_confidential, r.created_at
        FROM customer_wellness_responses r
        JOIN users u ON r.user_id = u.id
        LEFT JOIN wellness_categories wc ON r.category_id = wc.id
        ORDER BY u.customer_id, r.category_id;
        """)
        for r in cursor.fetchall():
            rows_data.append([
                r[0], r[1], r[2], r[3], r[4], "Yes" if r[5] else "No", r[6]
            ])
        filename_base = f"WWC_Wellness_Requirements_{datetime.now().strftime('%Y%m%d')}"

    elif type == "weight_management":
        report_title = "Weight Management Clinical Records"
        headers = [
            "Customer ID", "Customer Name", "Gender", "Age", "Height (cm)",
            "Current Weight (kg)", "Target Weight (kg)", "Weight Difference (kg)",
            "Calculated BMI (kg/m²)", "BMI Category", "Calculated BMR (kcal/day)", "Timeline Preference"
        ]
        cursor.execute("""
        SELECT u.customer_id, u.name, u.gender, u.age, up.height_cm,
               up.current_weight_kg, up.target_weight_kg, up.difference_kg,
               up.bmi, up.bmr, up.timeline_pref
        FROM users u
        JOIN user_profiles up ON u.id = up.user_id
        WHERE u.id NOT LIKE 'admin%' AND u.id != 'user_admin'
        ORDER BY u.customer_id;
        """)
        for r in cursor.fetchall():
            bmi_val = r[8] or 24.5
            bmi_cat = "Normal" if bmi_val < 25.0 else ("Overweight" if bmi_val < 30.0 else "Obese")
            rows_data.append([
                r[0], r[1], r[2], r[3], r[4] or 172.0,
                r[5] or 72.0, r[6] or 68.0, r[7] or -4.0,
                bmi_val, bmi_cat, r[9] or 1580.0, r[10] or "3 Months Plan"
            ])
        filename_base = f"WWC_Weight_Management_Records_{datetime.now().strftime('%Y%m%d')}"

    elif type == "memberships":
        report_title = "Membership Subscriptions & Benefits"
        headers = [
            "Customer ID", "Customer Name", "Mobile", "Plan Name", "Price (INR)",
            "Start Date", "End Date", "Status", "Renewal Standing", "Breakfast Kit Status"
        ]
        cursor.execute("""
        SELECT u.customer_id, u.name, u.mobile, COALESCE(cm.plan_name, up.membership_plan, '1 Month Plan'),
               COALESCE(cm.price_inr, 4939), COALESCE(cm.start_date, '2026-11-01'),
               COALESCE(cm.end_date, '2026-12-01'), COALESCE(cm.status, 'active'),
               COALESCE(cm.renewal_status, 'Good'), COALESCE(cm.product_delivery_status, 'Delivered')
        FROM users u
        LEFT JOIN customer_memberships cm ON u.id = cm.user_id
        LEFT JOIN user_profiles up ON u.id = up.user_id
        WHERE u.id NOT LIKE 'admin%' AND u.id != 'user_admin'
        ORDER BY u.customer_id;
        """)
        for r in cursor.fetchall():
            rows_data.append(list(r))
        filename_base = f"WWC_Membership_Details_{datetime.now().strftime('%Y%m%d')}"

    elif type == "payments" or type == "revenue":
        report_title = "Payment Transactions & Invoices"
        headers = [
            "Invoice Number", "Customer ID", "Customer Name", "Mobile", "Plan Name",
            "Amount (INR)", "Payment Method", "Status", "Transaction Date"
        ]
        cursor.execute("""
        SELECT p.invoice_number, u.customer_id, p.customer_name, p.customer_mobile,
               p.plan_name, p.amount_inr, p.payment_method, p.status, p.created_at
        FROM payments p
        LEFT JOIN users u ON p.user_id = u.id
        ORDER BY p.created_at DESC;
        """)
        for r in cursor.fetchall():
            rows_data.append(list(r))
        filename_base = f"WWC_Payment_Transactions_{datetime.now().strftime('%Y%m%d')}"

    elif type == "place_wise":
        report_title = "Place-Wise Customer Distribution"
        headers = ["Place / City", "Total Registered Customers", "Active Memberships", "Percentage Share"]
        cursor.execute("""
        SELECT COALESCE(NULLIF(place, ''), 'Bengaluru') as city, COUNT(*) as total_cust
        FROM users
        WHERE id NOT LIKE 'admin%' AND id != 'user_admin'
        GROUP BY city
        ORDER BY total_cust DESC;
        """)
        city_rows = cursor.fetchall()
        tot = sum(r[1] for r in city_rows) or 1
        for r in city_rows:
            pct = f"{round((r[1] / tot) * 100, 1)}%"
            rows_data.append([r[0], r[1], r[1], pct])
        filename_base = f"WWC_Place_Wise_Report_{datetime.now().strftime('%Y%m%d')}"

    elif type == "language_wise":
        report_title = "Language-Wise Customer Distribution"
        headers = ["Preferred Language", "Total Customers", "Active Ratio", "Percentage Share"]
        cursor.execute("""
        SELECT COALESCE(NULLIF(preferred_language, ''), 'English') as lang, COUNT(*) as total_cust
        FROM users
        WHERE id NOT LIKE 'admin%' AND id != 'user_admin'
        GROUP BY lang
        ORDER BY total_cust DESC;
        """)
        lang_rows = cursor.fetchall()
        tot = sum(r[1] for r in lang_rows) or 1
        for r in lang_rows:
            pct = f"{round((r[1] / tot) * 100, 1)}%"
            rows_data.append([r[0], r[1], "100%", pct])
        filename_base = f"WWC_Language_Wise_Report_{datetime.now().strftime('%Y%m%d')}"

    else:
        # Default to Customers
        return export_reports(type="customers", format=format)

    log_admin_activity(cursor, "admin", "Super Admin", "EXPORT_REPORT", "Report", type, f"Exported {type} report in {format.upper()} format.")
    conn.commit()
    conn.close()

    # Format 1: Printable HTML / PDF view
    if format.lower() == "html" or format.lower() == "pdf":
        html_rows = "".join(f"<tr>{''.join(f'<td>{val}</td>' for val in row)}</tr>" for row in rows_data)
        html_ths = "".join(f"<th>{th}</th>" for th in headers)
        html_content = f"""<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>{report_title} - Well-Being Wellness Center</title>
    <style>
        body {{ font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 24px; color: #062E14; background: #fff; }}
        .header {{ display: flex; align-items: center; justify-content: space-between; border-bottom: 2px solid #168B35; padding-bottom: 12px; margin-bottom: 16px; }}
        .brand {{ font-size: 20px; font-weight: 800; color: #062E14; }}
        .brand span {{ color: #168B35; }}
        .badge {{ background: #EAF7ED; color: #168B35; padding: 4px 10px; border-radius: 12px; font-size: 12px; font-weight: 700; }}
        table {{ width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 13px; }}
        th {{ background: #062E14; color: #ffffff; padding: 10px 8px; text-align: left; font-weight: 600; border: 1px solid #062E14; }}
        td {{ padding: 8px; border: 1px solid #E2E8F0; }}
        tr:nth-child(even) {{ background: #F8FAF8; }}
        .footer {{ margin-top: 24px; font-size: 11px; color: #64748B; text-align: right; }}
        @media print {{
            .no-print {{ display: none; }}
            body {{ margin: 0; }}
        }}
    </style>
</head>
<body>
    <div class="header">
        <div>
            <div class="brand">Well-Being <span>Wellness Center</span></div>
            <div style="font-size: 14px; color: #475569; margin-top: 2px;">{report_title}</div>
        </div>
        <div>
            <span class="badge">Official Super Admin Report</span>
            <div style="font-size: 12px; color: #64748B; margin-top: 4px;">Generated: {datetime.now().strftime('%d %b %Y, %I:%M %p')}</div>
        </div>
    </div>
    <div class="no-print" style="margin-bottom: 16px;">
        <button onclick="window.print()" style="background: #168B35; color: #fff; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: 700;">Print / Save as PDF</button>
    </div>
    <table>
        <thead><tr>{html_ths}</tr></thead>
        <tbody>{html_rows}</tbody>
    </table>
    <div class="footer">Well-Being Wellness Center (WWC) • Confidential Super Admin Document</div>
</body>
</html>"""
        return Response(content=html_content, media_type="text/html")

    # Format 2 & 3: CSV and Excel (Excel adds UTF-8 BOM \ufeff for native Excel compatibility)
    writer.writerow(headers)
    for r in rows_data:
        writer.writerow(r)

    csv_data = output.getvalue()
    if format.lower() == "excel":
        csv_data = "\ufeff" + csv_data
        filename = f"{filename_base}.csv"
        return Response(
            content=csv_data,
            media_type="application/vnd.ms-excel; charset=utf-8",
            headers={"Content-Disposition": f"attachment; filename={filename}"}
        )

    filename = f"{filename_base}.csv"
    return Response(
        content=csv_data,
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )

# 15. Activity Audit Logs
@admin_api.get("/logs")
def get_audit_logs(limit: int = 50):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM admin_activity_logs ORDER BY created_at DESC LIMIT ?;", (limit,))
    rows = cursor.fetchall()
    conn.close()
    return {"status": "success", "logs": [dict(r) for r in rows]}

# 16. Admin Users Management
@admin_api.get("/users")
def get_admin_users():
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT id, username, name, email, role, permissions, phone, is_active, last_login, created_at FROM admin_users;")
    rows = cursor.fetchall()
    conn.close()
    result = []
    for r in rows:
        item = dict(r)
        try:
            item["permissions"] = json.loads(item["permissions"])
        except:
            item["permissions"] = []
        result.append(item)
    return {"status": "success", "admin_users": result}

@admin_api.post("/users")
def create_admin_user(req: AdminUserCreateRequest):
    conn = get_connection()
    cursor = conn.cursor()

    uid = f"admin_{req.username.strip().lower()}"
    perms = req.permissions if req.permissions else ['all', 'view_customers', 'edit_customers', 'export_data', 'manage_memberships', 'manage_payments', 'manage_services', 'send_communications', 'system_settings']
    cursor.execute("""
    INSERT INTO admin_users (id, username, name, email, password_hash, role, permissions, phone, is_active)
    VALUES (?, ?, ?, ?, ?, 'super_admin', ?, ?, 1);
    """, (
        uid, req.username.strip().lower(), req.name.strip(), req.email.strip().lower(),
        hash_password(req.password.strip()), json.dumps(perms), req.phone or ""
    ))

    log_admin_activity(
        cursor, "admin", req.admin_name or "Super Admin",
        "CREATE_ADMIN_USER", "AdminUser", uid,
        f"Created Super Admin account {req.username}"
    )

    conn.commit()
    conn.close()
    return {"status": "success", "message": f"Admin account '{req.username}' created successfully."}

# 17. Create New Customer
@admin_api.post("/customers")
def create_customer(req: CreateCustomerRequest):
    conn = get_connection()
    cursor = conn.cursor()

    cust_id = f"user_{int(datetime.now().timestamp())}"
    uname = req.name.strip().lower().replace(" ", "_")[:12] + f"_{str(int(datetime.now().timestamp()))[-4:]}"
    email = req.email.strip().lower() if req.email else f"{uname}@wellbeing.com"

    cursor.execute("""
    INSERT INTO users (id, username, name, email, password_hash, mobile, age, gender, place, preferred_language, status)
    VALUES (?, ?, ?, ?, 'wwc_client_pwd', ?, ?, ?, ?, ?, 'active');
    """, (cust_id, uname, req.name.strip(), email, req.mobile.strip(), req.age or 30, req.gender or "Male", req.place or "Bengaluru", req.preferred_language or "English"))

    # Profile
    cursor.execute("""
    INSERT INTO user_profiles (user_id, avatar_url, height_cm, start_weight_kg, current_weight_kg, goal_weight_kg, daily_score, streak_days, membership_plan, membership_days_left)
    VALUES (?, '/assets/user_avatar.png', ?, ?, ?, ?, 80, 1, ?, 30);
    """, (cust_id, req.height_cm or 172.0, req.current_weight_kg or 78.0, req.current_weight_kg or 78.0, req.target_weight_kg or 72.0, req.membership_plan or "1 Month Plan"))

    # Goal
    cat_map = {
        "Weight Management": "goal_weight",
        "Skin Health": "goal_skin",
        "Energy & Fitness": "goal_energy",
        "Digestive Health": "goal_digest",
        "Overall Wellness": "goal_overall",
        "Mental Health": "goal_stress"
    }
    gid = cat_map.get(req.primary_category, "goal_weight")
    cursor.execute("INSERT OR IGNORE INTO user_wellness_goals VALUES (?, ?);", (cust_id, gid))

    # Questionnaire
    q_data = {
        "category": req.primary_category,
        "height_cm": req.height_cm,
        "current_weight_kg": req.current_weight_kg,
        "target_weight_kg": req.target_weight_kg,
        "dietary_preference": "Balanced",
        "daily_target": "2.5 Liters Water, 8,000 Steps",
        "medical_history": "Self-reported: Good health condition"
    }
    cursor.execute("""
    INSERT INTO user_wellness_questionnaires (user_id, categories_json, subcategories_json, responses_json, height_cm, current_weight_kg, target_weight_kg, dietary_pref)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?);
    """, (cust_id, json.dumps([req.primary_category]), json.dumps([f"{req.primary_category} Program"]), json.dumps(q_data), req.height_cm, req.current_weight_kg, req.target_weight_kg, "Balanced"))

    # Subscription
    plan_id = "plan_1m"
    if "3 Month" in req.membership_plan:
        plan_id = "plan_3m"
    elif "6 Month" in req.membership_plan:
        plan_id = "plan_6m"
    s_id = f"sub_{cust_id}"
    start_d = date.today().isoformat()
    end_d = (date.today() + timedelta(days=30)).isoformat()
    cursor.execute("""
    INSERT INTO subscriptions (id, user_id, membership_id, status, start_date, end_date, is_trial)
    VALUES (?, ?, ?, 'active', ?, ?, 0);
    """, (s_id, cust_id, plan_id, start_d, end_d))

    # Payment
    inv_no = f"INV-2026-{str(int(datetime.now().timestamp()))[-5:]}"
    cursor.execute("""
    INSERT INTO payments (id, user_id, customer_name, customer_mobile, customer_email, membership_id, plan_name, amount_inr, payment_method, status, invoice_number, category_id)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'UPI', ?, ?, ?);
    """, (f"pay_{cust_id}", cust_id, req.name, req.mobile, email, plan_id, req.membership_plan, req.amount_inr, req.payment_status or "Success", inv_no, gid))

    # Delivery Kit
    cursor.execute("""
    INSERT INTO breakfast_kit_deliveries (id, user_id, customer_name, shipping_address, city, contact_phone, courier_partner, delivery_status, notes)
    VALUES (?, ?, ?, ?, ?, ?, 'BlueDart Express', 'Pending', 'Starter 25-Day Breakfast Nutrition Kit');
    """, (f"kit_{cust_id}", cust_id, req.name, f"Resident Address, {req.place}", req.place or "Bengaluru", req.mobile))

    log_admin_activity(cursor, "admin", req.admin_name or "Super Admin", "CREATE_CUSTOMER", "User", cust_id, f"Created customer {req.name} ({req.mobile})")

    conn.commit()
    conn.close()

    return {
        "status": "success",
        "message": f"Customer '{req.name}' successfully registered with ID {cust_id}",
        "customer_id": cust_id
    }

# 18. Delete Customer
@admin_api.delete("/customers/{user_id}")
def delete_customer(user_id: str, admin_name: Optional[str] = "Super Admin"):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT name FROM users WHERE id = ?;", (user_id,))
    row = cursor.fetchone()
    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="Customer not found")

    cust_name = row["name"]
    cursor.execute("DELETE FROM users WHERE id = ?;", (user_id,))
    log_admin_activity(cursor, "admin", admin_name or "Super Admin", "DELETE_CUSTOMER", "User", user_id, f"Permanently deleted customer {cust_name} ({user_id})")

    conn.commit()
    conn.close()
    return {"status": "success", "message": f"Customer {cust_name} permanently deleted."}

# 19. Products Management
@admin_api.get("/products")
def get_products():
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM products ORDER BY stock_qty ASC;")
    rows = cursor.fetchall()
    conn.close()

    products = []
    low_stock_count = 0
    for r in rows:
        item = dict(r)
        item["is_low_stock"] = item["stock_qty"] <= item["low_stock_threshold"]
        if item["is_low_stock"]:
            low_stock_count += 1
        products.append(item)

    return {
        "status": "success",
        "products": products,
        "total_products": len(products),
        "low_stock_count": low_stock_count
    }

@admin_api.post("/products")
def create_product(req: ProductCreateRequest):
    conn = get_connection()
    cursor = conn.cursor()
    pid = f"prod_{int(datetime.now().timestamp())}"
    cursor.execute("""
    INSERT INTO products (id, name, category, price_inr, cost_inr, stock_qty, low_stock_threshold, sku, description, benefits, image_url)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
    """, (pid, req.name, req.category, req.price_inr, req.cost_inr or 0, req.stock_qty or 50, req.low_stock_threshold or 15, req.sku, req.description, req.benefits, req.image_url))

    log_admin_activity(cursor, "admin", "Super Admin", "CREATE_PRODUCT", "Product", pid, f"Added product {req.name} ({req.sku})")
    conn.commit()
    conn.close()
    return {"status": "success", "message": f"Product '{req.name}' added successfully."}

@admin_api.put("/products/{product_id}")
def update_product(product_id: str, req: ProductUpdateRequest):
    conn = get_connection()
    cursor = conn.cursor()
    fields = []
    values = []
    if req.name is not None:
        fields.append("name = ?")
        values.append(req.name)
    if req.category is not None:
        fields.append("category = ?")
        values.append(req.category)
    if req.price_inr is not None:
        fields.append("price_inr = ?")
        values.append(req.price_inr)
    if req.stock_qty is not None:
        fields.append("stock_qty = ?")
        values.append(req.stock_qty)
    if req.low_stock_threshold is not None:
        fields.append("low_stock_threshold = ?")
        values.append(req.low_stock_threshold)
    if req.description is not None:
        fields.append("description = ?")
        values.append(req.description)

    if fields:
        values.append(product_id)
        cursor.execute(f"UPDATE products SET {', '.join(fields)} WHERE id = ?;", tuple(values))
        log_admin_activity(cursor, "admin", "Super Admin", "UPDATE_PRODUCT", "Product", product_id, "Updated product inventory details")
        conn.commit()

    conn.close()
    return {"status": "success", "message": "Product updated successfully."}

# 20. Orders & Deliveries
@admin_api.get("/orders")
def get_orders():
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
    SELECT o.*, u.mobile as customer_mobile
    FROM product_orders o
    LEFT JOIN users u ON o.user_id = u.id
    ORDER BY o.created_at DESC;
    """)
    rows = cursor.fetchall()
    conn.close()
    return {"status": "success", "orders": [dict(r) for r in rows]}

@admin_api.put("/orders/{order_id}")
def update_order(order_id: str, delivery_status: str = Query(...), courier_partner: Optional[str] = "BlueDart Express", tracking_number: Optional[str] = None):
    conn = get_connection()
    cursor = conn.cursor()
    now_str = date.today().isoformat()
    cursor.execute("""
    UPDATE product_orders
    SET delivery_status = ?, courier_partner = ?, tracking_number = COALESCE(?, tracking_number),
        delivered_date = CASE WHEN ? = 'Delivered' THEN ? ELSE delivered_date END
    WHERE id = ?;
    """, (delivery_status, courier_partner, tracking_number, delivery_status, now_str, order_id))

    log_admin_activity(cursor, "admin", "Super Admin", "UPDATE_ORDER", "Order", order_id, f"Order status changed to {delivery_status}")
    conn.commit()
    conn.close()
    return {"status": "success", "message": "Order delivery updated successfully."}

# 21. Memberships CRUD
@admin_api.post("/memberships")
def create_membership_plan(req: MembershipCreateRequest):
    conn = get_connection()
    cursor = conn.cursor()
    pid = f"plan_{int(datetime.now().timestamp())}"
    cursor.execute("""
    INSERT INTO memberships (id, name, duration_months, price_inr, original_price_inr, discount_label, programme_included, features)
    VALUES (?, ?, ?, ?, ?, ?, 1, ?);
    """, (pid, req.name, req.duration_months, req.price_inr, req.original_price_inr or req.price_inr, req.discount_label or "", json.dumps(req.features or ["Personalized Nutrition", "Coach Support"])))

    log_admin_activity(cursor, "admin", "Super Admin", "CREATE_MEMBERSHIP_PLAN", "Membership", pid, f"Created membership plan {req.name}")
    conn.commit()
    conn.close()
    return {"status": "success", "message": f"Membership plan '{req.name}' created."}

# 22. Profile Password Change
@admin_api.post("/profile/password")
def change_super_admin_password(req: ChangePasswordRequest):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT password_hash FROM admin_users WHERE username = 'admin' AND role = 'super_admin';")
    row = cursor.fetchone()
    if not row or not verify_password(req.old_password.strip(), row["password_hash"]):
        conn.close()
        raise HTTPException(status_code=400, detail="Current password entered is incorrect.")

    cursor.execute("UPDATE admin_users SET password_hash = ? WHERE username = 'admin';", (hash_password(req.new_password.strip()),))
    log_admin_activity(cursor, "admin", "Super Admin", "PASSWORD_CHANGE", "AdminUser", "admin", "Super Admin password updated securely")
    conn.commit()
    conn.close()
    return {"status": "success", "message": "Super Admin password updated successfully."}

# 23. Database Backup Export
@admin_api.get("/backup")
def export_database_backup():
    conn = get_connection()
    cursor = conn.cursor()

    tables = ["users", "user_profiles", "user_wellness_goals", "user_wellness_questionnaires", "memberships", "subscriptions", "payments", "products", "product_orders", "customer_admin_notes", "customer_communication_logs", "admin_activity_logs"]
    backup_data = {}
    for t in tables:
        try:
            cursor.execute(f"SELECT * FROM {t};")
            backup_data[t] = [dict(r) for r in cursor.fetchall()]
        except Exception:
            backup_data[t] = []

    log_admin_activity(cursor, "admin", "Super Admin", "DATABASE_BACKUP", "System", "AllTables", "Generated full database JSON backup export")
    conn.commit()
    conn.close()

    return {
        "status": "success",
        "timestamp": datetime.now().isoformat(),
        "tables_backed_up": list(backup_data.keys()),
        "record_counts": {t: len(backup_data[t]) for t in backup_data},
        "data": backup_data
    }

@admin_api.get("/trial-feedback")
def get_admin_trial_feedback():
    conn = get_connection()
    cursor = conn.cursor()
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
    cursor.execute("""
    SELECT f.*, u.customer_id as formatted_customer_id, u.place as customer_place
    FROM free_trial_feedback f
    LEFT JOIN users u ON f.user_id = u.id
    ORDER BY f.updated_at DESC, f.created_at DESC;
    """)
    rows = [dict(r) for r in cursor.fetchall()]
    conn.close()

    total = len(rows)
    avg_rating = round(sum(r["star_rating"] for r in rows) / total, 1) if total > 0 else 0.0
    continue_count = sum(1 for r in rows if r["continuation_choice"] == "continue")
    discontinue_count = sum(1 for r in rows if r["continuation_choice"] == "discontinue")

    return {
        "status": "success",
        "total": total,
        "average_rating": avg_rating,
        "continue_count": continue_count,
        "discontinue_count": discontinue_count,
        "feedback_list": rows,
    }


@admin_api.get("/referrals-rewards")
def get_admin_referrals_rewards():
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
    SELECT r.*, u.name as referrer_name, u.customer_id as referrer_customer_id, u.email as referrer_email
    FROM referrals r
    LEFT JOIN users u ON r.user_id = u.id
    ORDER BY r.created_at DESC;
    """)
    referrals = [dict(r) for r in cursor.fetchall()]

    cursor.execute("""
    SELECT rw.*, u.name as customer_name, u.customer_id as formatted_customer_id, u.email as customer_email
    FROM rewards rw
    LEFT JOIN users u ON rw.user_id = u.id
    ORDER BY COALESCE(rw.free_renewal_unlocked, 0) DESC, rw.user_id ASC;
    """)
    rewards_rows = [dict(r) for r in cursor.fetchall()]

    # Attach verified count per referrer
    for rw in rewards_rows:
        uid = rw["user_id"]
        uid_refs = [rf for rf in referrals if rf["user_id"] == uid and not rf.get("fraud_flag")]
        paid_refs = [rf for rf in uid_refs if rf.get("payment_verified") == 1 or rf.get("status") == "Completed (Paid)"]
        rw["total_referred"] = len(uid_refs)
        rw["verified_paid_count"] = len(paid_refs)
        rw["pending_count"] = len(uid_refs) - len(paid_refs)

    cursor.execute("SELECT * FROM achievement_gifts ORDER BY id ASC;")
    gifts = [dict(r) for r in cursor.fetchall()]
    for g in gifts:
        cursor.execute("SELECT COUNT(*) FROM customer_achievements WHERE achievement_id = ? AND status = 'earned';", (g["id"],))
        g["earned_count"] = cursor.fetchone()[0]
        cursor.execute("SELECT COUNT(*) FROM customer_achievements WHERE achievement_id = ? AND status = 'redeemed';", (g["id"],))
        g["redeemed_count"] = cursor.fetchone()[0]

    conn.close()

    total_referrals = len(referrals)
    verified_paid = sum(1 for r in referrals if not r.get("fraud_flag") and (r.get("payment_verified") == 1 or r.get("status") == "Completed (Paid)"))
    flagged_count = sum(1 for r in referrals if r.get("fraud_flag"))
    pending_count = total_referrals - verified_paid - flagged_count
    unlocked_count = sum(1 for rw in rewards_rows if rw.get("free_renewal_unlocked"))
    redeemed_count = sum(1 for rw in rewards_rows if rw.get("free_renewal_redeemed"))

    return {
        "status": "success",
        "summary": {
            "total_referrals": total_referrals,
            "verified_paid_referrals": verified_paid,
            "pending_referrals": pending_count,
            "flagged_referrals": flagged_count,
            "free_renewals_unlocked": unlocked_count,
            "free_renewals_redeemed": redeemed_count,
        },
        "referrals": referrals,
        "referrers": rewards_rows,
        "gifts": gifts,
    }


@admin_api.post("/referrals/{ref_id}/action")
def admin_referral_action(ref_id: str, action: str = "verify", reason: str = ""):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM referrals WHERE id = ?;", (ref_id,))
    ref = cursor.fetchone()
    if not ref:
        conn.close()
        raise HTTPException(status_code=404, detail="Referral record not found")

    ref_dict = dict(ref)
    referrer_id = ref_dict["user_id"]

    if action == "verify":
        cursor.execute("""
        UPDATE referrals SET payment_verified = 1, status = 'Completed (Paid)', fraud_flag = 0, fraud_reason = NULL
        WHERE id = ?;
        """, (ref_id,))
        # Recount verified paid referrals for referrer
        cursor.execute("""
        SELECT COUNT(DISTINCT COALESCE(referred_user_id, id)) FROM referrals
        WHERE user_id = ? AND payment_verified = 1 AND COALESCE(fraud_flag, 0) = 0;
        """, (referrer_id,))
        v_count = cursor.fetchone()[0]
        if v_count >= 5:
            cursor.execute("""
            UPDATE rewards SET free_renewal_unlocked = 1, free_renewal_unlocked_at = COALESCE(free_renewal_unlocked_at, CURRENT_TIMESTAMP)
            WHERE user_id = ?;
            """, (referrer_id,))
            cursor.execute("""
            INSERT OR IGNORE INTO customer_achievements (id, user_id, achievement_id, status)
            VALUES (?, ?, 'ach_refer_5', 'earned');
            """, (f"ca_{referrer_id}_ach_refer_5", referrer_id))
        log_admin_activity(cursor, "admin", "Super Admin", "VERIFY_REFERRAL", "Referral", ref_id, f"Verified paid referral for {referrer_id}")
    elif action == "flag_fraud":
        cursor.execute("""
        UPDATE referrals SET fraud_flag = 1, payment_verified = 0, status = 'Flagged Duplicate', fraud_reason = ?
        WHERE id = ?;
        """, (reason or "Flagged as duplicate/fraudulent by Super Admin", ref_id))
        log_admin_activity(cursor, "admin", "Super Admin", "FLAG_REFERRAL_FRAUD", "Referral", ref_id, reason or "Flagged duplicate/fraudulent referral")
    else:
        conn.close()
        raise HTTPException(status_code=400, detail="Unsupported referral action")

    conn.commit()
    conn.close()
    return {"status": "success", "referral_id": ref_id, "action": action}


@admin_api.post("/achievements/{ach_id}/toggle")
def admin_toggle_achievement_gift(ach_id: str):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT is_active FROM achievement_gifts WHERE id = ?;", (ach_id,))
    row = cursor.fetchone()
    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="Achievement gift not found")
    next_active = 0 if row[0] else 1
    cursor.execute("UPDATE achievement_gifts SET is_active = ? WHERE id = ?;", (next_active, ach_id))
    log_admin_activity(cursor, "admin", "Super Admin", "TOGGLE_GIFT_REWARD", "AchievementGift", ach_id, f"Set is_active={next_active}")
    conn.commit()
    conn.close()
    return {"status": "success", "achievement_id": ach_id, "is_active": bool(next_active)}


# Mount strictly protected Super Admin endpoints
router.include_router(admin_api)
