
import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from backend.database import init_db, reset_db
from fastapi import Query
from backend.routers import (
    auth, goals, membership, programme,
    checklist, coach, chat, meals,
    analytics, followup, family, referrals, verification, meetings,
    admin
)

# Initialize database
init_db()

app = FastAPI(
    title="Well-Being Wellness Center API",
    description="Backend API for Well-Being Wellness Center Application",
    version="1.0.0"
)

# CORS middleware allowing Expo Web and mobile clients
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Static file mount for assets
assets_dir = os.path.join(os.path.dirname(__file__), "..", "frontend", "assets")
if os.path.exists(assets_dir):
    app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")

# Include Routers
app.include_router(auth.router)
app.include_router(goals.router)
app.include_router(membership.router)
app.include_router(programme.router)
app.include_router(checklist.router)
app.include_router(coach.router)
app.include_router(chat.router)
app.include_router(meals.router)
app.include_router(analytics.router)
app.include_router(followup.router)
app.include_router(family.router)
app.include_router(referrals.router)
app.include_router(verification.router)
app.include_router(meetings.router)
app.include_router(admin.router)

@app.get("/")
def root():
    return {
        "app": "Well-Being Wellness Center API",
        "status": "online",
        "version": "1.0.0",
        "docs": "/docs"
    }

@app.get("/api/health")
def health_check():
    return {"status": "healthy", "service": "wellbeing-backend"}

@app.post("/api/reset")
def reset_database_endpoint(mode: str = Query("clean", regex="^(clean|demo)$")):
    reset_db(mode=mode)
    return {
        "status": "success",
        "mode": mode,
        "message": f"Application data reset successfully ({mode} mode)."
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)

