from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import json
from datetime import datetime, timedelta
import uuid
from backend.database import get_connection

router = APIRouter(prefix="/api/membership", tags=["Membership"])

class SubscribeRequest(BaseModel):
    user_id: str
    membership_id: str
    payment_method: str = "UPI"

class FreeTrialRequest(BaseModel):
    user_id: str

class FreeTrialFeedbackRequest(BaseModel):
    user_id: str
    star_rating: int
    rating_label: str
    continuation_choice: str
    feedback_text: str
    trial_plan: str = "2-Day Free Trial"

@router.get("/plans")
def get_plans():
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM memberships ORDER BY duration_months ASC;")
    rows = cursor.fetchall()
    conn.close()
    result = []
    for r in rows:
        item = dict(r)
        if item.get("features"):
            try:
                item["features"] = json.loads(item["features"])
            except:
                pass
        result.append(item)
    return result

@router.get("/benefits")
def get_benefits():
    return [
        {
            "id": "ben_1",
            "title": "25-Day Startup Kit",
            "subtitle": "Get started with essential nutrition & wellness products.",
            "icon": "Gift",
            "tag": "Essential"
        },
        {
            "id": "ben_2",
            "title": "Expected Result: 3 - 4 kg Weight Loss*",
            "subtitle": "A typical, expected range based on program adherence, which may vary for each individual.",
            "icon": "Scale",
            "tag": "Clinical"
        },
        {
            "id": "ben_3",
            "title": "Wellness Marathon",
            "subtitle": "Stay active, build consistency and stay motivated together with the community.",
            "icon": "Flame",
            "tag": "Community"
        },
        {
            "id": "ben_4",
            "title": "Special Family Session",
            "subtitle": "Wellness Living for you and your family with dedicated doctor & lifestyle coaches.",
            "icon": "Users",
            "tag": "Inclusive"
        },
        {
            "id": "ben_5",
            "title": "Food Management Plan",
            "subtitle": "Personalised diet guidance, meal ideas, macro breakdowns and healthy daily habits.",
            "icon": "Utensils",
            "tag": "Personalised"
        }
    ]

@router.post("/subscribe")
def subscribe_plan(req: SubscribeRequest):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM memberships WHERE id = ?;", (req.membership_id,))
    plan = cursor.fetchone()
    if not plan:
        conn.close()
        raise HTTPException(status_code=404, detail="Membership plan not found")

    plan_dict = dict(plan)
    start_date = datetime.now().date()
    end_date = start_date + timedelta(days=plan_dict["duration_months"] * 30)

    # Check if customer is renewing and eligible for unlocked 5/5 Free Membership Renewal
    cursor.execute("""
    SELECT COUNT(*) FROM subscriptions
    WHERE user_id = ? AND is_trial = 0 AND status IN ('active', 'expired', 'completed');
    """, (req.user_id,))
    prior_paid_count = cursor.fetchone()[0]

    cursor.execute("""
    SELECT free_renewal_unlocked, free_renewal_redeemed FROM rewards WHERE user_id = ?;
    """, (req.user_id,))
    rw_row = cursor.fetchone()
    free_renewal_applied = False
    amount_charged = plan_dict["price_inr"]
    pay_method = req.payment_method or "UPI"

    if prior_paid_count >= 1 and rw_row and rw_row[0] == 1 and (rw_row[1] or 0) == 0:
        free_renewal_applied = True
        amount_charged = 0
        pay_method = "Free Referral Renewal (5/5)"
        cursor.execute("""
        UPDATE rewards
        SET free_renewal_redeemed = 1, free_renewal_redeemed_at = CURRENT_TIMESTAMP
        WHERE user_id = ?;
        """, (req.user_id,))
        cursor.execute("""
        UPDATE customer_achievements
        SET status = 'redeemed', redeemed_at = CURRENT_TIMESTAMP
        WHERE user_id = ? AND achievement_id = 'ach_refer_5';
        """, (req.user_id,))

    sub_id = f"sub_{uuid.uuid4().hex[:8]}"
    cursor.execute("""
    INSERT INTO subscriptions (id, user_id, membership_id, status, start_date, end_date, is_trial)
    VALUES (?, ?, ?, 'active', ?, ?, 0);
    """, (sub_id, req.user_id, req.membership_id, start_date.isoformat(), end_date.isoformat()))

    # Update user profile
    cursor.execute("""
    UPDATE user_profiles
    SET membership_plan = ?, membership_days_left = ?
    WHERE user_id = ?;
    """, (f"{plan_dict['name']} (Active)", plan_dict["duration_months"] * 30, req.user_id))

    # Record Customer Membership for Admin Dashboard
    cursor.execute("SELECT name, mobile, email FROM users WHERE id = ?;", (req.user_id,))
    u_row = cursor.fetchone()
    user_name = u_row[0] if u_row else "Valued Customer"
    user_mob = u_row[1] if u_row else "+91 9876543210"
    user_email = u_row[2] if u_row else "customer@wellbeing.com"

    cm_id = f"cm_{req.user_id}_{req.membership_id}"
    cursor.execute("""
    INSERT OR REPLACE INTO customer_memberships (id, user_id, membership_id, plan_name, duration_months, price_inr, start_date, end_date, status, renewal_status, product_delivery_status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Active', 'Upcoming', 'Dispatched');
    """, (cm_id, req.user_id, req.membership_id, plan_dict["name"], plan_dict["duration_months"], amount_charged, start_date.isoformat(), end_date.isoformat()))

    # Record Payment for Admin Dashboard & Revenue
    pay_id = f"pay_{uuid.uuid4().hex[:10]}"
    inv_num = f"INV-2026-{uuid.uuid4().hex[:6].upper()}"
    cursor.execute("""
    INSERT INTO payments (id, user_id, customer_name, customer_mobile, customer_email, membership_id, plan_name, amount_inr, payment_method, status, invoice_number)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Success', ?);
    """, (pay_id, req.user_id, user_name, user_mob, user_email, req.membership_id, plan_dict["name"], amount_charged, pay_method, inv_num))

    # If this was a genuine paid membership (amount > 0), verify any pending referral for this customer
    if amount_charged > 0:
        cursor.execute("""
        SELECT id, user_id FROM referrals
        WHERE referred_user_id = ? AND payment_verified = 0 AND COALESCE(fraud_flag, 0) = 0;
        """, (req.user_id,))
        pending_ref = cursor.fetchone()
        if pending_ref:
            ref_id, referrer_id = pending_ref[0], pending_ref[1]
            cursor.execute("""
            UPDATE referrals
            SET payment_verified = 1, status = 'Completed (Paid)', payment_id = ?
            WHERE id = ?;
            """, (pay_id, ref_id))

            # Recount unique verified paid referrals for referrer
            cursor.execute("""
            SELECT COUNT(DISTINCT COALESCE(referred_user_id, id)) FROM referrals
            WHERE user_id = ? AND payment_verified = 1 AND COALESCE(fraud_flag, 0) = 0;
            """, (referrer_id,))
            verified_count = cursor.fetchone()[0]
            if verified_count >= 5:
                cursor.execute("""
                UPDATE rewards
                SET free_renewal_unlocked = 1, free_renewal_unlocked_at = COALESCE(free_renewal_unlocked_at, CURRENT_TIMESTAMP)
                WHERE user_id = ?;
                """, (referrer_id,))
                cursor.execute("""
                INSERT OR IGNORE INTO customer_achievements (id, user_id, achievement_id, status)
                VALUES (?, ?, 'ach_refer_5', 'earned');
                """, (f"ca_{referrer_id}_ach_refer_5", referrer_id))

    # Activity Log
    cursor.execute("""
    INSERT INTO customer_activity_logs (user_id, activity_type, description, new_value)
    VALUES (?, 'MEMBERSHIP_SUBSCRIBE', ?, 'Active');
    """, (req.user_id, f"{'Free Referral Renewal applied for' if free_renewal_applied else 'Subscribed to'} {plan_dict['name']}"))

    conn.commit()
    conn.close()

    return {
        "status": "success",
        "subscription_id": sub_id,
        "plan_name": plan_dict["name"],
        "amount_paid_inr": amount_charged,
        "free_renewal_applied": free_renewal_applied,
        "end_date": end_date.isoformat()
    }

@router.post("/free-trial")
def activate_free_trial(req: FreeTrialRequest):
    conn = get_connection()
    cursor = conn.cursor()
    start_date = datetime.now().date()
    end_date = start_date + timedelta(days=2)

    sub_id = f"trial_{uuid.uuid4().hex[:8]}"
    cursor.execute("""
    INSERT INTO subscriptions (id, user_id, membership_id, status, start_date, end_date, is_trial)
    VALUES (?, ?, 'plan_1m', 'trial', ?, ?, 1);
    """, (sub_id, req.user_id, start_date.isoformat(), end_date.isoformat()))

    cursor.execute("""
    UPDATE user_profiles
    SET membership_plan = '2-Day Free Trial (Active)', membership_days_left = 2
    WHERE user_id = ?;
    """, (req.user_id,))

    conn.commit()
    conn.close()

    return {
        "status": "success",
        "message": "2-Day Free Trial Activated Successfully!",
        "days_left": 2,
        "end_date": end_date.isoformat()
    }


@router.post("/trial-feedback")
def submit_trial_feedback(req: FreeTrialFeedbackRequest):
    if req.star_rating < 1 or req.star_rating > 5:
        raise HTTPException(status_code=400, detail="Star rating must be between 1 and 5.")
    if req.continuation_choice not in ("continue", "discontinue"):
        raise HTTPException(status_code=400, detail="Continuation choice must be 'continue' or 'discontinue'.")
    if not req.feedback_text or not req.feedback_text.strip():
        raise HTTPException(status_code=400, detail="Please share your feedback before submitting.")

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

    cursor.execute("SELECT name, email, mobile FROM users WHERE id = ?;", (req.user_id,))
    u_row = cursor.fetchone()
    cust_name = u_row[0] if u_row else "Guest Customer"
    cust_email = u_row[1] if u_row else ""
    cust_mobile = u_row[2] if u_row else ""

    fb_id = f"fb_{req.user_id}"
    fb_text = req.feedback_text.strip()
    r_label = req.rating_label.strip()

    cursor.execute("""
    INSERT INTO free_trial_feedback (
        id, user_id, customer_name, customer_email, customer_mobile,
        star_rating, rating_label, continuation_choice, feedback_text, trial_plan
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
        customer_name = excluded.customer_name,
        customer_email = excluded.customer_email,
        customer_mobile = excluded.customer_mobile,
        star_rating = excluded.star_rating,
        rating_label = excluded.rating_label,
        continuation_choice = excluded.continuation_choice,
        feedback_text = excluded.feedback_text,
        trial_plan = excluded.trial_plan,
        updated_at = CURRENT_TIMESTAMP;
    """, (
        fb_id, req.user_id, cust_name, cust_email, cust_mobile,
        req.star_rating, r_label, req.continuation_choice, fb_text, req.trial_plan
    ))

    if u_row:
        try:
            cursor.execute("""
            INSERT INTO customer_activity_logs (user_id, activity_type, description, new_value)
            VALUES (?, 'FREE_TRIAL_FEEDBACK', ?, ?);
            """, (
                req.user_id,
                f"Submitted {req.star_rating}-star Free Trial feedback ({req.continuation_choice}).",
                fb_text[:180],
            ))
        except Exception:
            pass

    conn.commit()
    conn.close()

    return {
        "status": "success",
        "id": fb_id,
        "user_id": req.user_id,
        "star_rating": req.star_rating,
        "rating_label": r_label,
        "continuation_choice": req.continuation_choice,
        "feedback_text": fb_text,
        "trial_plan": req.trial_plan,
    }


@router.get("/trial-feedback/{user_id}")
def get_user_trial_feedback(user_id: str):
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
    SELECT id, user_id, star_rating, rating_label, continuation_choice, feedback_text, trial_plan, created_at, updated_at
    FROM free_trial_feedback
    WHERE user_id = ?;
    """, (user_id,))
    row = cursor.fetchone()
    conn.close()
    if row:
        return {"status": "success", "feedback": dict(row)}
    return {"status": "success", "feedback": None}

