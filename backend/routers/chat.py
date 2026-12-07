import os
import json
import uuid
from datetime import datetime
from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional, List
from backend.database import get_connection

router = APIRouter(prefix="/api/chat", tags=["Chat"])

class ChatSendRequest(BaseModel):
    user_id: str
    message: str

def generate_ai_wellness_response(user_msg: str, user_profile: dict) -> dict:
    """Generate intelligent personalized wellness advice with OpenAI or expert rule fallback."""
    openai_key = os.getenv("OPENAI_API_KEY")
    if openai_key and len(openai_key.strip()) > 10:
        try:
            from openai import OpenAI
            client = OpenAI(api_key=openai_key)
            system_prompt = (
                "You are Priya Sharma, Senior Wellness Coach at Well-Being Wellness Center app. "
                "You provide compassionate, scientifically-grounded guidance for weight loss, balanced nutrition, "
                "mindful habits, and exercise. Keep answers warm, encouraging, concise (2-4 sentences), and actionable. "
                "Include a gentle medical disclaimer when asked about medical symptoms. "
                f"User context: {user_profile.get('name', 'User')}, Current Weight: {user_profile.get('current_weight_kg', 75.0)}kg, "
                f"Goal: {user_profile.get('goal_weight_kg', 68.0)}kg, Programme Day: 5 of 25."
            )
            completion = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_msg}
                ],
                max_tokens=250,
                temperature=0.7
            )
            text = completion.choices[0].message.content
            lower = user_msg.lower()
            card = None
            if any(k in lower for k in ["dinner", "meal", "food", "recipe", "eat"]):
                card = {
                    "title": "Recommended Dinner Options",
                    "subtitle": "High protein • Low calorie",
                    "action": "View Recipe"
                }
            elif any(k in lower for k in ["breakfast", "break fast", "protein", "morning"]):
                card = {
                    "title": "High-Protein Breakfast Options",
                    "subtitle": "Eggs & Greens • Protein Oats • Greek Bowl",
                    "action": "View Recipe"
                }
            elif any(k in lower for k in ["workout", "exercise", "movement", "core", "routine"]):
                card = {
                    "title": "Today's Core Routine",
                    "subtitle": "15 min low-impact core & flexibility",
                    "action": "Start Routine"
                }
            return {
                "text": text,
                "card": card
            }
        except Exception as e:
            print("OpenAI chat error, using expert coach fallback:", e)

    # Contextual Expert Coach Fallback
    lower = user_msg.lower()
    card = None
    u_name = user_profile.get('name') or 'there'

    # 1. Breakfast / High Protein / Morning Meal
    if any(k in lower for k in ["break fast", "breakfast", "protein", "morning meal", "egg", "oat"]):
        text = (
            f"Hi {u_name}! 👋 For a high-protein breakfast, I highly recommend a 3-egg-white spinach omelette with a slice of sourdough, "
            "or a bowl of overnight oats with Greek yogurt, chia seeds and soaked almonds (~25g pure protein). "
            "This stabilizes morning insulin and keeps cravings away till lunch! 🍳✨"
        )
        card = {
            "title": "High-Protein Breakfast Options",
            "subtitle": "Eggs & Greens • Protein Oats • Greek Bowl",
            "action": "View Recipe"
        }

    # 2. Dinner / Meals / Food / Recipes
    elif any(k in lower for k in ["dinner", "meal", "food", "eat", "eating", "supper", "night meal", "balanced"]):
        text = (
            f"Hi {u_name}! 👋 Yes, your dinner looks good. It's balanced and supports your wellness and weight loss goals. "
            "Aim for 25-30g lean protein with plenty of high-fiber greens, and keep heavy carbs light to promote deep overnight recovery. Keep it up! 💪"
        )
        card = {
            "title": "Recommended Dinner Options",
            "subtitle": "High protein • Low calorie",
            "action": "View Recipe"
        }

    # 3. Lunch / Midday Meal
    elif any(k in lower for k in ["lunch", "afternoon", "midday"]):
        text = (
            f"For lunch, use the 50-25-25 wellness rule: fill half your plate with colorful vegetables and salad, "
            "a quarter with lean protein (paneer, lentils, tofu or grilled chicken), and a quarter with complex carbs like quinoa or brown rice. 🥗"
        )
        card = {
            "title": "Balanced Lunch Bowl",
            "subtitle": "50% Greens • 25% Protein • 25% Complex Carbs",
            "action": "View Recipe"
        }

    # 4. Snacks / Evening Cravings
    elif any(k in lower for k in ["snack", "snacks", "craving", "cravings", "munch", "hungry", "evening snack"]):
        text = (
            "When cravings strike between meals, opt for roasted makhana (fox nuts), boiled sprouted chana with lemon, "
            "or crunchy cucumber sticks with hummus. These satisfy your appetite without disrupting fat loss! 🥜"
        )
        card = {
            "title": "Guilt-Free Healthy Snacks",
            "subtitle": "Roasted Makhana • Sprout Chaat • Hummus",
            "action": "View Recipe"
        }

    # 5. Physical Movement / Exercise / Workout / Steps / Walking / Core
    elif any(k in lower for k in ["movement", "physical", "exercise", "workout", "step", "steps", "walk", "walking", "cardio", "gym", "core", "fit"]):
        text = (
            f"Fantastic dedication, {u_name}! Consistency always trumps intensity. "
            "A brisk 30-minute daily walk combined with 15 minutes of low-impact core and mobility exercises keeps your metabolism firing all day! 🏃‍♂️💪"
        )
        card = {
            "title": "Today's Core Routine",
            "subtitle": "15 min low-impact core & flexibility",
            "action": "Start Routine"
        }

    # 6. Hydration / Water
    elif any(k in lower for k in ["water", "hydration", "drink", "thirsty", "liters", "liquid"]):
        text = (
            "Hydration is key to energy and metabolism! Aim for 2.5L to 3.0L daily. "
            "Drinking a glass of water 20 minutes before meals aids digestion and natural portion control. Keep up the awesome pace! 💧"
        )
        card = {
            "title": "Daily Water Goal: 2.5L",
            "subtitle": "Track your hourly intake in Daily Checklist",
            "action": "Log Water"
        }

    # 7. Sleep / Recovery / Stress
    elif any(k in lower for k in ["sleep", "tired", "stress", "insomnia", "rest", "night", "fatigue", "relax"]):
        text = (
            "Rest is where muscle repair, hormone regulation, and fat loss happen! "
            "Aim for 7-8 hours tonight. Try turning off screens 45 minutes before bed and practicing 5 minutes of deep nasal breathing. 🌙🧘"
        )
        card = {
            "title": "Evening Wind-Down Guide",
            "subtitle": "5 min guided breathwork for restorative sleep",
            "action": "Start Routine"
        }

    # 8. Weight / Progress / Goals
    elif any(k in lower for k in ["weight", "progress", "lost", "gain", "kg", "scale", "target", "goal"]):
        curr_w = user_profile.get('current_weight_kg', 75.0)
        goal_w = user_profile.get('goal_weight_kg', 68.0)
        text = (
            f"You are doing remarkably well! Moving from your current weight of {curr_w}kg toward your target of {goal_w}kg "
            "is built on sustainable daily habits. Measure how your clothes fit and your energy levels, not just the scale! 🏆"
        )
        card = {
            "title": "Weekly Progress Summary",
            "subtitle": f"Target: {goal_w} kg • Daily Score: 80%",
            "action": "View Progress"
        }

    # 9. Guidance / Guide / Help / Suggest / Suggestions
    elif any(k in lower for k in ["guide", "guidance", "help", "suggest", "suggestion", "plz", "please", "advice", "what to do"]):
        text = (
            f"Hello {u_name}! I'm Priya Sharma, your Senior Wellness Coach. I can help guide and suggest:\n"
            "• 🥗 High-protein breakfast & dinner meal plans\n"
            "• 🏃‍♂️ 15-minute physical movement & core routines\n"
            "• 💧 Daily 2.5L hydration pacing\n"
            "• 🌙 Sleep & stress management habits\n"
            "What would you like me to suggest right now? 🌱"
        )
        card = {
            "title": "Recommended Dinner Options",
            "subtitle": "High protein • Low calorie",
            "action": "View Recipe"
        }

    # 10. Default / Greetings
    else:
        text = (
            f"Hello {u_name}! As your wellness coach, I'm right here with you. "
            "Would you like meal recommendations (breakfast/dinner), physical movement tips, hydration tracking, or sleep guidance? 🌱"
        )

    return {
        "text": text,
        "card": card
    }

@router.get("/history/{user_id}")
def get_chat_history(user_id: str):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
    SELECT * FROM chat_messages WHERE user_id = ? ORDER BY created_at ASC;
    """, (user_id,))
    rows = cursor.fetchall()

    result = []
    for r in rows:
        item = dict(r)
        if item.get("recommendation_card"):
            try:
                item["recommendation_card"] = json.loads(item["recommendation_card"])
            except:
                pass
        result.append(item)

    if not result:
        cursor.execute("SELECT name FROM users WHERE id = ?;", (user_id,))
        uname_row = cursor.fetchone()
        name_val = uname_row[0] if uname_row else "there"
        result = [
            {
                "id": "msg_1",
                "user_id": user_id,
                "sender": "user",
                "message": "Hi Coach, I've completed today's workout and meal plan. Is this meal okay for dinner?",
                "created_at": "10:24 AM"
            },
            {
                "id": "msg_2",
                "user_id": user_id,
                "sender": "coach",
                "message": f"Hi {name_val}! 👋\nYes, your dinner looks good.\nIt's balanced and supports your\nweight loss goal. Keep it up! 💪",
                "recommendation_card": {
                    "title": "Recommended Dinner Options",
                    "subtitle": "High protein • Low calorie",
                    "action": "View Recipe"
                },
                "created_at": "10:28 AM"
            },
            {
                "id": "msg_3",
                "user_id": user_id,
                "sender": "user",
                "message": "Great, Thank you! 😊",
                "created_at": "10:30 AM"
            }
        ]

    conn.close()

    quick_suggestions = [
        "Can you suggest high-protein breakfast?",
        "Is my dinner balanced for weight loss?",
        "15-minute core exercise?",
        "Healthy evening snacks?",
        "How much water should I drink?",
        "Tips for better sleep tonight?"
    ]

    return {
        "coach": {
            "name": "Priya Sharma",
            "title": "Senior Wellness Coach",
            "avatar": "/assets/priya_coach.png",
            "status": "Online",
            "tags": ["Weight Loss", "Nutrition", "Lifestyle"]
        },
        "disclaimer": "The AI Coach provides general wellness guidance and does not replace professional medical diagnosis or clinical treatment.",
        "quick_suggestions": quick_suggestions,
        "messages": result
    }

@router.post("/send")
def send_message(req: ChatSendRequest):
    conn = get_connection()
    try:
        cursor = conn.cursor()

        # Ensure effective user_id exists in users table to prevent Foreign Key constraint errors
        uid = req.user_id.strip() if req.user_id and req.user_id.strip() else "user_member"
        cursor.execute("SELECT id FROM users WHERE id = ?;", (uid,))
        user_row = cursor.fetchone()
        if not user_row:
            cursor.execute("SELECT id FROM users LIMIT 1;")
            fallback_user = cursor.fetchone()
            uid = fallback_user[0] if fallback_user else "user_member"

        # Save user message
        user_msg_id = f"msg_{uuid.uuid4().hex[:8]}"
        now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        time_display = datetime.now().strftime("%I:%M %p")
        cursor.execute("""
        INSERT INTO chat_messages (id, user_id, sender, message, recommendation_card, created_at)
        VALUES (?, ?, 'user', ?, NULL, ?);
        """, (user_msg_id, uid, req.message, now_str))

        # Fetch user profile context
        cursor.execute("SELECT * FROM user_profiles WHERE user_id = ?;", (uid,))
        profile_row = cursor.fetchone()
        profile = dict(profile_row) if profile_row else {}

        # Generate response
        ai_resp = generate_ai_wellness_response(req.message, profile)

        coach_msg_id = f"msg_{uuid.uuid4().hex[:8]}"
        card_json = json.dumps(ai_resp["card"]) if ai_resp.get("card") else None
        cursor.execute("""
        INSERT INTO chat_messages (id, user_id, sender, message, recommendation_card, created_at)
        VALUES (?, ?, 'coach', ?, ?, ?);
        """, (coach_msg_id, uid, ai_resp["text"], card_json, now_str))

        conn.commit()

        return {
            "status": "success",
            "user_message": {
                "id": user_msg_id,
                "sender": "user",
                "message": req.message,
                "created_at": time_display
            },
            "coach_message": {
                "id": coach_msg_id,
                "sender": "coach",
                "message": ai_resp["text"],
                "recommendation_card": ai_resp.get("card"),
                "created_at": time_display
            }
        }
    finally:
        conn.close()

