from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional
from datetime import date
from backend.database import get_connection

router = APIRouter(prefix="/api/checklist", tags=["Checklist"])

class ChecklistUpdateRequest(BaseModel):
    user_id: str
    meals_completed: Optional[int] = None
    shake_completed: Optional[int] = None
    water_current_l: Optional[float] = None
    exercise_current_min: Optional[int] = None
    steps_current: Optional[int] = None
    snacks_completed: Optional[int] = None
    daily_weight_kg: Optional[float] = None

class LogActivityRequest(BaseModel):
    user_id: str
    activity_type: str # 'water', 'exercise', 'steps', 'meal', 'shake', 'snack'
    amount: float

@router.get("/today/{user_id}")
def get_today_checklist(user_id: str):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
    SELECT * FROM daily_checklists WHERE user_id = ? ORDER BY date DESC LIMIT 1;
    """, (user_id,))
    row = cursor.fetchone()
    conn.close()

    if not row:
        return {
            "day_number": 5,
            "total_days": 25,
            "score": 80,
            "completed_items": 4,
            "total_items": 5,
            "meals": {"completed": 3, "target": 3, "done": True},
            "shake": {"completed": 1, "target": 1, "done": True},
            "water": {"current": 2.5, "target": 2.5, "unit": "L", "done": True},
            "exercise": {"current": 30, "target": 30, "unit": "min", "done": True},
            "steps": {"current": 6240, "target": 10000, "unit": "steps", "done": False},
            "snacks": {"completed": 1, "target": 1, "done": True},
            "weight": {"current": 82.5, "unit": "kg"}
        }

    d = dict(row)
    # Calculate score & completed items
    items_done = 0
    total = 5
    if d["meals_completed"] >= d["meals_target"]: items_done += 1
    if d["shake_completed"] >= d["shake_target"]: items_done += 1
    if d["water_current_l"] >= d["water_target_l"]: items_done += 1
    if d["exercise_current_min"] >= d["exercise_target_min"]: items_done += 1
    if d["snacks_completed"] >= d["snacks_target"]: items_done += 1

    score = round((items_done / total) * 100)

    return {
        "day_number": d["day_number"],
        "total_days": 25,
        "score": score,
        "completed_items": items_done,
        "total_items": total,
        "meals": {"completed": d["meals_completed"], "target": d["meals_target"], "done": d["meals_completed"] >= d["meals_target"]},
        "shake": {"completed": d["shake_completed"], "target": d["shake_target"], "done": d["shake_completed"] >= d["shake_target"]},
        "water": {"current": d["water_current_l"], "target": d["water_target_l"], "unit": "L", "done": d["water_current_l"] >= d["water_target_l"]},
        "exercise": {"current": d["exercise_current_min"], "target": d["exercise_target_min"], "unit": "min", "done": d["exercise_current_min"] >= d["exercise_target_min"]},
        "steps": {"current": d["steps_current"], "target": d["steps_target"], "unit": "steps", "done": d["steps_current"] >= d["steps_target"]},
        "snacks": {"completed": d["snacks_completed"], "target": d["snacks_target"], "done": d["snacks_completed"] >= d["snacks_target"]},
        "weight": {"current": d["daily_weight_kg"], "unit": "kg"}
    }

@router.post("/update")
def update_checklist(req: ChecklistUpdateRequest):
    conn = get_connection()
    cursor = conn.cursor()
    fields = []
    values = []
    if req.meals_completed is not None:
        fields.append("meals_completed = ?")
        values.append(req.meals_completed)
    if req.shake_completed is not None:
        fields.append("shake_completed = ?")
        values.append(req.shake_completed)
    if req.water_current_l is not None:
        fields.append("water_current_l = ?")
        values.append(req.water_current_l)
    if req.exercise_current_min is not None:
        fields.append("exercise_current_min = ?")
        values.append(req.exercise_current_min)
    if req.steps_current is not None:
        fields.append("steps_current = ?")
        values.append(req.steps_current)
    if req.snacks_completed is not None:
        fields.append("snacks_completed = ?")
        values.append(req.snacks_completed)
    if req.daily_weight_kg is not None:
        fields.append("daily_weight_kg = ?")
        values.append(req.daily_weight_kg)

    if fields:
        values.append(req.user_id)
        query = f"UPDATE daily_checklists SET {', '.join(fields)} WHERE user_id = ?;"
        cursor.execute(query, values)
        conn.commit()

    conn.close()
    return {"status": "success", "message": "Checklist updated"}

@router.post("/log-activity")
def log_activity(req: LogActivityRequest):
    conn = get_connection()
    cursor = conn.cursor()
    if req.activity_type == 'water':
        cursor.execute("UPDATE daily_checklists SET water_current_l = MIN(4.0, water_current_l + ?) WHERE user_id = ?;", (req.amount, req.user_id))
    elif req.activity_type == 'exercise':
        cursor.execute("UPDATE daily_checklists SET exercise_current_min = exercise_current_min + ? WHERE user_id = ?;", (int(req.amount), req.user_id))
    elif req.activity_type == 'steps':
        cursor.execute("UPDATE daily_checklists SET steps_current = steps_current + ? WHERE user_id = ?;", (int(req.amount), req.user_id))
    elif req.activity_type == 'meals':
        cursor.execute("UPDATE daily_checklists SET meals_completed = MIN(3, meals_completed + 1) WHERE user_id = ?;", (req.user_id,))
    elif req.activity_type == 'shake':
        cursor.execute("UPDATE daily_checklists SET shake_completed = 1 WHERE user_id = ?;", (req.user_id,))
    elif req.activity_type == 'snacks':
        cursor.execute("UPDATE daily_checklists SET snacks_completed = 1 WHERE user_id = ?;", (req.user_id,))

    conn.commit()
    conn.close()
    return {"status": "success", "activity_type": req.activity_type, "amount": req.amount}

