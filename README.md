# Well-Being – AI Wellness Coach Mobile Application

A premium, full-stack, AI-powered personal wellness coaching mobile application built strictly following the reference UI/UX design specifications.

---

## 🌟 Overview & Key Features

The **Well-Being Wellness Coach** application helps users improve their physical health, nutrition, daily habits, mindfulness, and family wellness through personalized 25-day programmes, intelligent habit tracking, AI coach conversations, meal recognition, and clinical analytics.

### 📱 20 High-Fidelity Screens Recreated from PDF:

#### **Module 1: Splash, Welcome & Login**
- **Screen 01 – Splash Screen**: Well-Being logo with lotus symbol, tagline *"Complete Wellness Journey in One App"*, nature leaf accents, smooth CTA.
- **Screen 02 – Welcome Screen**: Hero photography, *"A Healthier, Happier You"*, 4 feature pills (*Weight Management, Nutrition Planning, Fitness & Activity, Overall Wellness*), pagination.
- **Screen 03 – Login Screen**: Email/mobile input, secure password toggle, *"Remember Me"* checkbox, *"Forgot Password?"*, Google & Apple social sign-in.

#### **Module 2: Registration & Onboarding**
- **Screen 04 – Create Account**: Full Name, Email, Password, Age & Gender selectors, Terms & Conditions agreements.
- **Screen 05 – Wellness Goals**: Interactive multi-select grid cards (*Weight Loss, Skin Health, More Energy, Digestive Health, Fitness & Strength, Overall Wellness, Better Sleep, Stress Management*).
- **Screen 06 – Free Trial**: 3D Green Gift Box with gold ribbon, *"Get 2 Days Free Trial"*, benefit checklist, instant trial activation.

#### **Module 3: Membership & Programme**
- **Screen 07 – Choose Membership Plan**: Configurable pricing tiers (*1 Month @ ₹1,499, 3 Months @ ₹3,999, 6 Months @ ₹6,999*), savings badges.
- **Screen 08 – Membership Benefits**: Complete feature directory (*25-Day Startup Kit, Expected 3-4kg Weight Loss, Wellness Marathon, Family Session, Food Management Plan*).
- **Screen 09 – 25-Day Programme**: 4 structured guided weeks (*Kickstart, Consistency, Metabolic Boost, Results Consolidation*), individual day task completion and progress tracking.

#### **Module 4: Daily Tracking & AI Coaching**
- **Screen 10 – Daily Checklist**: Interactive habits (*Meals 3/3, Shake/Drink 1/1, Water Intake 2.5L, Physical Exercise 30 min, Steps 6,240/10,000, Healthy Snacks, Daily Weight*), dynamic score calculation, *"+ Log Activity"* modal.
- **Screen 11 – Chat with AI Coach**: Real-time conversational AI coach (*Priya Sharma, Senior Wellness Coach*), voice/video call booking, recommendation cards, quick prompts, medical safety disclaimer.
- **Screen 12 – Wellness Coach Support**: Coach directory with filters (*My Coach, All Coaches, Specialties*), star ratings, session counts, 1-on-1 booking modals.

#### **Module 5: Analytics & Family Wellness**
- **Screen 13 – Analytics & Progress**: Starting weight (87.0kg), Current weight (82.5kg), Goal weight (78.0kg), -4.5kg delta banner, 25-day weight trend line chart, 7-day habit completion rings.
- **Screen 14 – Follow-Up Plan**: Milestone coach check-ins (*Day 3 Initial Check-in, Day 7 Progress Review, Day 15 Mid-Program Review, Day 25 Final Review*), interactive follow-up scheduler.
- **Screen 15 – Family Wellness**: Multi-generational family session hero, shared wellness activities, date/time booking for whole household.

#### **Module 6: Home, Meal Upload & Referrals**
- **Screen 16 – Home Dashboard**: Personalized greeting (*Nikhil!*), 25-day progress bar, daily metric cards, 80% wellness score, Today's Focus checklist, Quick Links.
- **Screen 17 – Upload Meals**: Meal categories (*Breakfast, Lunch, Dinner, Snacks*), camera/gallery food upload, AI nutrition analyzer (*Calories, Protein, Carbs, Fats*), instant food logging.
- **Screen 18 – Refer & Earn**: 3D Gift on pedestal, *"Get ₹200 for every friend who joins!"*, personal invite code (*NIKHIL200*), one-tap social sharing, rewards ledger.

#### **Module 7: Completion, Profile & Tracking**
- **Screen 19 – Programme Completion**: Golden Trophy hero, Before & After weight transformation comparison (*87.0 kg → 82.5 kg*), achievement checklist, celebration sharing.
- **Screen 20 – Profile & Account**: Nikhil Yallaraddi account overview, active membership status (25 days left), appointments, family settings, logout.
- **Screen 21 – Daily Tracking Analytics**: Daily/Weekly/Monthly weight progress chart, 4-metric progress bars (*Water, Steps, Calories, Sleep*), habit completion check.

---

## 🎨 Design System

| Element | Specification |
| :--- | :--- |
| **Primary Green** | `#168B35` |
| **Dark Green** | `#075C2B` |
| **Light Green** | `#E9F7E9` |
| **Background** | `#F7FBF6` |
| **Text Primary** | `#173A24` |
| **Secondary Text** | `#718174` |
| **Accent Lime** | `#B9E58B` |
| **Card White** | `#FFFFFF` |
| **Shadows** | Soft organic drop shadow `rgba(22, 139, 53, 0.08)` |
| **Navigation** | 5-tab Bottom Bar (*Home, Track, Coach, Progress, Profile*) + Floating 20-screen Navigator |

---

## 🏗️ Technology Architecture

### **Frontend**
- **Framework**: React Native with Expo SDK 58 & TypeScript.
- **Icons**: Lucide React Native.
- **State Management**: React Context (`AppContext`) with dynamic persistence.
- **Web & Mobile**: Runs simultaneously on Web (`http://localhost:8081`), Android Emulator, and iOS.

### **Backend**
- **Framework**: Python FastAPI (`backend/main.py`) with REST architecture.
- **Database**: SQLite / PostgreSQL schema (`backend/database.py`) with complete tables for users, goals, memberships, checklists, coaches, chats, meal logs, follow-ups, and referrals.
- **AI Integration**:
  - Live OpenAI API integration (`gpt-4o-mini`) for AI coach conversations and meal vision.
  - High-fidelity offline contextual clinical wellness AI fallback engine (no API key required for demo).

---

## 🚀 How to Run the Project

### 1. Start the Backend API Server
```bash
python -m uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload
```
API Documentation will be live at: `http://localhost:8000/docs`

### 2. Start the Frontend App
```bash
cd frontend
npm run web
```
The application will open at: `http://localhost:8081`

### 3. Reviewing All 20 Screens
- Tap the **"All 20 Screens"** floating button at the top-right of any screen to open the Quick Navigator modal and jump directly to any of the 21 screens!

