from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
import uuid
from backend.database import get_connection

router = APIRouter(prefix="/api/referrals", tags=["Referrals"])


class InviteFriendRequest(BaseModel):
    user_id: str
    friend_name: str
    friend_phone_or_email: Optional[str] = None


class ApplyReferralRequest(BaseModel):
    referred_user_id: str
    referral_code: str
    friend_name: str
    friend_email: Optional[str] = None
    friend_mobile: Optional[str] = None


def ensure_user_reward_row(cursor, user_id: str):
    cursor.execute("SELECT * FROM rewards WHERE user_id = ?;", (user_id,))
    row = cursor.fetchone()
    if row:
        return dict(row)

    # Generate unique deterministic-safe referral code for customer
    suffix = user_id[-4:].upper() if len(user_id) >= 4 else uuid.uuid4().hex[:4].upper()
    code = "WELL200" if user_id == "user_member" else f"WWC{suffix}{uuid.uuid4().hex[:2].upper()}"
    try:
        cursor.execute("""
        INSERT INTO rewards (user_id, referral_code, total_earned_inr, pending_inr, reward_per_referral, free_renewal_unlocked, free_renewal_redeemed)
        VALUES (?, ?, 0, 0, 200, 0, 0);
        """, (user_id, code))
    except Exception:
        pass
    return {
        "user_id": user_id,
        "referral_code": code,
        "total_earned_inr": 0,
        "pending_inr": 0,
        "reward_per_referral": 200,
        "free_renewal_unlocked": 0,
        "free_renewal_redeemed": 0,
    }


def get_milestone_label(paid_count: int) -> str:
    if paid_count <= 0:
        return "0/5 – Start Referring"
    if paid_count == 1:
        return "1/5 – One Friend Joined"
    if paid_count == 2:
        return "2/5 – Two Friends Joined"
    if paid_count == 3:
        return "3/5 – Three Friends Joined"
    if paid_count == 4:
        return "4/5 – One More to Go!"
    return "5/5 – Reward Unlocked!"


def evaluate_customer_achievements(cursor, user_id: str, paid_referrals_count: int):
    # Fetch all active gifts
    cursor.execute("SELECT * FROM achievement_gifts WHERE is_active = 1;")
    gifts = [dict(r) for r in cursor.fetchall()]

    # Fetch existing customer_achievements records
    cursor.execute("SELECT * FROM customer_achievements WHERE user_id = ?;", (user_id,))
    existing_map = {r["achievement_id"]: dict(r) for r in cursor.fetchall()}

    # Compute real customer progress signals
    cursor.execute("SELECT COUNT(*) FROM user_wellness_goals WHERE user_id = ?;", (user_id,))
    goals_count = cursor.fetchone()[0]

    cursor.execute("SELECT streak_days FROM user_profiles WHERE user_id = ?;", (user_id,))
    prof_row = cursor.fetchone()
    streak_days = (prof_row[0] or 0) if prof_row else 0

    cursor.execute("SELECT MAX(water_current_l) FROM daily_checklists WHERE user_id = ?;", (user_id,))
    water_row = cursor.fetchone()
    max_water = (water_row[0] or 0.0) if water_row else 0.0

    cursor.execute("SELECT COUNT(*) FROM meal_logs WHERE user_id = ?;", (user_id,))
    meals_count = cursor.fetchone()[0]

    eligibility_met = {
        "assessment": goals_count >= 1,
        "streak": streak_days >= 5,
        "water": max_water >= 2.5,
        "meals": meals_count >= 3,
        "referrals": paid_referrals_count >= 5,
    }

    achievements = []
    for g in gifts:
        ach_id = g["id"]
        mtype = g.get("milestone_type", "")
        is_met = eligibility_met.get(mtype, False)
        rec = existing_map.get(ach_id)

        if rec:
            status = rec["status"]
        elif is_met:
            status = "earned"
            try:
                cursor.execute("""
                INSERT OR IGNORE INTO customer_achievements (id, user_id, achievement_id, status)
                VALUES (?, ?, ?, 'earned');
                """, (f"ca_{user_id}_{ach_id}", user_id, ach_id))
            except Exception:
                pass
        else:
            status = "available"

        achievements.append({
            "id": ach_id,
            "title": g["title"],
            "description": g["description"],
            "gift_name": g["gift_name"],
            "eligibility_criteria": g["eligibility_criteria"],
            "milestone_type": mtype,
            "milestone_target": g["milestone_target"],
            "badge_icon": g["badge_icon"],
            "badge_color": g["badge_color"],
            "status": status,  # 'available' | 'earned' | 'redeemed'
            "earned_at": rec["earned_at"] if rec else None,
            "redeemed_at": rec["redeemed_at"] if rec else None,
        })

    return achievements


@router.get("/{user_id}")
def get_referral_info(user_id: str):
    conn = get_connection()
    cursor = conn.cursor()

    reward_data = ensure_user_reward_row(cursor, user_id)

    cursor.execute("""
    SELECT * FROM referrals WHERE user_id = ? ORDER BY created_at DESC;
    """, (user_id,))
    ref_rows = [dict(r) for r in cursor.fetchall()]

    # Count only genuine, non-fraud referrals
    valid_refs = [r for r in ref_rows if not r.get("fraud_flag")]
    paid_refs = [r for r in valid_refs if r.get("payment_verified") == 1 or r.get("status") == "Completed (Paid)"]
    pending_refs = [r for r in valid_refs if r not in paid_refs]

    # Unique referred users count
    unique_paid_keys = set()
    for pr in paid_refs:
        key = pr.get("referred_user_id") or pr.get("friend_email") or pr.get("friend_mobile") or pr.get("id")
        unique_paid_keys.add(key)

    successful_paid_count = len(unique_paid_keys)
    total_referred = len(valid_refs)
    pending_count = len(pending_refs)

    unlocked = bool(reward_data.get("free_renewal_unlocked")) or successful_paid_count >= 5
    redeemed = bool(reward_data.get("free_renewal_redeemed"))

    if unlocked and not reward_data.get("free_renewal_unlocked"):
        try:
            cursor.execute("""
            UPDATE rewards SET free_renewal_unlocked = 1, free_renewal_unlocked_at = CURRENT_TIMESTAMP WHERE user_id = ?;
            """, (user_id,))
        except Exception:
            pass

    if redeemed:
        free_renewal_status = "Redeemed"
        free_renewal_message = "Your 5/5 Free Membership Renewal reward has been applied to your renewal!"
    elif unlocked:
        free_renewal_status = "Unlocked"
        free_renewal_message = "Congratulations! You have successfully referred 5 friends. Your next membership renewal is FREE!"
    else:
        free_renewal_status = "Locked"
        remaining = max(0, 5 - successful_paid_count)
        free_renewal_message = f"Refer {remaining} more friend{'s' if remaining != 1 else ''} with a paid membership to unlock 1 FREE renewal."

    achievements = evaluate_customer_achievements(cursor, user_id, successful_paid_count)

    conn.commit()
    conn.close()

    code = reward_data.get("referral_code", "WELL200")
    return {
        "invite_code": code,
        "referral_link": f"https://wellbeingcoach.app/join?ref={code}",
        "reward_amount_inr": reward_data.get("reward_per_referral", 200),
        "total_earned_inr": reward_data.get("total_earned_inr", 0),
        "pending_inr": reward_data.get("pending_inr", 0),
        "total_referred": total_referred,
        "successful_paid_count": successful_paid_count,
        "pending_count": pending_count,
        "completed_count": successful_paid_count,
        "target_referrals": 5,
        "progress_milestone_label": get_milestone_label(successful_paid_count),
        "free_renewal_status": free_renewal_status,
        "free_renewal_unlocked": unlocked,
        "free_renewal_redeemed": redeemed,
        "free_renewal_message": free_renewal_message,
        "cash_withdrawal_allowed": False,
        "referrals": ref_rows,
        "achievements": achievements,
    }


@router.post("/invite")
def invite_friend(req: InviteFriendRequest):
    conn = get_connection()
    cursor = conn.cursor()

    reward_data = ensure_user_reward_row(cursor, req.user_id)
    code = reward_data["referral_code"]

    # Check self-referral or duplicate contact
    cursor.execute("SELECT email, mobile FROM users WHERE id = ?;", (req.user_id,))
    u_row = cursor.fetchone()
    contact = (req.friend_phone_or_email or "").strip()

    is_fraud = 0
    fraud_reason = None
    if u_row and contact:
        if (u_row[0] and contact.lower() == u_row[0].lower()) or (u_row[1] and contact == u_row[1]):
            is_fraud = 1
            fraud_reason = "Self-referral attempt detected"

    if contact and not is_fraud:
        cursor.execute("""
        SELECT id FROM referrals
        WHERE user_id = ? AND (LOWER(COALESCE(friend_email, '')) = LOWER(?) OR COALESCE(friend_mobile, '') = ?);
        """, (req.user_id, contact, contact))
        if cursor.fetchone():
            is_fraud = 1
            fraud_reason = "Duplicate referral contact"

    ref_id = f"ref_{uuid.uuid4().hex[:8]}"
    friend_email = contact if "@" in contact else None
    friend_mobile = contact if "@" not in contact and contact else None

    cursor.execute("""
    INSERT INTO referrals (id, user_id, referral_code, friend_name, friend_email, friend_mobile, status, payment_verified, fraud_flag, fraud_reason, reward_inr)
    VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?, 200);
    """, (
        ref_id,
        req.user_id,
        code,
        req.friend_name.strip(),
        friend_email,
        friend_mobile,
        "Flagged Duplicate" if is_fraud else "Pending Payment",
        is_fraud,
        fraud_reason,
    ))

    conn.commit()
    conn.close()

    if is_fraud:
        raise HTTPException(status_code=400, detail=f"Referral flagged: {fraud_reason}")

    return {
        "status": "success",
        "referral_id": ref_id,
        "message": f"Invitation sent to {req.friend_name}! Counts toward your 5/5 Free Renewal once their membership payment is verified."
    }


@router.post("/apply")
def apply_referral_code(req: ApplyReferralRequest):
    conn = get_connection()
    cursor = conn.cursor()

    code = req.referral_code.strip().upper()
    cursor.execute("SELECT user_id FROM rewards WHERE UPPER(referral_code) = ?;", (code,))
    owner_row = cursor.fetchone()
    if not owner_row:
        conn.close()
        raise HTTPException(status_code=404, detail="Invalid referral code.")

    referrer_id = owner_row[0]

    # Anti-self-referral check
    is_fraud = 0
    fraud_reason = None
    if referrer_id == req.referred_user_id:
        is_fraud = 1
        fraud_reason = "Self-referral not permitted"

    if not is_fraud:
        cursor.execute("SELECT email, mobile FROM users WHERE id = ?;", (referrer_id,))
        ref_u = cursor.fetchone()
        if ref_u:
            if req.friend_email and ref_u[0] and req.friend_email.strip().lower() == ref_u[0].lower():
                is_fraud = 1
                fraud_reason = "Self-referral (matching email)"
            if req.friend_mobile and ref_u[1] and req.friend_mobile.strip() == ref_u[1].strip():
                is_fraud = 1
                fraud_reason = "Self-referral (matching mobile)"

    # Duplicate referred_user_id check
    if not is_fraud:
        cursor.execute("SELECT id FROM referrals WHERE referred_user_id = ?;", (req.referred_user_id,))
        if cursor.fetchone():
            is_fraud = 1
            fraud_reason = "Duplicate referral claim for this customer"

    ref_id = f"ref_{uuid.uuid4().hex[:8]}"
    cursor.execute("""
    INSERT INTO referrals (
        id, user_id, referral_code, referred_user_id, friend_name, friend_email, friend_mobile,
        status, payment_verified, fraud_flag, fraud_reason, reward_inr
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, 200);
    """, (
        ref_id, referrer_id, code, req.referred_user_id, req.friend_name.strip(),
        req.friend_email, req.friend_mobile,
        "Flagged Duplicate" if is_fraud else "Pending Payment",
        is_fraud, fraud_reason
    ))

    conn.commit()
    conn.close()

    if is_fraud:
        raise HTTPException(status_code=400, detail=f"Referral rejected: {fraud_reason}")

    return {
        "status": "success",
        "referral_id": ref_id,
        "referrer_id": referrer_id,
        "referral_status": "Pending Payment"
    }


@router.post("/{user_id}/achievements/{ach_id}/redeem")
def redeem_achievement_gift(user_id: str, ach_id: str):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT status FROM customer_achievements WHERE user_id = ? AND achievement_id = ?;", (user_id, ach_id))
    row = cursor.fetchone()
    if not row:
        conn.close()
        raise HTTPException(status_code=400, detail="Achievement not yet earned.")
    if row[0] == "redeemed":
        conn.close()
        return {"status": "success", "message": "Gift already redeemed."}

    cursor.execute("""
    UPDATE customer_achievements
    SET status = 'redeemed', redeemed_at = CURRENT_TIMESTAMP
    WHERE user_id = ? AND achievement_id = ?;
    """, (user_id, ach_id))

    try:
        cursor.execute("""
        INSERT INTO customer_activity_logs (user_id, activity_type, description, new_value)
        VALUES (?, 'GIFT_REDEEMED', ?, 'redeemed');
        """, (user_id, f"Redeemed achievement gift {ach_id}"))
    except Exception:
        pass

    conn.commit()
    conn.close()
    return {"status": "success", "achievement_id": ach_id, "gift_status": "redeemed"}
