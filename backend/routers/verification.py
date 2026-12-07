import os
import uuid
import base64
from datetime import datetime
from typing import Optional, List
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from backend.database import get_connection

router = APIRouter(prefix="/api/verification", tags=["Verification"])

UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "..", "..", "frontend", "assets", "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

class UploadEvidenceRequest(BaseModel):
    user_id: str
    category: str  # 'meals', 'shake', 'water', 'exercise', 'steps', 'snacks'
    title: Optional[str] = None
    photo_data: str  # base64 data URL or asset URL
    source: Optional[str] = "camera"  # 'camera' or 'gallery'
    notes: Optional[str] = ""
    metric_value: Optional[str] = ""

class ReviewEvidenceRequest(BaseModel):
    verification_id: str
    status: str  # 'approved' or 'rejected'
    coach_feedback: Optional[str] = ""
    coach_name: Optional[str] = "Priya Sharma"

def init_verification_table():
    conn = get_connection()
    cursor = conn.cursor()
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
        reviewed_at TIMESTAMP
    );
    """)
    conn.commit()
    conn.close()

# Ensure table exists
init_verification_table()

@router.get("/user/{user_id}")
def get_user_verifications(user_id: str):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
    SELECT * FROM activity_verifications 
    WHERE user_id = ? 
    ORDER BY created_at DESC;
    """, (user_id,))
    rows = cursor.fetchall()
    conn.close()

    items = [dict(r) for r in rows]
    approved = sum(1 for i in items if i.get("status") == "approved")
    pending = sum(1 for i in items if i.get("status") == "pending")
    rejected = sum(1 for i in items if i.get("status") == "rejected")

    by_category = {}
    for i in items:
        cat = i["category"]
        if cat not in by_category:
            by_category[cat] = []
        by_category[cat].append(i)

    return {
        "status": "success",
        "total": len(items),
        "approved_count": approved,
        "pending_count": pending,
        "rejected_count": rejected,
        "items": items,
        "by_category": by_category
    }

@router.get("/coach/pending")
def get_pending_verifications():
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
    SELECT v.*, u.name as user_name, u.email as user_email
    FROM activity_verifications v
    JOIN users u ON v.user_id = u.id
    WHERE v.status = 'pending'
    ORDER BY v.created_at ASC;
    """)
    rows = cursor.fetchall()
    conn.close()
    return {
        "status": "success",
        "pending_count": len(rows),
        "items": [dict(r) for r in rows]
    }

@router.post("/upload")
def upload_evidence(req: UploadEvidenceRequest):
    conn = get_connection()
    cursor = conn.cursor()

    verif_id = f"verif_{uuid.uuid4().hex[:8]}"
    now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    # Save photo file if base64 data URL
    photo_url = req.photo_data
    if req.photo_data.startswith("data:image"):
        try:
            header, encoded = req.photo_data.split(",", 1)
            ext = "png"
            if "jpeg" in header or "jpg" in header:
                ext = "jpg"
            elif "webp" in header:
                ext = "webp"
            
            filename = f"proof_{req.category}_{verif_id}.{ext}"
            filepath = os.path.join(UPLOAD_DIR, filename)
            with open(filepath, "wb") as f:
                f.write(base64.b64decode(encoded))
            photo_url = f"/assets/uploads/{filename}"
        except Exception as e:
            print("Error saving base64 photo:", e)
            photo_url = req.photo_data

    default_titles = {
        "meals": "Healthy Meal Photo",
        "shake": "Nutritional Wellness Shake",
        "water": "Water Intake Evidence",
        "exercise": "Workout / Exercise Proof",
        "steps": "Step Counter Screenshot",
        "snacks": "Healthy Snack Verification"
    }
    title = req.title or default_titles.get(req.category, "Activity Verification")

    cursor.execute("""
    INSERT INTO activity_verifications (
        id, user_id, category, title, photo_url, source, notes, metric_value, status, coach_feedback, coach_name, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending', '', 'Priya Sharma', ?);
    """, (verif_id, req.user_id, req.category, title, photo_url, req.source, req.notes, req.metric_value, now_str))

    # Also automatically sync with daily checklist
    try:
        if req.category == "meals":
            cursor.execute("UPDATE daily_checklists SET meals_completed = MIN(3, meals_completed + 1) WHERE user_id = ?;", (req.user_id,))
        elif req.category == "shake":
            cursor.execute("UPDATE daily_checklists SET shake_completed = 1 WHERE user_id = ?;", (req.user_id,))
        elif req.category == "water":
            cursor.execute("UPDATE daily_checklists SET water_current_l = MIN(2.5, water_current_l + 0.5) WHERE user_id = ?;", (req.user_id,))
        elif req.category == "exercise":
            cursor.execute("UPDATE daily_checklists SET exercise_current_min = 30 WHERE user_id = ?;", (req.user_id,))
        elif req.category == "steps":
            cursor.execute("UPDATE daily_checklists SET steps_current = 10000 WHERE user_id = ?;", (req.user_id,))
        elif req.category == "snacks":
            cursor.execute("UPDATE daily_checklists SET snacks_completed = 1 WHERE user_id = ?;", (req.user_id,))
    except Exception as e:
        print("Checklist auto-sync note:", e)

    conn.commit()
    conn.close()

    return {
        "status": "success",
        "message": "Photo verification submitted successfully for Coach Priya's review.",
        "verification": {
            "id": verif_id,
            "user_id": req.user_id,
            "category": req.category,
            "title": title,
            "photo_url": photo_url,
            "source": req.source,
            "notes": req.notes,
            "metric_value": req.metric_value,
            "status": "pending",
            "coach_feedback": "",
            "coach_name": "Priya Sharma",
            "created_at": now_str
        }
    }

@router.post("/review")
def review_evidence(req: ReviewEvidenceRequest):
    conn = get_connection()
    cursor = conn.cursor()

    now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    feedback = req.coach_feedback
    if not feedback:
        if req.status == "approved":
            feedback = "Verified by Coach Priya! Great commitment and proper portion balance."
        else:
            feedback = "Please re-take with the full portion or clear device screen visible."

    cursor.execute("""
    UPDATE activity_verifications 
    SET status = ?, coach_feedback = ?, coach_name = ?, reviewed_at = ?
    WHERE id = ?;
    """, (req.status, feedback, req.coach_name, now_str, req.verification_id))

    # Fetch updated record
    cursor.execute("SELECT * FROM activity_verifications WHERE id = ?;", (req.verification_id,))
    row = cursor.fetchone()
    conn.commit()
    conn.close()

    if not row:
        raise HTTPException(status_code=404, detail="Verification record not found")

    return {
        "status": "success",
        "message": f"Verification marked as {req.status} by {req.coach_name}.",
        "verification": dict(row)
    }

@router.delete("/{verification_id}")
def delete_evidence(verification_id: str):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM activity_verifications WHERE id = ?;", (verification_id,))
    conn.commit()
    conn.close()
    return {"status": "success", "message": "Verification deleted"}
