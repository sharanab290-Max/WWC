import uuid
from datetime import datetime
from typing import Optional, List
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from backend.database import get_connection

router = APIRouter(prefix="/api/meetings", tags=["Online Meetings"])

class ScheduleMeetingRequest(BaseModel):
    user_id: str
    coach_id: str
    meeting_date: str
    meeting_time: str
    meeting_purpose: Optional[str] = "1-on-1 Wellness Consultation"
    notes: Optional[str] = ""
    duration: Optional[str] = "45 mins"
    reminder_minutes: Optional[int] = 15

class RescheduleMeetingRequest(BaseModel):
    meeting_date: str
    meeting_time: str
    reason: Optional[str] = "Schedule adjustment"

class CancelMeetingRequest(BaseModel):
    reason: Optional[str] = "Member request"

class ToggleReminderRequest(BaseModel):
    reminder_enabled: bool
    reminder_minutes: Optional[int] = 15

def init_meetings_table():
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS online_meetings (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        coach_id TEXT NOT NULL,
        coach_name TEXT NOT NULL,
        coach_title TEXT NOT NULL,
        coach_avatar TEXT NOT NULL,
        meeting_date TEXT NOT NULL,
        meeting_time TEXT NOT NULL,
        duration TEXT DEFAULT '45 mins',
        meeting_purpose TEXT NOT NULL,
        meeting_url TEXT NOT NULL,
        status TEXT DEFAULT 'Scheduled',
        notes TEXT DEFAULT '',
        coach_notes TEXT DEFAULT '',
        reminder_enabled INTEGER DEFAULT 1,
        reminder_minutes INTEGER DEFAULT 15,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP
    );
    """)
    conn.commit()

    # Check if we should seed default meetings for key users
    cursor.execute("SELECT COUNT(*) FROM online_meetings;")
    count = cursor.fetchone()[0]
    if count == 0:
        seed_users = ["war@gmail.com", "user_member", "member", "rtyf", "admin"]
        for uid in seed_users:
            cursor.execute("""
            INSERT OR IGNORE INTO online_meetings (
                id, user_id, coach_id, coach_name, coach_title, coach_avatar,
                meeting_date, meeting_time, duration, meeting_purpose, meeting_url,
                status, notes, coach_notes, reminder_enabled, reminder_minutes, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 15, ?);
            """, (
                f"meet_up_{uid.replace('@', '_').replace('.', '_')}",
                uid,
                "coach_priya",
                "Priya Sharma",
                "Senior Wellness Coach",
                "/assets/priya_coach.png",
                "Today, Nov 16, 2026",
                "05:00 PM - 05:45 PM",
                "45 mins",
                "Weekly Nutrition & Progress Calibration",
                "https://meet.wellbeing.app/coach-priya-wellness",
                "Scheduled",
                "Review 7-day meal photos and adjust dinner carb portions.",
                "",
                "2026-11-16 10:00:00"
            ))

            cursor.execute("""
            INSERT OR IGNORE INTO online_meetings (
                id, user_id, coach_id, coach_name, coach_title, coach_avatar,
                meeting_date, meeting_time, duration, meeting_purpose, meeting_url,
                status, notes, coach_notes, reminder_enabled, reminder_minutes, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 15, ?);
            """, (
                f"meet_hist1_{uid.replace('@', '_').replace('.', '_')}",
                uid,
                "coach_priya",
                "Priya Sharma",
                "Senior Wellness Coach",
                "/assets/priya_coach.png",
                "Nov 10, 2026",
                "11:00 AM - 11:45 AM",
                "45 mins",
                "Mid-Programme Body Composition & Metric Check",
                "https://meet.wellbeing.app/coach-priya-wellness",
                "Completed",
                "Discuss workout recovery and afternoon fatigue.",
                "Member down 2.1 kg! Great consistency with morning shake and 2.5L water intake. Recommended adding 15 min brisk walking after lunch.",
                "2026-11-10 11:00:00"
            ))

            cursor.execute("""
            INSERT OR IGNORE INTO online_meetings (
                id, user_id, coach_id, coach_name, coach_title, coach_avatar,
                meeting_date, meeting_time, duration, meeting_purpose, meeting_url,
                status, notes, coach_notes, reminder_enabled, reminder_minutes, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 15, ?);
            """, (
                f"meet_hist2_{uid.replace('@', '_').replace('.', '_')}",
                uid,
                "coach_priya",
                "Priya Sharma",
                "Senior Wellness Coach",
                "/assets/priya_coach.png",
                "Nov 03, 2026",
                "10:30 AM - 11:15 AM",
                "45 mins",
                "Initial Assessment & Custom Habit Plan",
                "https://meet.wellbeing.app/coach-priya-wellness",
                "Completed",
                "Onboarding goal calibration and dietary constraints.",
                "Established baseline metrics (weight 75kg, goal 70kg). Set up 25-day daily habit milestones and personalized protein targets.",
                "2026-11-03 10:30:00"
            ))

    conn.commit()
    conn.close()

# Initialize table & seeds
init_meetings_table()

@router.get("/user/{user_id}")
def get_user_meetings(user_id: str):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
    SELECT * FROM online_meetings
    WHERE user_id = ?
    ORDER BY CASE WHEN status = 'Scheduled' THEN 0 ELSE 1 END, created_at DESC;
    """, (user_id,))
    rows = cursor.fetchall()
    conn.close()

    items = [dict(r) for r in rows]

    # If no items for this user yet, seed default ones on demand
    if len(items) == 0:
        init_meetings_table()
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM online_meetings WHERE user_id = ?;", (user_id,))
        items = [dict(r) for r in cursor.fetchall()]
        conn.close()

    upcoming = [m for m in items if m.get("status") in ["Scheduled", "Rescheduled"]]
    history = [m for m in items if m.get("status") in ["Completed", "Cancelled"]]

    return {
        "status": "success",
        "user_id": user_id,
        "upcoming_count": len(upcoming),
        "history_count": len(history),
        "upcoming": upcoming,
        "history": history,
        "all": items
    }

@router.post("/schedule")
def schedule_meeting(req: ScheduleMeetingRequest):
    conn = get_connection()
    cursor = conn.cursor()

    # Look up coach details
    cursor.execute("SELECT name, title, photo_url FROM coach_profiles WHERE id = ?;", (req.coach_id,))
    coach_row = cursor.fetchone()
    coach_name = coach_row["name"] if coach_row else "Priya Sharma"
    coach_title = coach_row["title"] if coach_row else "Senior Wellness Coach"
    coach_avatar = coach_row["photo_url"] if coach_row else "/assets/priya_coach.png"

    meeting_id = f"meet_{uuid.uuid4().hex[:8]}"
    room_slug = f"room-{uuid.uuid4().hex[:6]}"
    meeting_url = f"https://meet.wellbeing.app/{room_slug}"
    now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    cursor.execute("""
    INSERT INTO online_meetings (
        id, user_id, coach_id, coach_name, coach_title, coach_avatar,
        meeting_date, meeting_time, duration, meeting_purpose, meeting_url,
        status, notes, coach_notes, reminder_enabled, reminder_minutes, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Scheduled', ?, '', 1, ?, ?);
    """, (
        meeting_id, req.user_id, req.coach_id, coach_name, coach_title, coach_avatar,
        req.meeting_date, req.meeting_time, req.duration, req.meeting_purpose,
        meeting_url, req.notes or "", req.reminder_minutes, now_str
    ))

    # Also record in coaching_sessions for backward compatibility
    try:
        cursor.execute("""
        INSERT INTO coaching_sessions (id, user_id, coach_id, session_date, session_time, status, notes)
        VALUES (?, ?, ?, ?, ?, 'Booked', ?);
        """, (f"sess_{meeting_id}", req.user_id, req.coach_id, req.meeting_date, req.meeting_time, req.notes or ""))
    except Exception as e:
        print("Coaching session sync note:", e)

    conn.commit()
    conn.close()

    return {
        "status": "success",
        "message": f"Online meeting scheduled with {coach_name}!",
        "meeting": {
            "id": meeting_id,
            "coach_name": coach_name,
            "coach_title": coach_title,
            "coach_avatar": coach_avatar,
            "meeting_date": req.meeting_date,
            "meeting_time": req.meeting_time,
            "duration": req.duration,
            "meeting_purpose": req.meeting_purpose,
            "meeting_url": meeting_url,
            "status": "Scheduled",
            "reminder_enabled": 1,
            "reminder_minutes": req.reminder_minutes
        }
    }

@router.post("/{meeting_id}/reschedule")
def reschedule_meeting(meeting_id: str, req: RescheduleMeetingRequest):
    conn = get_connection()
    cursor = conn.cursor()

    now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    cursor.execute("""
    UPDATE online_meetings
    SET meeting_date = ?, meeting_time = ?, status = 'Scheduled', updated_at = ?
    WHERE id = ?;
    """, (req.meeting_date, req.meeting_time, now_str, meeting_id))

    cursor.execute("SELECT * FROM online_meetings WHERE id = ?;", (meeting_id,))
    row = cursor.fetchone()
    conn.commit()
    conn.close()

    if not row:
        raise HTTPException(status_code=404, detail="Meeting not found")

    return {
        "status": "success",
        "message": f"Online meeting rescheduled to {req.meeting_date} at {req.meeting_time}.",
        "meeting": dict(row)
    }

@router.post("/{meeting_id}/cancel")
def cancel_meeting(meeting_id: str, req: CancelMeetingRequest):
    conn = get_connection()
    cursor = conn.cursor()

    now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    cursor.execute("""
    UPDATE online_meetings
    SET status = 'Cancelled', notes = notes || ' [Cancelled: ' || ? || ']', updated_at = ?
    WHERE id = ?;
    """, (req.reason, now_str, meeting_id))

    cursor.execute("SELECT * FROM online_meetings WHERE id = ?;", (meeting_id,))
    row = cursor.fetchone()
    conn.commit()
    conn.close()

    if not row:
        raise HTTPException(status_code=404, detail="Meeting not found")

    return {
        "status": "success",
        "message": "Meeting successfully cancelled.",
        "meeting": dict(row)
    }

@router.post("/{meeting_id}/reminder")
def toggle_reminder(meeting_id: str, req: ToggleReminderRequest):
    conn = get_connection()
    cursor = conn.cursor()

    rem_int = 1 if req.reminder_enabled else 0
    cursor.execute("""
    UPDATE online_meetings
    SET reminder_enabled = ?, reminder_minutes = ?
    WHERE id = ?;
    """, (rem_int, req.reminder_minutes, meeting_id))

    cursor.execute("SELECT * FROM online_meetings WHERE id = ?;", (meeting_id,))
    row = cursor.fetchone()
    conn.commit()
    conn.close()

    if not row:
        raise HTTPException(status_code=404, detail="Meeting not found")

    rem_msg = f"Reminder set for {req.reminder_minutes} minutes before meeting" if req.reminder_enabled else "Reminders turned off"
    return {
        "status": "success",
        "message": rem_msg,
        "meeting": dict(row)
    }
