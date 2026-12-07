from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from backend.database import get_connection

router = APIRouter(prefix="/api/programme", tags=["Programme"])

class DayCompleteToggle(BaseModel):
    user_id: str
    day_number: int
    is_completed: bool

class ProgrammeScheduleRequest(BaseModel):
    user_id: Optional[str] = "user_member"
    start_date: str
    delivery_date: str
    kit_received: Optional[bool] = True

@router.post("/schedule")
def update_programme_schedule(req: ProgrammeScheduleRequest):
    return {
        "status": "success",
        "user_id": req.user_id,
        "start_date": req.start_date,
        "delivery_date": req.delivery_date,
        "kit_received": req.kit_received,
        "cycle_days": 25,
        "message": "25-Day Programme cycle schedule configured successfully"
    }

@router.get("")
def get_programme():
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM programme_days ORDER BY day_number ASC;")
    rows = cursor.fetchall()
    conn.close()

    days = [dict(r) for r in rows]
    completed_count = sum(1 for d in days if d["is_completed"])

    # Group into weeks
    weeks = [
        {
            "week_number": 1,
            "title": "Week 1 (Days 1 – 7)",
            "subtitle": "Kickstart the routine, follow meal plan & build healthy habits.",
            "icon": "Calendar",
            "days": [d for d in days if d["week_number"] == 1]
        },
        {
            "week_number": 2,
            "title": "Week 2 (Days 8 – 14)",
            "subtitle": "Stay consistent, improve activity & see early changes.",
            "icon": "Leaf",
            "days": [d for d in days if d["week_number"] == 2]
        },
        {
            "week_number": 3,
            "title": "Week 3 (Days 15 – 21)",
            "subtitle": "Boost metabolism, enhance energy & stay on track.",
            "icon": "TrendingUp",
            "days": [d for d in days if d["week_number"] == 3]
        },
        {
            "week_number": 4,
            "title": "Week 4 (Days 22 – 25)",
            "subtitle": "Consolidate progress, assess results & plan your next steps.",
            "icon": "Trophy",
            "days": [d for d in days if d["week_number"] == 4]
        }
    ]

    return {
        "title": "Your 25-Day Programme",
        "description": "A structured, guided plan for visible and sustainable results.",
        "current_day": 5,
        "total_days": 25,
        "completed_count": completed_count,
        "progress_percentage": round((completed_count / 25.0) * 100),
        "weeks": weeks
    }

@router.get("/day/{day_num}")
def get_day_details(day_num: int):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM programme_days WHERE day_number = ?;", (day_num,))
    row = cursor.fetchone()
    conn.close()
    if not row:
        raise HTTPException(status_code=404, detail="Programme day not found")
    return dict(row)

@router.post("/day/toggle")
def toggle_day_status(req: DayCompleteToggle):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
    UPDATE programme_days
    SET is_completed = ?
    WHERE day_number = ?;
    """, (1 if req.is_completed else 0, req.day_number))
    conn.commit()
    conn.close()
    return {"status": "success", "day_number": req.day_number, "is_completed": req.is_completed}

