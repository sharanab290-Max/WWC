from fastapi import APIRouter
from backend.database import get_connection

router = APIRouter(prefix="/api/analytics", tags=["Analytics"])

@router.get("/overview/{user_id}")
def get_analytics_overview(user_id: str):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
    SELECT * FROM user_profiles WHERE user_id = ?;
    """, (user_id,))
    row = cursor.fetchone()
    conn.close()

    p = dict(row) if row else {
        "start_weight_kg": 87.0,
        "current_weight_kg": 82.5,
        "goal_weight_kg": 78.0,
        "daily_score": 80,
        "streak_days": 5
    }

    start_w = p.get("start_weight_kg", 87.0)
    curr_w = p.get("current_weight_kg", 82.5)
    goal_w = p.get("goal_weight_kg", 78.0)
    loss = round(curr_w - start_w, 1) # -4.5
    pct_loss = round((abs(loss) / start_w) * 100, 1)
    total_to_lose = start_w - goal_w
    progress_pct = round((abs(loss) / total_to_lose) * 100) if total_to_lose > 0 else 50

    return {
        "starting_weight_kg": start_w,
        "current_weight_kg": curr_w,
        "goal_weight_kg": goal_w,
        "weight_change_kg": loss,
        "weight_change_pct": pct_loss,
        "goal_progress_pct": progress_pct,
        "bmi": round(curr_w / ((1.78) ** 2), 1),
        "weight_trend_25day": [
            {"day": "Day 1", "weight": 87.0},
            {"day": "Day 7", "weight": 85.2},
            {"day": "Day 15", "weight": 83.8},
            {"day": "Day 25", "weight": 82.5}
        ],
        "habits_last_7_days": {
            "meals": {"pct": 93, "label": "Meals"},
            "water": {"pct": 87, "label": "Water (2.5 L)"},
            "exercise": {"pct": 80, "label": "Exercise (30 min)"},
            "steps": {"pct": 88, "label": "Steps (6,240 / 10k)"}
        },
        "daily_tracking": {
            "water": {"current": 2.5, "target": 2.5, "unit": "L", "pct": 100},
            "steps": {"current": 6240, "target": 10000, "unit": "steps", "pct": 62},
            "calories": {"current": 1450, "target": 2000, "unit": "kcal", "pct": 73},
            "sleep": {"current": 6.5, "target": 8.0, "unit": "hrs", "pct": 81}
        },
        "weekly_weight_chart": [
            {"day": "Day 1", "weight": 87.0},
            {"day": "Day 5", "weight": 86.0},
            {"day": "Day 10", "weight": 84.2},
            {"day": "Day 15", "weight": 83.5},
            {"day": "Day 20", "weight": 82.8},
            {"day": "Day 25", "weight": 82.5}
        ]
    }

