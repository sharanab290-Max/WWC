from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional
import uuid
from backend.database import get_connection

router = APIRouter(prefix="/api/family", tags=["Family"])

class AddFamilyMemberRequest(BaseModel):
    user_id: str
    name: str
    relation: str

class BookFamilySessionRequest(BaseModel):
    user_id: str
    session_date: str
    session_time: str
    attendees_count: Optional[int] = 4
    notes: Optional[str] = "Family nutrition & holistic lifestyle orientation"

@router.get("/members/{user_id}")
def get_family_members(user_id: str):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
    SELECT * FROM family_members WHERE user_id = ?;
    """, (user_id,))
    rows = cursor.fetchall()
    conn.close()
    return [dict(r) for r in rows]

@router.post("/members/add")
def add_family_member(req: AddFamilyMemberRequest):
    conn = get_connection()
    cursor = conn.cursor()
    fmid = f"fam_{uuid.uuid4().hex[:8]}"

    cursor.execute("""
    INSERT INTO family_members (id, user_id, name, relation, status)
    VALUES (?, ?, ?, ?, 'Active');
    """, (fmid, req.user_id, req.name, req.relation))

    conn.commit()
    conn.close()

    return {
        "status": "success",
        "member_id": fmid,
        "message": f"{req.name} added to family wellness circle!"
    }

@router.post("/book-session")
def book_family_session(req: BookFamilySessionRequest):
    conn = get_connection()
    cursor = conn.cursor()
    sess_id = f"famsess_{uuid.uuid4().hex[:8]}"

    cursor.execute("""
    INSERT INTO family_sessions (id, user_id, session_date, session_time, status, attendees_count, notes)
    VALUES (?, ?, ?, ?, 'Confirmed', ?, ?);
    """, (sess_id, req.user_id, req.session_date, req.session_time, req.attendees_count, req.notes))

    conn.commit()
    conn.close()

    return {
        "status": "success",
        "session_id": sess_id,
        "message": "Family Wellness Session booked successfully!",
        "date": req.session_date,
        "time": req.session_time
    }

