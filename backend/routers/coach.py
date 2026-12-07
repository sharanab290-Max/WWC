from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List
import json
import uuid
from backend.database import get_connection

router = APIRouter(prefix="/api/coaches", tags=["Coaches"])

class BookSessionRequest(BaseModel):
    user_id: str
    coach_id: str
    session_date: str
    session_time: str
    session_type: Optional[str] = "1-on-1 Wellness Consultation"
    notes: Optional[str] = None

@router.get("")
def list_coaches():
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM coach_profiles ORDER BY is_featured DESC, rating DESC;")
    rows = cursor.fetchall()
    conn.close()

    result = []
    for r in rows:
        c = dict(r)
        if c.get("specialties"):
            try:
                c["specialties"] = json.loads(c["specialties"])
            except:
                pass
        result.append(c)
    return result

@router.get("/my/{user_id}")
def get_my_coach(user_id: str):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM coach_profiles WHERE is_my_coach = 1 LIMIT 1;")
    row = cursor.fetchone()
    conn.close()
    if not row:
        return None
    c = dict(row)
    if c.get("specialties"):
        try:
            c["specialties"] = json.loads(c["specialties"])
        except:
            pass
    return c

@router.post("/book")
def book_session(req: BookSessionRequest):
    conn = get_connection()
    cursor = conn.cursor()

    session_id = f"sess_{uuid.uuid4().hex[:8]}"
    cursor.execute("""
    INSERT INTO coaching_sessions (id, user_id, coach_id, session_date, session_time, status, notes)
    VALUES (?, ?, ?, ?, ?, 'Scheduled', ?);
    """, (session_id, req.user_id, req.coach_id, req.session_date, req.session_time, req.notes or req.session_type))
    conn.commit()
    conn.close()

    return {
        "status": "success",
        "session_id": session_id,
        "message": "Coaching session booked successfully!",
        "date": req.session_date,
        "time": req.session_time
    }

@router.get("/sessions/{user_id}")
def get_user_sessions(user_id: str):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
    SELECT s.*, c.name as coach_name, c.title as coach_title, c.avatar_url as coach_avatar
    FROM coaching_sessions s
    JOIN coach_profiles c ON s.coach_id = c.id
    WHERE s.user_id = ?
    ORDER BY s.session_date DESC;
    """, (user_id,))
    rows = cursor.fetchall()
    conn.close()
    return [dict(r) for r in rows]
