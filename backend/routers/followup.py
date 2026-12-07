from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional
import uuid
from backend.database import get_connection

router = APIRouter(prefix="/api/followups", tags=["FollowUps"])

class FollowUpScheduleRequest(BaseModel):
    user_id: str
    title: str
    day_milestone: int
    session_date: str
    session_time: str
    description: Optional[str] = "Personalized progress review and adjustment"

@router.get("/{user_id}")
def get_followups(user_id: str):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
    SELECT * FROM follow_ups WHERE user_id = ? ORDER BY day_milestone ASC;
    """, (user_id,))
    rows = cursor.fetchall()
    conn.close()
    return [dict(r) for r in rows]

@router.post("/schedule")
def schedule_followup(req: FollowUpScheduleRequest):
    conn = get_connection()
    cursor = conn.cursor()
    fid = f"fol_{uuid.uuid4().hex[:8]}"

    cursor.execute("""
    INSERT INTO follow_ups (id, user_id, title, day_milestone, session_date, session_time, status, description)
    VALUES (?, ?, ?, ?, ?, ?, 'Scheduled', ?);
    """, (fid, req.user_id, req.title, req.day_milestone, req.session_date, req.session_time, req.description))

    conn.commit()
    conn.close()

    return {
        "status": "success",
        "followup_id": fid,
        "message": "Follow-up session scheduled successfully!"
    }

