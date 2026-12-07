from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from backend.database import get_connection
import json
from datetime import date

router = APIRouter(prefix="/api/goals", tags=["Goals"])

# Comprehensive data for all 6 Wellness Goals
GOALS_CATALOG = {
    "goal_weight": {
        "id": "goal_weight",
        "title": "Weight Management",
        "name": "Weight Management",
        "category": "Body Composition & Weight Control",
        "tagline": "Weight loss, weight gain, healthy weight and body composition",
        "icon": "Scale",
        "bg_color": "#EAF7ED",
        "icon_color": "#168B35",
        "accent_color": "#168B35",
        "coach_name": "Priya Sharma",
        "coach_title": "Senior Clinical Nutritionist",
        "coach_insight": "Do not starve yourself. Focus on getting 1.4g of protein per kg of body weight to keep metabolism humming and prevent muscle loss.",
        "methods": [
            {
                "id": "method_volumetrics",
                "title": "Caloric Density & Volume Eating",
                "summary": "Maximize satiety by filling 50% of each plate with high-water, high-fiber leafy greens and seasonal cruciferous vegetables.",
                "protocol": "Eat a raw vegetable bowl (cucumber, bell pepper, carrots) with apple cider vinaigrette 10 minutes prior to cooked meals.",
                "timing": "Lunch & Dinner",
                "benefits": "Reduces net caloric intake by 25% without hunger pangs."
            },
            {
                "id": "method_protein_pacing",
                "title": "Thermic Effect Protein Pacing",
                "summary": "Distribute 25-30g lean protein across breakfast, lunch, and dinner to maximize diet-induced thermogenesis.",
                "protocol": "Pair lean chicken, egg whites, paneer, tofu, or plant protein with every meal.",
                "timing": "Every Main Meal",
                "benefits": "Boosts 24-hr metabolic rate by up to 80-100 kcal."
            },
            {
                "id": "method_neat_multiplier",
                "title": "NEAT Activity Multiplication",
                "summary": "Non-Exercise Activity Thermogenesis accounts for more total calorie burn than the gym.",
                "protocol": "Take all phone calls while pacing; take stairs; aim for 250 steps every waking hour.",
                "timing": "Throughout the Day",
                "benefits": "Burns an additional 300-500 kcal per day effortlessly."
            },
            {
                "id": "method_16_8_fasting",
                "title": "16:8 Circadian Fasting Window",
                "summary": "Allow 16 hours of overnight digestive rest with an 8-hour nourishing daytime eating window.",
                "protocol": "Dinner by 7:30 PM, first nutrient-dense meal at 11:30 AM next day.",
                "timing": "Night to Midday",
                "benefits": "Enhances insulin sensitivity and activates cellular autophagy."
            }
        ],
        "daily_activities": [
            {
                "id": "act_weight_meals",
                "title": "Portion-Controlled Balanced Meals",
                "description": "Log 3 balanced meals (50% veg, 25% protein, 25% smart carbs)",
                "target": 3,
                "unit": "meals",
                "category": "meals",
                "icon": "Utensils",
                "completed": 2,
                "done": False
            },
            {
                "id": "act_weight_shake",
                "title": "Protein Metabolism Shake",
                "description": "Nutritional wellness shake with 25g protein and chia seeds",
                "target": 1,
                "unit": "shake",
                "category": "shake",
                "icon": "Coffee",
                "completed": 1,
                "done": True
            },
            {
                "id": "act_weight_water",
                "title": "Pure Hydration Target",
                "description": "2.5L filtered water to optimize lipolysis & kidney excretion",
                "target": 2.5,
                "unit": "L",
                "category": "water",
                "icon": "Droplet",
                "completed": 2.0,
                "done": False
            },
            {
                "id": "act_weight_neat",
                "title": "10,000 NEAT Steps",
                "description": "Daily active steps for non-exercise thermogenesis",
                "target": 10000,
                "unit": "steps",
                "category": "steps",
                "icon": "Footprints",
                "completed": 7500,
                "done": False
            },
            {
                "id": "act_weight_exercise",
                "title": "30 min Fat-Burn Cardio / HIIT",
                "description": "Brisk incline walking, cycling, or interval training",
                "target": 30,
                "unit": "min",
                "category": "exercise",
                "icon": "Activity",
                "completed": 30,
                "done": True
            }
        ],
        "tracking_metrics": [
            {
                "key": "weight_kg",
                "label": "Current Weight",
                "unit": "kg",
                "default_value": 82.5,
                "min": 40.0,
                "max": 150.0,
                "step": 0.1,
                "help_text": "Weigh yourself once daily first thing in the morning on an empty stomach."
            },
            {
                "key": "waist_cm",
                "label": "Waist Circumference",
                "unit": "cm",
                "default_value": 88.0,
                "min": 50.0,
                "max": 130.0,
                "step": 0.5,
                "help_text": "Measure around your belly button to track visceral fat loss."
            },
            {
                "key": "calorie_deficit",
                "label": "Daily Deficit Est.",
                "unit": "kcal",
                "default_value": 450,
                "min": 100,
                "max": 1000,
                "step": 50,
                "help_text": "A sustainable deficit of 300-500 kcal produces safe, lasting results."
            }
        ],
        "recommendations": [
            {
                "type": "nutrition",
                "title": "Fiber-First Rule",
                "content": "Eat vegetables and salads before rice or roti to blunt blood sugar spikes by up to 35%.",
                "tag": "Diet Habit"
            },
            {
                "type": "hydration",
                "title": "Cold Water Thermogenesis",
                "content": "Drinking 500ml chilled water increases resting energy expenditure for 40-60 minutes.",
                "tag": "Metabolism"
            },
            {
                "type": "routine",
                "title": "Dinner Cutoff Time",
                "content": "Finish dinner at least 3 hours before sleep to prevent night-time fat storage.",
                "tag": "Circadian"
            }
        ]
    },
    "goal_skin": {
        "id": "goal_skin",
        "title": "Skin Health",
        "name": "Skin Health",
        "category": "Dermatological Vitality & Anti-Aging",
        "tagline": "Nourish skin from within with barrier care, cellular hydration, and antioxidants",
        "icon": "Sparkles",
        "bg_color": "#FFF4ED",
        "icon_color": "#E06A2E",
        "accent_color": "#E06A2E",
        "coach_name": "Neha Patil",
        "coach_title": "Integrative Nutrition & Dermatology Specialist",
        "coach_insight": "70% of skin vitality is gut- and hydration-mediated. When internal inflammation is eliminated, your dermal barrier repairs itself naturally.",
        "methods": [
            {
                "id": "method_circadian_skin",
                "title": "Circadian Skincare Synchronization",
                "summary": "Synchronize daytime antioxidant shielding with night-time cellular turnover and barrier restoration.",
                "protocol": "AM: Gentle low-pH cleanser + Vitamin C (L-ascorbic 15%) + Ceramide SPF 50. PM: Double oil/gel cleanse + Niacinamide + Barrier Lipid Cream.",
                "timing": "Morning & Evening",
                "benefits": "Prevents UV photoaging and repairs moisture transepidermal water loss."
            },
            {
                "id": "method_dermal_hydration",
                "title": "Internal Cellular Hydration Protocol",
                "summary": "Infuse 3.0 Liters of water with trace mineral electrolytes, silica, and citrus bioflavonoids for cell turgor.",
                "protocol": "Drink 500ml water with lemon slice upon waking; keep a 1L water bottle with trace salt minerals by your desk.",
                "timing": "Continuous from 7 AM – 6 PM",
                "benefits": "Plumps dermal matrix and reduces fine surface lines."
            },
            {
                "id": "method_collagen_nutrition",
                "title": "Collagen Synthesis & Phytonutrient Diet",
                "summary": "Deliver amino acids (proline, glycine) paired with co-factor vitamin C and anthocyanin berries.",
                "protocol": "Daily bowl: Blueberries, walnuts, chia seeds, avocado, and bone broth or pea/marine collagen peptides.",
                "timing": "Mid-Morning Snack",
                "benefits": "Stimulates fibroblast collagen synthesis and protects elastin."
            },
            {
                "id": "method_lymphatic_hygiene",
                "title": "Lymphatic Drainage & Barrier Hygiene",
                "summary": "5-minute upward lymphatic drainage massage plus sterile sleep contact.",
                "protocol": "Gently roll jade or ice roller from center of face toward clavicle; replace silk pillowcase every 3 days.",
                "timing": "Morning Wakeup",
                "benefits": "Flushes under-eye puffiness, clears micro-congestion, and avoids acne bacterial transfer."
            }
        ],
        "daily_activities": [
            {
                "id": "act_skin_am",
                "title": "AM Protective Skincare Routine",
                "description": "Gentle Cleanser + 15% Vitamin C Serum + Broad Spectrum SPF 50",
                "target": 1,
                "unit": "routine",
                "category": "skincare_am",
                "icon": "Sparkles",
                "completed": 1,
                "done": True
            },
            {
                "id": "act_skin_water",
                "title": "3.0L Skin Dermal Hydration",
                "description": "Filtered mineral water with lemon/citrus bioflavonoids",
                "target": 3.0,
                "unit": "L",
                "category": "water",
                "icon": "Droplet",
                "completed": 2.2,
                "done": False
            },
            {
                "id": "act_skin_antioxidant",
                "title": "Skin Glow Antioxidant Bowl",
                "description": "Berry & walnut mix rich in polyphenols and Omega-3 fatty acids",
                "target": 1,
                "unit": "serving",
                "category": "nutrition",
                "icon": "Apple",
                "completed": 1,
                "done": True
            },
            {
                "id": "act_skin_pm",
                "title": "PM Double Cleanse & Barrier Repair",
                "description": "Gentle micellar/oil cleanse + Hyaluronic Acid + Ceramide night cream",
                "target": 1,
                "unit": "routine",
                "category": "skincare_pm",
                "icon": "Moon",
                "completed": 0,
                "done": False
            },
            {
                "id": "act_skin_drainage",
                "title": "5-min Facial Lymphatic Massage",
                "description": "Upward jade roller or gentle hand drainage toward ear and neck",
                "target": 5,
                "unit": "min",
                "category": "massage",
                "icon": "HeartPulse",
                "completed": 5,
                "done": True
            }
        ],
        "tracking_metrics": [
            {
                "key": "skin_glow_score",
                "label": "Skin Radiance / Glow",
                "unit": "/10",
                "default_value": 7,
                "min": 1,
                "max": 10,
                "step": 1,
                "help_text": "Rate your overall skin clarity, natural glow, and smoothness today."
            },
            {
                "key": "skin_hydration_level",
                "label": "Dermal Moisture Feel",
                "unit": "/10",
                "default_value": 8,
                "min": 1,
                "max": 10,
                "step": 1,
                "help_text": "1 = Dry/Tight/Flaky, 10 = Supple, plump and deeply moisturized."
            },
            {
                "key": "blemish_index",
                "label": "Calmness (Low Blemishes)",
                "unit": "/10",
                "default_value": 8,
                "min": 1,
                "max": 10,
                "step": 1,
                "help_text": "10 = Completely clear with zero redness or breakouts."
            }
        ],
        "recommendations": [
            {
                "type": "nutrition",
                "title": "Avoid Sugar Glycation",
                "content": "Refined sugar bonds with collagen in a process called glycation, making skin stiff and prone to wrinkles.",
                "tag": "Anti-Aging"
            },
            {
                "type": "routine",
                "title": "Never Skip SPF Indoors",
                "content": "UVA rays penetrate window glass and cause up to 80% of premature facial aging. Apply SPF 50 daily.",
                "tag": "Sun Protection"
            },
            {
                "type": "hydration",
                "title": "Electrolyte Mineral Balance",
                "content": "Pure distilled water can flush electrolytes; add a pinch of unrefined salt or lime for true cellular absorption.",
                "tag": "Hydration"
            }
        ]
    },
    "goal_energy": {
        "id": "goal_energy",
        "title": "Energy & Fitness",
        "name": "Energy & Fitness",
        "category": "Mitochondrial Stamina & Vitality",
        "tagline": "Optimize mitochondrial ATP, eliminate energy crashes, and conquer daytime fatigue",
        "icon": "Zap",
        "bg_color": "#FFFBEA",
        "icon_color": "#D97706",
        "accent_color": "#D97706",
        "coach_name": "Priya Sharma",
        "coach_title": "Holistic Metabolism Coach",
        "coach_insight": "Energy is a cellular currency. By syncing morning sunlight, balancing electrolytes, and eating low-glycemic foods, you prevent the afternoon brain fog.",
        "methods": [
            {
                "id": "method_sunlight_sync",
                "title": "Morning Outdoor Sunlight Exposure",
                "summary": "View 10-15 minutes of direct sunlight within 30 minutes of waking to trigger cortisol awakening and set night melatonin.",
                "protocol": "Step outside (no sunglasses). If cloudy, spend 20 minutes outside.",
                "timing": "Within 30 mins of waking",
                "benefits": "Anchors circadian clock and maximizes natural daytime alertness."
            },
            {
                "id": "method_atp_nutrition",
                "title": "Mitochondrial ATP Nutrition",
                "summary": "Fuel cellular powerhouses with CoQ10, B-complex vitamins, magnesium, and healthy medium-chain fats.",
                "protocol": "Breakfast with eggs/tofu, avocado, spinach, and pumpkin seeds. Avoid high-sugar cereals.",
                "timing": "Morning Meal",
                "benefits": "Delivers 4-6 hours of steady cognitive and physical fuel without sugar spikes."
            },
            {
                "id": "method_afternoon_reset",
                "title": "Afternoon Slump Inversion Walk",
                "summary": "Combat the natural post-prandial adenosine dip with oxygenation and posture decompression.",
                "protocol": "At 2:00 PM, drink 300ml cold electrolyte water and take a 12-minute brisk walk outdoors.",
                "timing": "2:00 PM – 3:00 PM",
                "benefits": "Clears cognitive brain fog faster than caffeine."
            },
            {
                "id": "method_caffeine_curfew",
                "title": "8-Hour Caffeine Curfew",
                "summary": "Enforce a strict zero-caffeine cutoff 8 to 10 hours before sleep.",
                "protocol": "Final coffee or black tea by 1:30 PM. Switch to herbal tea or iced lemon water thereafter.",
                "timing": "Cutoff at 1:30 PM",
                "benefits": "Allows adenosine receptors to reset and protects deep restorative slow-wave sleep."
            }
        ],
        "daily_activities": [
            {
                "id": "act_energy_sun",
                "title": "15 min Morning Outdoor Sunlight",
                "description": "Direct natural sunlight to anchor circadian alertness",
                "target": 15,
                "unit": "min",
                "category": "sunlight",
                "icon": "Zap",
                "completed": 15,
                "done": True
            },
            {
                "id": "act_energy_breakfast",
                "title": "Mitochondria Superfood Breakfast",
                "description": "Complex carbs + protein + healthy fats (zero refined sugars)",
                "target": 1,
                "unit": "meal",
                "category": "nutrition",
                "icon": "Utensils",
                "completed": 1,
                "done": True
            },
            {
                "id": "act_energy_water",
                "title": "2.8L Hydration with Mineral Salt",
                "description": "Adequate hydration prevents cellular dehydration fatigue",
                "target": 2.8,
                "unit": "L",
                "category": "water",
                "icon": "Droplet",
                "completed": 2.1,
                "done": False
            },
            {
                "id": "act_energy_walk",
                "title": "15 min Midday Oxygenation Walk",
                "description": "Brisk walking to pump oxygen to prefrontal cortex and muscles",
                "target": 15,
                "unit": "min",
                "category": "movement",
                "icon": "Footprints",
                "completed": 15,
                "done": True
            },
            {
                "id": "act_energy_curfew",
                "title": "Caffeine Curfew Respected (No coffee after 2 PM)",
                "description": "Preserves nighttime restorative adenosine clearance",
                "target": 1,
                "unit": "habit",
                "category": "caffeine",
                "icon": "Coffee",
                "completed": 1,
                "done": True
            }
        ],
        "tracking_metrics": [
            {
                "key": "energy_vitality",
                "label": "Overall Daytime Energy",
                "unit": "/10",
                "default_value": 8,
                "min": 1,
                "max": 10,
                "step": 1,
                "help_text": "1 = Exhausted and sluggish, 10 = Electrified, sharp and motivated."
            },
            {
                "key": "afternoon_crash_score",
                "label": "Afternoon Slump Resistance",
                "unit": "/10",
                "default_value": 7,
                "min": 1,
                "max": 10,
                "step": 1,
                "help_text": "10 = Zero afternoon dip; felt consistently energized through 5 PM."
            },
            {
                "key": "mental_sharpness",
                "label": "Mental Focus & Clarity",
                "unit": "/10",
                "default_value": 8,
                "min": 1,
                "max": 10,
                "step": 1,
                "help_text": "Measures executive brain function, memory, and concentration."
            }
        ],
        "recommendations": [
            {
                "type": "nutrition",
                "title": "Avoid Heavy Carb Lunches",
                "content": "Meals heavy in simple carbs divert blood to the gut and cause massive serotonin/melatonin post-meal crashes.",
                "tag": "Focus Tip"
            },
            {
                "type": "routine",
                "title": "The 90-Minute Ultradian Rhythm",
                "content": "Work in focused 90-minute blocks followed by 5 minutes of standing, stretching, and eye horizon gazing.",
                "tag": "Productivity"
            },
            {
                "type": "coaching",
                "title": "Breathe Through Your Nose",
                "content": "Nasal breathing increases oxygen uptake by 20% compared to mouth breathing, keeping fatigue at bay.",
                "tag": "Breathwork"
            }
        ]
    },
    "goal_digest": {
        "id": "goal_digest",
        "title": "Digestive Health",
        "name": "Digestive Health",
        "category": "Gastrointestinal & Microbiome Harmony",
        "tagline": "Restore gut microbiome diversity, eliminate bloating, and optimize nutrient absorption",
        "icon": "HeartPulse",
        "bg_color": "#FFF0EB",
        "icon_color": "#E11D48",
        "accent_color": "#E11D48",
        "coach_name": "Neha Patil",
        "coach_title": "Clinical Nutritionist & Gut Specialist",
        "coach_insight": "Your gut is your second brain. Healing intestinal lining requires slow, mindful mastication and diverse plant prebiotics rather than aggressive supplements.",
        "methods": [
            {
                "id": "method_warm_primer",
                "title": "Warm Morning Gut Primer",
                "summary": "Stimulate gastric acid and peristalsis with a warm herbal tonic on an empty stomach.",
                "protocol": "Drink 350ml warm water with 1 tsp grated ginger, juice of 1/2 lemon, and a pinch of roasted cumin.",
                "timing": "Immediately upon waking",
                "benefits": "Awakens digestive enzymes and stimulates smooth bowel evacuation."
            },
            {
                "id": "method_30_chew_protocol",
                "title": "30-Chew Mindful Eating Protocol",
                "summary": "Chew every single mouthful 30 times in an upright, calm posture without screens.",
                "protocol": "Put your fork down between bites. Never eat while working on a laptop or watching television.",
                "timing": "All 3 Main Meals",
                "benefits": "Maximizes salivary amylase digestion and prevents painful post-meal gas."
            },
            {
                "id": "method_prebiotic_probiotic",
                "title": "Prebiotic & Probiotic Microbiome Feeding",
                "summary": "Feed beneficial bifidobacteria with fermentable fiber paired with live active cultures.",
                "protocol": "1 cup Greek curd/kefir or fermented kimchi paired with garlic, onion, oats, or flaxseeds.",
                "timing": "Midday Lunch",
                "benefits": "Increases short-chain fatty acids (butyrate) that repair intestinal tight junctions."
            },
            {
                "id": "method_mmc_gut_rest",
                "title": "12-Hour Migrating Motor Complex Fast",
                "summary": "Allow uninterrupted 12 hours overnight for the gut motility wave to clean small intestine bacteria.",
                "protocol": "Stop all calorie intake by 8:00 PM; break fast at 8:00 AM next morning.",
                "timing": "Overnight",
                "benefits": "Prevents Small Intestinal Bacterial Overgrowth (SIBO) and morning heaviness."
            }
        ],
        "daily_activities": [
            {
                "id": "act_digest_primer",
                "title": "Warm Lemon-Ginger Gut Primer",
                "description": "Warm herbal water upon waking to activate bile flow and digestion",
                "target": 1,
                "unit": "tonic",
                "category": "drink",
                "icon": "Droplet",
                "completed": 1,
                "done": True
            },
            {
                "id": "act_digest_mindful",
                "title": "30-Chew Screen-Free Meals",
                "description": "Masticate each mouthful 30 times; eat in peaceful posture",
                "target": 3,
                "unit": "meals",
                "category": "mindful_eating",
                "icon": "Utensils",
                "completed": 2,
                "done": False
            },
            {
                "id": "act_digest_probiotic",
                "title": "1 Serving Fermented / Probiotic Food",
                "description": "Kefir, probiotic curd, sauerkraut, or cultured yogurt",
                "target": 1,
                "unit": "serving",
                "category": "nutrition",
                "icon": "Apple",
                "completed": 1,
                "done": True
            },
            {
                "id": "act_digest_fiber",
                "title": "30g Plant Diversity Fiber Target",
                "description": "Mix of soluble and insoluble prebiotic plant fibers",
                "target": 30,
                "unit": "g",
                "category": "fiber",
                "icon": "Leaf",
                "completed": 24,
                "done": False
            },
            {
                "id": "act_digest_postwalk",
                "title": "10-min Post-Meal Digestion Walk",
                "description": "Gentle strolling after meals to assist gastric emptying",
                "target": 20,
                "unit": "min",
                "category": "movement",
                "icon": "Footprints",
                "completed": 20,
                "done": True
            }
        ],
        "tracking_metrics": [
            {
                "key": "digestive_comfort",
                "label": "Digestive Comfort Score",
                "unit": "/10",
                "default_value": 8,
                "min": 1,
                "max": 10,
                "step": 1,
                "help_text": "1 = Painful cramps/nausea, 10 = Completely light, easy digestion."
            },
            {
                "key": "bloating_freedom",
                "label": "Bloat-Free Index",
                "unit": "/10",
                "default_value": 9,
                "min": 1,
                "max": 10,
                "step": 1,
                "help_text": "10 = Flat, calm stomach throughout the day with zero tightness."
            },
            {
                "key": "transit_quality",
                "label": "Bowel Regularity Quality",
                "unit": "/10",
                "default_value": 8,
                "min": 1,
                "max": 10,
                "step": 1,
                "help_text": "Rate smooth, effortless morning bowel evacuation (Bristol 3-4)."
            }
        ],
        "recommendations": [
            {
                "type": "nutrition",
                "title": "No Cold Water with Food",
                "content": "Ice water congeals dietary fats and dilutes digestive acids. Sip room temperature or warm water instead.",
                "tag": "Digestion Rule"
            },
            {
                "type": "routine",
                "title": "The Post-Meal 100 Steps",
                "content": "An ancient Ayurvedic principle: taking 100 gentle steps after eating lowers post-meal glucose and speeds transit.",
                "tag": "Ayurveda"
            },
            {
                "type": "hydration",
                "title": "Drink Between, Not During Meals",
                "content": "Drink water up to 20 minutes before meals and 40 minutes after to preserve hydrochloric acid potency.",
                "tag": "Acid Balance"
            }
        ]
    },
    "goal_fitness": {
        "id": "goal_fitness",
        "title": "Fitness & Strength",
        "name": "Fitness & Strength",
        "category": "Athletic Conditioning & Muscle Hypertrophy",
        "tagline": "Build functional muscle, elevate physical conditioning, and optimize joint health",
        "icon": "Dumbbell",
        "bg_color": "#EBF7EE",
        "icon_color": "#168B35",
        "accent_color": "#168B35",
        "coach_name": "Rahul Verma",
        "coach_title": "Head Performance Coach",
        "coach_insight": "Strength is the foundational pillar of longevity. Lift with strict tempo, honor your rest days, and hit your post-workout protein window without fail.",
        "methods": [
            {
                "id": "method_progressive_overload",
                "title": "Progressive Overload Tracking",
                "summary": "Continuously challenge muscles by increasing reps, weight, or time under tension each week.",
                "protocol": "Track your compound lifts (squats, pushups, lunges, pull-downs). Aim for +1 rep or +1 kg each session.",
                "timing": "During Workouts",
                "benefits": "Guarantees continuous muscular adaptation and athletic power gains."
            },
            {
                "id": "method_anabolic_window",
                "title": "Post-Workout Anabolic Nutrition",
                "summary": "Refuel depleted glycogen and trigger muscle protein synthesis within 45 minutes.",
                "protocol": "Drink 30g whey or plant isolate protein paired with 1 banana or a bowl of oats.",
                "timing": "Within 45 min post-workout",
                "benefits": "Stops muscle catabolism and halves delayed-onset muscle soreness."
            },
            {
                "id": "method_kinetic_warmup",
                "title": "Kinetic Dynamic Warmup & Mobility",
                "summary": "Prepare synovial fluid in joints and activate stabilizing rotator/glute muscle groups.",
                "protocol": "10 mins: Cat-cow, world greatest stretch, band pull-aparts, and deep bodyweight squat holds.",
                "timing": "Pre-Workout",
                "benefits": "Prevents rotator cuff and lower back injuries while boosting max output."
            },
            {
                "id": "method_active_recovery",
                "title": "Active Tissue Recovery & Mobility",
                "summary": "Use light low-impact movement and foam rolling to flush lactic acid from connective tissue.",
                "protocol": "20 minutes easy walking, swimming, or foam rolling on designated rest days.",
                "timing": "Rest Days",
                "benefits": "Maintains blood flow without central nervous system burnout."
            }
        ],
        "daily_activities": [
            {
                "id": "act_fit_warmup",
                "title": "10 min Dynamic Joint Mobility & Prep",
                "description": "Thoracic rotations, hip openers, and glute activation",
                "target": 10,
                "unit": "min",
                "category": "warmup",
                "icon": "Activity",
                "completed": 10,
                "done": True
            },
            {
                "id": "act_fit_workout",
                "title": "Strength Training Session",
                "description": "Compound resistance movements (Upper/Lower/Full Body)",
                "target": 45,
                "unit": "min",
                "category": "workout",
                "icon": "Dumbbell",
                "completed": 45,
                "done": True
            },
            {
                "id": "act_fit_protein",
                "title": "Post-Workout Protein Recovery Shake",
                "description": "30g protein shake with complex carbs for glycogen replenishment",
                "target": 1,
                "unit": "shake",
                "category": "nutrition",
                "icon": "Coffee",
                "completed": 1,
                "done": True
            },
            {
                "id": "act_fit_water",
                "title": "3.2L Athletic Hydration",
                "description": "High water volume to sustain intramuscular cellular volume",
                "target": 3.2,
                "unit": "L",
                "category": "water",
                "icon": "Droplet",
                "completed": 2.8,
                "done": False
            },
            {
                "id": "act_fit_steps",
                "title": "8,000 Conditioning Steps",
                "description": "Low-impact aerobic baseline between lifting sets and throughout the day",
                "target": 8000,
                "unit": "steps",
                "category": "steps",
                "icon": "Footprints",
                "completed": 8200,
                "done": True
            }
        ],
        "tracking_metrics": [
            {
                "key": "workout_volume",
                "label": "Workout Intensity Rate",
                "unit": "/10",
                "default_value": 8,
                "min": 1,
                "max": 10,
                "step": 1,
                "help_text": "Rate your physical exertion and muscle pump quality today."
            },
            {
                "key": "recovery_readiness",
                "label": "Muscle Recovery Readiness",
                "unit": "/10",
                "default_value": 8,
                "min": 1,
                "max": 10,
                "step": 1,
                "help_text": "10 = Fully recovered, zero soreness, ready to lift heavy."
            },
            {
                "key": "pushup_max",
                "label": "Daily Rep / Power Benchmark",
                "unit": "reps",
                "default_value": 25,
                "min": 0,
                "max": 100,
                "step": 1,
                "help_text": "Test your consecutive pushups or bodyweight reps to gauge progress."
            }
        ],
        "recommendations": [
            {
                "type": "coaching",
                "title": "Focus on the Eccentric",
                "content": "Lower the weight slowly over 3 seconds. The eccentric phase causes the greatest muscle recruitment and hypertrophy.",
                "tag": "Form Tip"
            },
            {
                "type": "nutrition",
                "title": "Creatine Monohydrate",
                "content": "5g daily of creatine monohydrate increases cellular phosphocreatine stores, giving 10-15% more power on heavy sets.",
                "tag": "Supplement"
            },
            {
                "type": "routine",
                "title": "Decompress Your Spine",
                "content": "Hang from a pull-up bar for 60 seconds after lifting to decompress spinal vertebrae and release shoulder impingement.",
                "tag": "Mobility"
            }
        ]
    },
    "goal_overall": {
        "id": "goal_overall",
        "title": "Overall Wellness",
        "name": "Overall Wellness",
        "category": "Holistic Mind-Body Balance & Longevity",
        "tagline": "Total vitality through micro-habits, balanced nutrition, and lifestyle harmony",
        "icon": "Flower2",
        "bg_color": "#F3EEFF",
        "icon_color": "#7C3AED",
        "accent_color": "#7C3AED",
        "coach_name": "Priya Sharma",
        "coach_title": "Integrative Wellness Director",
        "coach_insight": "True wellness is not an extreme 30-day crash; it is the compounding magic of simple, enjoyable habits practiced every single day.",
        "methods": [
            {
                "id": "method_rainbow_nutrition",
                "title": "5-Color Phytonutrient Rainbow Plate",
                "summary": "Eat across the botanical color spectrum daily to supply full antioxidant and cellular defenses.",
                "protocol": "Red (tomatoes/berries), Orange (carrots/citrus), Green (spinach/broccoli), Purple (cabbage/beets), White (garlic/mushrooms).",
                "timing": "Daily Meals",
                "benefits": "Neutralizes oxidative stress and supports immune resilience."
            },
            {
                "id": "method_nature_grounding",
                "title": "Circadian Nature Grounding",
                "summary": "Spend 20 minutes in green spaces or barefoot on grass away from synthetic electromagnetic noise.",
                "protocol": "Take an unhurried park walk without checking notifications; take deep diaphragmatic breaths.",
                "timing": "Midday or Late Afternoon",
                "benefits": "Lowers systemic inflammation markers and resting pulse rate."
            },
            {
                "id": "method_breath_balance",
                "title": "Daily Stillness & Mindful Pause",
                "summary": "Reset the autonomic nervous system with 10 minutes of box breathing or mindful awareness.",
                "protocol": "Inhale 4s, hold 4s, exhale 4s, hold 4s. Practice in a comfortable seated position.",
                "timing": "Midday or Sunset",
                "benefits": "Calms sympathetic over-arousal and sharpens focus."
            },
            {
                "id": "method_nightly_reflection",
                "title": "Evening Gratitude & Daily Wins Audit",
                "summary": "Rewire the brain away from negativity bias by noting 3 daily achievements before sleep.",
                "protocol": "Write down 3 things that went well and 1 thing you learned today in your journal.",
                "timing": "Bedtime",
                "benefits": "Boosts dopamine/serotonin balance and improves sleep onset."
            }
        ],
        "daily_activities": [
            {
                "id": "act_overall_rainbow",
                "title": "Eat 5 Colors of Plant Foods",
                "description": "Incorporate red, green, orange, purple, and white fresh plants",
                "target": 5,
                "unit": "colors",
                "category": "nutrition",
                "icon": "Apple",
                "completed": 4,
                "done": False
            },
            {
                "id": "act_overall_water",
                "title": "2.5L Pure Mineral Hydration",
                "description": "Clean drinking water to support cellular detoxification",
                "target": 2.5,
                "unit": "L",
                "category": "water",
                "icon": "Droplet",
                "completed": 2.5,
                "done": True
            },
            {
                "id": "act_overall_move",
                "title": "30 min Joyful Movement or Yoga",
                "description": "Flow, light cycling, yoga, or functional walking",
                "target": 30,
                "unit": "min",
                "category": "movement",
                "icon": "Activity",
                "completed": 30,
                "done": True
            },
            {
                "id": "act_overall_mind",
                "title": "10 min Guided Stillness / Breathing",
                "description": "Conscious meditation or gentle diaphragmatic breathwork",
                "target": 10,
                "unit": "min",
                "category": "mindfulness",
                "icon": "Flower2",
                "completed": 10,
                "done": True
            },
            {
                "id": "act_overall_nature",
                "title": "20 min Outdoor Nature & Daylight",
                "description": "Fresh air immersion in natural daylight without phones",
                "target": 20,
                "unit": "min",
                "category": "outdoors",
                "icon": "Sun",
                "completed": 20,
                "done": True
            }
        ],
        "tracking_metrics": [
            {
                "key": "holistic_vitality",
                "label": "Overall Wellness Score",
                "unit": "/100",
                "default_value": 85,
                "min": 10,
                "max": 100,
                "step": 5,
                "help_text": "Your comprehensive mind-body wellness rating for today."
            },
            {
                "key": "habit_consistency",
                "label": "Habit Fulfillment Rating",
                "unit": "/10",
                "default_value": 9,
                "min": 1,
                "max": 10,
                "step": 1,
                "help_text": "Rate how closely you honored your personal health boundaries."
            },
            {
                "key": "inner_calm",
                "label": "Inner Harmony & Joy",
                "unit": "/10",
                "default_value": 8,
                "min": 1,
                "max": 10,
                "step": 1,
                "help_text": "Subjective feeling of contentment, peace, and emotional balance."
            }
        ],
        "recommendations": [
            {
                "type": "routine",
                "title": "The 80/20 Rule for Life",
                "content": "Aim for 80% whole nutrient-dense choices and 20% flexibility. Perfectionism causes burnout; consistency builds lifelong health.",
                "tag": "Balance"
            },
            {
                "type": "hydration",
                "title": "Morning Internal Bath",
                "content": "Start every single day with two tall glasses of room temperature water before reaching for your morning tea or coffee.",
                "tag": "Detox"
            },
            {
                "type": "coaching",
                "title": "Protect Your Energy",
                "content": "Saying no to obligations that drain you is a vital act of healthcare. Protect your personal rest windows.",
                "tag": "Boundaries"
            }
        ]
    },
    "goal_sleep": {
        "id": "goal_sleep",
        "title": "Better Sleep",
        "name": "Better Sleep",
        "category": "Restorative Sleep & Circadian Biology",
        "tagline": "Master deep slow-wave sleep, optimize REM cycles, and wake up refreshed",
        "icon": "Moon",
        "bg_color": "#EFF6FF",
        "icon_color": "#2563EB",
        "accent_color": "#2563EB",
        "coach_name": "Arjun Desai",
        "coach_title": "Circadian Biology & Sleep Coach",
        "coach_insight": "Sleep is the master restorative switch. The 60 minutes before your head hits the pillow determines the quality of your entire next day.",
        "methods": [
            {
                "id": "method_10_3_2_1",
                "title": "10-3-2-1 Sleep Hygiene Protocol",
                "summary": "The scientifically proven sequence to prime neurotransmitters for deep delta wave sleep.",
                "protocol": "10h before bed: zero caffeine. 3h before: zero heavy food/alcohol. 2h before: stop intense work. 1h before: zero screens.",
                "timing": "Evening Progression",
                "benefits": "Increases deep sleep percentage by up to 40% and reduces nocturnal awakenings."
            },
            {
                "id": "method_amber_shift",
                "title": "Melatonin Amber-Light Protocol",
                "summary": "Dim all overhead white lighting after sunset and eliminate blue photons from your eyes.",
                "protocol": "Switch home lamps to warm amber; wear blue-blocking glasses or turn off overhead fixtures after 8:30 PM.",
                "timing": "8:30 PM onwards",
                "benefits": "Permits the pineal gland to release natural melatonin unimpeded."
            },
            {
                "id": "method_sanctuary_climate",
                "title": "Sleep Sanctuary Cold-Room Architecture",
                "summary": "Drop core body temperature by keeping the bedroom cool (18°C–19°C) and completely pitch black.",
                "protocol": "Set AC to 19°C (66°F), use blackout curtains, and remove all glowing LEDs from bedroom.",
                "timing": "Bedtime",
                "benefits": "Triggers the thermoregulatory drop needed for delta deep sleep entry."
            },
            {
                "id": "method_magnesium_synergy",
                "title": "Magnesium Glycinate & Herbal Elixir",
                "summary": "Activate GABA receptors and relax skeletal muscle fibers naturally.",
                "protocol": "Take 300mg Magnesium Glycinate paired with a cup of warm chamomile or valerian root tea.",
                "timing": "45 mins before sleep",
                "benefits": "Soothes restless legs, drops muscular tension, and prevents 3 AM awakenings."
            }
        ],
        "daily_activities": [
            {
                "id": "act_sleep_curfew",
                "title": "10-hr Caffeine Cutoff Maintained",
                "description": "Zero coffee or stimulant drinks after 1:00 PM",
                "target": 1,
                "unit": "habit",
                "category": "caffeine",
                "icon": "Coffee",
                "completed": 1,
                "done": True
            },
            {
                "id": "act_sleep_dinner",
                "title": "Dinner Finished 3 hrs Before Bed",
                "description": "Allows stomach to empty so core body temperature can drop",
                "target": 1,
                "unit": "meal",
                "category": "dinner",
                "icon": "Utensils",
                "completed": 1,
                "done": True
            },
            {
                "id": "act_sleep_screens",
                "title": "Digital Sundown (No screens 60m pre-bed)",
                "description": "Books, stretching, or audio only; zero phones in bed",
                "target": 60,
                "unit": "min",
                "category": "screen_free",
                "icon": "Moon",
                "completed": 45,
                "done": False
            },
            {
                "id": "act_sleep_elixir",
                "title": "Chamomile / Magnesium Wind-down Tonic",
                "description": "Warm soothing herbal drink to activate GABA receptors",
                "target": 1,
                "unit": "tonic",
                "category": "drink",
                "icon": "Coffee",
                "completed": 0,
                "done": False
            },
            {
                "id": "act_sleep_duration",
                "title": "7.5 – 8.5 Hours Restorative Sleep Log",
                "description": "Target 5 full 90-minute ultradian sleep cycles",
                "target": 8.0,
                "unit": "hrs",
                "category": "sleep_log",
                "icon": "Moon",
                "completed": 7.8,
                "done": True
            }
        ],
        "tracking_metrics": [
            {
                "key": "sleep_hours",
                "label": "Sleep Duration",
                "unit": "hrs",
                "default_value": 7.8,
                "min": 4.0,
                "max": 12.0,
                "step": 0.1,
                "help_text": "Total hours from sleep onset to morning wakeup."
            },
            {
                "key": "sleep_quality",
                "label": "Sleep Restorativeness Score",
                "unit": "/10",
                "default_value": 8,
                "min": 1,
                "max": 10,
                "step": 1,
                "help_text": "1 = Tossed & turned all night, 10 = Deep, uninterrupted sleep."
            },
            {
                "key": "morning_refresh",
                "label": "Morning Wakeup Refreshment",
                "unit": "/10",
                "default_value": 8,
                "min": 1,
                "max": 10,
                "step": 1,
                "help_text": "How alert and ready you feel within 15 minutes of waking."
            }
        ],
        "recommendations": [
            {
                "type": "routine",
                "title": "Strict Weekend Wake Times",
                "content": "Sleeping in by 2+ hours on weekends causes 'social jetlag'. Keep wake times within 45 minutes every day.",
                "tag": "Circadian"
            },
            {
                "type": "routine",
                "title": "Keep the Bed for Sleep Only",
                "content": "Do not work on your laptop, watch TV, or eat in bed. Train your brain to associate bed exclusively with sleep.",
                "tag": "Stimulus Control"
            },
            {
                "type": "hydration",
                "title": "Stop Fluids 90 mins Pre-Bed",
                "content": "Avoid waking up at night for the bathroom by completing your hydration earlier in the evening.",
                "tag": "Bladder Prep"
            }
        ]
    },
    "goal_mental": {
        "id": "goal_mental",
        "title": "Mental Health",
        "name": "Mental Health",
        "category": "Nervous System Regulation & Resilience",
        "tagline": "Shift from chronic fight-or-flight to rest-and-digest with proven parasympathetic tools",
        "icon": "Brain",
        "bg_color": "#FDF2F8",
        "icon_color": "#DB2777",
        "accent_color": "#DB2777",
        "coach_name": "Arjun Desai",
        "coach_title": "Mindset & Stress Resilience Specialist",
        "coach_insight": "Stress is physiological before it is psychological. When you elongate your exhalation, you activate the vagal brake and slow your heart rate in seconds.",
        "methods": [
            {
                "id": "method_4_7_8_vagus",
                "title": "4-7-8 Parasympathetic Vagal Reset",
                "summary": "Inhale 4s through nose, hold 7s, exhale slowly through mouth for 8s with whooshing sound.",
                "protocol": "Perform 4 consecutive cycles whenever feeling anxious or prior to sleep.",
                "timing": "During stress spikes & bedtime",
                "benefits": "Stimulates the vagus nerve, drops blood pressure, and quiets racing thoughts."
            },
            {
                "id": "method_brain_dump",
                "title": "10-Minute Cognitive Decompression Journal",
                "summary": "Offload loop-thinking and pending worries onto paper to release mental working memory.",
                "protocol": "Write uncensored for 10 minutes: 'What is demanding my attention right now?' followed by action steps.",
                "timing": "End of Workday (5:30 PM)",
                "benefits": "Stops evening rumination and cognitive exhaustion."
            },
            {
                "id": "method_adaptogen_nourish",
                "title": "Adaptogenic Botanical Modulation",
                "summary": "Support overworked adrenal glands with clinically studied herbal adaptogens.",
                "protocol": "KSM-66 Ashwagandha (300mg) or Holy Basil (Tulsi) infusion in warm oat milk with nutmeg.",
                "timing": "Late Afternoon or Evening",
                "benefits": "Reduces circulating cortisol levels by up to 27% under chronic pressure."
            },
            {
                "id": "method_digital_micro_breaks",
                "title": "Micro-Breaks & Sensory Fasting",
                "summary": "Step away from screen stimuli for 5 uninterrupted minutes every 90 minutes.",
                "protocol": "Close eyes, look at the distant horizon, relax jaw and shoulders, and listen to ambient sound.",
                "timing": "11 AM, 2 PM, 4 PM",
                "benefits": "Prevents sensory overload and mental burnout."
            }
        ],
        "daily_activities": [
            {
                "id": "act_stress_breath",
                "title": "4-7-8 Vagus Breathing (3 rounds)",
                "description": "4 cycles of 4s in, 7s hold, 8s slow exhalation",
                "target": 3,
                "unit": "rounds",
                "category": "breathwork",
                "icon": "HeartPulse",
                "completed": 2,
                "done": False
            },
            {
                "id": "act_stress_journal",
                "title": "10 min Cognitive Decompression Journal",
                "description": "Brain dump worries and tasks to unburden subconscious mind",
                "target": 10,
                "unit": "min",
                "category": "journaling",
                "icon": "Brain",
                "completed": 10,
                "done": True
            },
            {
                "id": "act_stress_adaptogen",
                "title": "Adaptogenic Tonic (Ashwagandha / Tulsi)",
                "description": "Nourish adrenal pathways with warm calming herbal tea",
                "target": 1,
                "unit": "tonic",
                "category": "drink",
                "icon": "Coffee",
                "completed": 1,
                "done": True
            },
            {
                "id": "act_stress_pause",
                "title": "3 x 5-min Screen-Free Sensory Breaks",
                "description": "Eyes closed, shoulders down, jaw unclenched",
                "target": 3,
                "unit": "breaks",
                "category": "microbreak",
                "icon": "Zap",
                "completed": 2,
                "done": False
            },
            {
                "id": "act_stress_walk",
                "title": "20 min Nature Walk without Headphones",
                "description": "Pure sensory grounding walk without calls or audiobooks",
                "target": 20,
                "unit": "min",
                "category": "movement",
                "icon": "Footprints",
                "completed": 20,
                "done": True
            }
        ],
        "tracking_metrics": [
            {
                "key": "stress_level",
                "label": "Daily Stress Level (Lower is Better)",
                "unit": "/10",
                "default_value": 4,
                "min": 1,
                "max": 10,
                "step": 1,
                "help_text": "1 = Zen & completely calm, 10 = Severe acute stress/overwhelm."
            },
            {
                "key": "calmness_rating",
                "label": "Mental Calmness & Equanimity",
                "unit": "/10",
                "default_value": 8,
                "min": 1,
                "max": 10,
                "step": 1,
                "help_text": "Your ability to stay centered and respond rather than react today."
            },
            {
                "key": "muscle_tension",
                "label": "Physical Relaxation (Neck/Jaw/Shoulders)",
                "unit": "/10",
                "default_value": 7,
                "min": 1,
                "max": 10,
                "step": 1,
                "help_text": "1 = Extreme physical tension/clenching, 10 = Loose, relaxed muscles."
            }
        ],
        "recommendations": [
            {
                "type": "coaching",
                "title": "Drop Your Shoulders Now",
                "content": "Check right now: are your shoulders hitched up to your ears? Are you clenching your teeth? Exhale deeply and drop them 2 inches.",
                "tag": "Physical Check"
            },
            {
                "type": "routine",
                "title": "The 'No Phone First 30 Min' Rule",
                "content": "Checking email or social media right upon waking floods your brain with dopamine and stress triggers. Reclaim your first 30 minutes.",
                "tag": "Digital Hygiene"
            },
            {
                "type": "nutrition",
                "title": "Chamomile & L-Theanine",
                "content": "L-Theanine from green tea or supplements stimulates calming alpha brain waves without causing drowsiness.",
                "tag": "Calm Nutrients"
            }
        ]
    }
}

class GoalsSelectRequest(BaseModel):
    user_id: str
    goal_ids: List[str]
    subcategories: Optional[Dict[str, List[str]]] = None
    questionnaire_responses: Optional[Dict[str, Any]] = None

class GoalActivityToggleRequest(BaseModel):
    user_id: str
    activity_id: str
    completed: Optional[float] = None
    done: Optional[bool] = None

class GoalMetricLogRequest(BaseModel):
    user_id: str
    metric_key: str
    metric_value: float
    notes: Optional[str] = ""

@router.get("")
def list_goals():
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM wellness_goals;")
    rows = cursor.fetchall()
    conn.close()
    return [dict(r) for r in rows]

@router.get("/catalog")
def get_catalog():
    canonical_ids = ["goal_weight", "goal_skin", "goal_energy", "goal_digest", "goal_overall", "goal_mental"]
    canonical_goals = [GOALS_CATALOG[gid] for gid in canonical_ids if gid in GOALS_CATALOG]
    return {
        "status": "success",
        "count": len(canonical_goals),
        "goals": canonical_goals
    }

@router.get("/{goal_id}/methods")
def get_goal_methods(goal_id: str):
    goal = GOALS_CATALOG.get(goal_id)
    if not goal:
        goal = GOALS_CATALOG["goal_weight"]
    return {
        "status": "success",
        "goal": goal
    }

@router.get("/user/{user_id}")
def get_user_goals(user_id: str):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
    SELECT g.* FROM wellness_goals g
    JOIN user_wellness_goals ug ON g.id = ug.goal_id
    WHERE ug.user_id = ?;
    """, (user_id,))
    rows = cursor.fetchall()
    conn.close()
    
    selected_goals = [dict(r) for r in rows]
    # If user has no goals selected in DB, return empty list (no auto-defaults)
    if not selected_goals:
        return []
    
    # Enrich with full methods catalog
    enriched = []
    for g in selected_goals:
        gid = g.get("id")
        if gid in GOALS_CATALOG:
            enriched.append(GOALS_CATALOG[gid])
        else:
            enriched.append(g)
    return enriched

def compute_clinical_bmi(w, h):
    if not w or not h or w <= 0 or h <= 0:
        return None
    return round(w / ((h / 100.0) ** 2), 1)

def compute_clinical_bmr(w, h, age, gender):
    if not w or not h or w <= 0 or h <= 0:
        return None
    age_val = age or 30
    g = (gender or "Male").lower()
    if "female" in g or g == "f":
        return round(10.0 * w + 6.25 * h - 5.0 * age_val - 161.0, 1)
    elif "male" in g or g == "m":
        return round(10.0 * w + 6.25 * h - 5.0 * age_val + 5.0, 1)
    else:
        return round(10.0 * w + 6.25 * h - 5.0 * age_val - 78.0, 1)

@router.post("/select")
def select_goals(req: GoalsSelectRequest):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM user_wellness_goals WHERE user_id = ?;", (req.user_id,))
    cursor.execute("DELETE FROM customer_wellness_selections WHERE user_id = ?;", (req.user_id,))
    
    CATEGORY_MAP = {
        'goal_fitness': 'goal_energy',
        'goal_digestive': 'goal_digest',
        'goal_sleep': 'goal_overall',
        'goal_stress': 'goal_mental',
    }
    for idx, gid in enumerate(req.goal_ids):
        cat_id = CATEGORY_MAP.get(gid, gid)
        cursor.execute("INSERT OR IGNORE INTO user_wellness_goals (user_id, goal_id) VALUES (?, ?);", (req.user_id, gid))
        cursor.execute("""
        INSERT OR IGNORE INTO customer_wellness_selections (id, user_id, category_id, is_primary)
        VALUES (?, ?, ?, ?);
        """, (f"sel_{req.user_id}_{cat_id}", req.user_id, cat_id, 1 if idx == 0 else 0))

    # Persist category subcategories and personalized questionnaire responses if provided
    if req.subcategories or req.questionnaire_responses:
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS user_wellness_questionnaires (
            user_id TEXT PRIMARY KEY,
            subcategories_json TEXT,
            responses_json TEXT,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        """)
        sub_json = json.dumps(req.subcategories or {})
        resp_json = json.dumps(req.questionnaire_responses or {})
        cursor.execute("""
        INSERT INTO user_wellness_questionnaires (user_id, subcategories_json, responses_json)
        VALUES (?, ?, ?)
        ON CONFLICT(user_id) DO UPDATE SET
            subcategories_json = excluded.subcategories_json,
            responses_json = excluded.responses_json,
            updated_at = CURRENT_TIMESTAMP;
        """, (req.user_id, sub_json, resp_json))

        # Store individual question responses in customer_wellness_responses table
        cursor.execute("DELETE FROM customer_wellness_responses WHERE user_id = ?;", (req.user_id,))
        for raw_cat, cat_resp in (req.questionnaire_responses or {}).items():
            cat_id = CATEGORY_MAP.get(raw_cat, raw_cat)
            if isinstance(cat_resp, dict):
                for q_key, q_val in cat_resp.items():
                    val_str = str(q_val)
                    q_label = q_key.replace('_', ' ').title()
                    is_conf = 1 if cat_id == 'goal_mental' else 0
                    cursor.execute("""
                    INSERT INTO customer_wellness_responses (id, user_id, category_id, question_key, question_label, response_value, response_text, is_confidential)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?);
                    """, (f"resp_{req.user_id}_{cat_id}_{q_key}", req.user_id, cat_id, q_key, q_label, val_str, val_str, is_conf))

        # If weight management responses provided weight & height, compute BMI, BMR and sync
        weight_resp = (req.questionnaire_responses or {}).get("goal_weight", {})
        if weight_resp:
            cursor.execute("SELECT age, gender FROM users WHERE id = ?;", (req.user_id,))
            u_info = cursor.fetchone()
            u_age = u_info[0] if u_info else 30
            u_gender = u_info[1] if u_info else "Male"

            w = None
            h = None
            target_w = None
            try:
                if "weight_kg" in weight_resp and weight_resp["weight_kg"]:
                    w = float(weight_resp["weight_kg"])
                if "height_cm" in weight_resp and weight_resp["height_cm"]:
                    h = float(weight_resp["height_cm"])
                if "target_weight_kg" in weight_resp and weight_resp["target_weight_kg"]:
                    target_w = float(weight_resp["target_weight_kg"])
                elif w:
                    target_w = round(w - 4.5, 1)
            except Exception:
                pass

            if w:
                bmi_val = compute_clinical_bmi(w, h or 172.0)
                bmr_val = compute_clinical_bmr(w, h or 172.0, u_age, u_gender)
                diff_val = round(w - (target_w or w), 1)

                cursor.execute("""
                UPDATE user_profiles
                SET current_weight_kg = ?, 
                    height_cm = COALESCE(?, height_cm),
                    target_weight_kg = COALESCE(?, target_weight_kg),
                    bmi = COALESCE(?, bmi),
                    bmr = COALESCE(?, bmr),
                    difference_kg = COALESCE(?, difference_kg)
                WHERE user_id = ?;
                """, (w, h, target_w, bmi_val, bmr_val, diff_val, req.user_id))

                # Insert dated measurement
                today_str = str(date.today())
                cursor.execute("""
                INSERT INTO weight_measurements (id, user_id, recorded_date, weight_kg, height_cm, bmi, bmr, difference_kg, notes)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Updated from wellness goals assessment')
                ON CONFLICT(id) DO UPDATE SET
                    weight_kg = excluded.weight_kg,
                    height_cm = excluded.height_cm,
                    bmi = excluded.bmi,
                    bmr = excluded.bmr,
                    difference_kg = excluded.difference_kg;
                """, (f"wm_{req.user_id}_{today_str}", req.user_id, today_str, w, h or 172.0, bmi_val, bmr_val, diff_val))

        # Log customer activity
        cursor.execute("""
        INSERT INTO customer_activity_logs (user_id, activity_type, description, new_value)
        VALUES (?, 'WELLNESS_REQUIREMENTS_UPDATE', 'Customer updated wellness requirements and category assessment answers.', ?);
        """, (req.user_id, json.dumps(req.goal_ids)))

    conn.commit()
    conn.close()
    return {
        "status": "success",
        "user_id": req.user_id,
        "selected_count": len(req.goal_ids),
        "selected_goals": req.goal_ids,
        "subcategories": req.subcategories,
        "questionnaire_responses": req.questionnaire_responses
    }

@router.get("/user/{user_id}/questionnaire")
def get_user_questionnaire(user_id: str):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS user_wellness_questionnaires (
        user_id TEXT PRIMARY KEY,
        subcategories_json TEXT,
        responses_json TEXT,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """)
    cursor.execute("SELECT subcategories_json, responses_json FROM user_wellness_questionnaires WHERE user_id = ?;", (user_id,))
    row = cursor.fetchone()
    conn.close()
    if row:
        try:
            subs = json.loads(row[0]) if row[0] else {}
        except Exception:
            subs = {}
        try:
            resps = json.loads(row[1]) if row[1] else {}
        except Exception:
            resps = {}
        return {"status": "success", "user_id": user_id, "subcategories": subs, "questionnaire_responses": resps}
    return {"status": "success", "user_id": user_id, "subcategories": {}, "questionnaire_responses": {}}

@router.post("/{goal_id}/activity/toggle")
def toggle_activity(goal_id: str, req: GoalActivityToggleRequest):
    conn = get_connection()
    cursor = conn.cursor()
    
    # Ensure activity logs table exists
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS user_goal_activity_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT NOT NULL,
        goal_id TEXT NOT NULL,
        activity_id TEXT NOT NULL,
        completed REAL DEFAULT 0,
        done BOOLEAN DEFAULT 0,
        log_date TEXT NOT NULL,
        UNIQUE(user_id, goal_id, activity_id, log_date)
    );
    """)
    
    today_str = str(date.today())
    cursor.execute("""
    INSERT INTO user_goal_activity_logs (user_id, goal_id, activity_id, completed, done, log_date)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(user_id, goal_id, activity_id, log_date)
    DO UPDATE SET
        done = CASE WHEN ? IS NOT NULL THEN ? ELSE NOT done END,
        completed = CASE WHEN ? IS NOT NULL THEN ? ELSE completed END;
    """, (
        req.user_id, goal_id, req.activity_id,
        req.completed or 1.0, 1 if req.done else 0, today_str,
        1 if req.done is not None else None, 1 if req.done else 0,
        req.completed, req.completed or 1.0
    ))
    conn.commit()
    conn.close()
    return {"status": "success", "goal_id": goal_id, "activity_id": req.activity_id}

@router.post("/{goal_id}/metric/log")
def log_metric(goal_id: str, req: GoalMetricLogRequest):
    conn = get_connection()
    cursor = conn.cursor()
    
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS user_goal_metric_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT NOT NULL,
        goal_id TEXT NOT NULL,
        metric_key TEXT NOT NULL,
        metric_value REAL NOT NULL,
        notes TEXT DEFAULT '',
        log_date TEXT NOT NULL
    );
    """)
    
    today_str = str(date.today())
    cursor.execute("""
    INSERT INTO user_goal_metric_logs (user_id, goal_id, metric_key, metric_value, notes, log_date)
    VALUES (?, ?, ?, ?, ?, ?);
    """, (req.user_id, goal_id, req.metric_key, req.metric_value, req.notes or '', today_str))
    conn.commit()
    conn.close()
    return {"status": "success", "goal_id": goal_id, "metric_key": req.metric_key, "value": req.metric_value}

@router.get("/user/{user_id}/progress")
def get_user_goals_progress(user_id: str):
    conn = get_connection()
    cursor = conn.cursor()
    
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS user_goal_activity_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT NOT NULL,
        goal_id TEXT NOT NULL,
        activity_id TEXT NOT NULL,
        completed REAL DEFAULT 0,
        done BOOLEAN DEFAULT 0,
        log_date TEXT NOT NULL,
        UNIQUE(user_id, goal_id, activity_id, log_date)
    );
    """)
    
    cursor.execute("SELECT goal_id FROM user_wellness_goals WHERE user_id = ?;", (user_id,))
    rows = cursor.fetchall()
    selected_ids = [r["goal_id"] for r in rows]
    if not selected_ids:
        selected_ids = ["goal_weight", "goal_skin", "goal_energy"]
        
    today_str = str(date.today())
    cursor.execute("SELECT * FROM user_goal_activity_logs WHERE user_id = ? AND log_date = ?;", (user_id, today_str))
    act_rows = cursor.fetchall()
    conn.close()
    
    done_dict = {f"{r['goal_id']}_{r['activity_id']}": bool(r['done']) for r in act_rows}
    
    goals_progress = []
    for gid in selected_ids:
        g = GOALS_CATALOG.get(gid)
        if not g:
            continue
        total_acts = len(g["daily_activities"])
        completed_acts = 0
        acts_copy = []
        for a in g["daily_activities"]:
            key = f"{gid}_{a['id']}"
            is_done = done_dict.get(key, a.get("done", False))
            if is_done:
                completed_acts += 1
            acts_copy.append({**a, "done": is_done})
            
        score = int((completed_acts / total_acts) * 100) if total_acts > 0 else 0
        goals_progress.append({
            "id": gid,
            "title": g["title"],
            "name": g["name"],
            "category": g["category"],
            "icon": g["icon"],
            "bg_color": g["bg_color"],
            "icon_color": g["icon_color"],
            "total_activities": total_acts,
            "completed_activities": completed_acts,
            "score": score,
            "activities": acts_copy
        })
        
    return {
        "status": "success",
        "user_id": user_id,
        "goals_progress": goals_progress
    }

# Aliases for backward compatibility
GOALS_CATALOG["goal_stress"] = GOALS_CATALOG["goal_mental"]
GOALS_CATALOG["goal_fitness"] = GOALS_CATALOG["goal_energy"]
GOALS_CATALOG["goal_sleep"] = GOALS_CATALOG["goal_overall"]


class WellnessAssessmentRequest(BaseModel):
    user_id: str
    overall_wellness_rating: int
    overall_wellness_label: str
    previous_nutrition_experience: str
    zoom_meeting_slot: str


@router.post("/assessment")
def save_wellness_assessment(req: WellnessAssessmentRequest):
    from fastapi import HTTPException

    if req.overall_wellness_rating < 1 or req.overall_wellness_rating > 5:
        raise HTTPException(status_code=400, detail="Overall wellness rating must be between 1 and 5.")
    if not req.previous_nutrition_experience or not req.previous_nutrition_experience.strip():
        raise HTTPException(status_code=400, detail="Please describe your previous nutrition experience.")
    if not req.zoom_meeting_slot or not req.zoom_meeting_slot.strip():
        raise HTTPException(status_code=400, detail="Please select a preferred Zoom meeting time slot.")

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS customer_wellness_assessments (
        user_id TEXT PRIMARY KEY,
        overall_wellness_rating INTEGER NOT NULL,
        overall_wellness_label TEXT NOT NULL,
        previous_nutrition_experience TEXT NOT NULL,
        zoom_meeting_slot TEXT NOT NULL,
        submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    """)

    exp_text = req.previous_nutrition_experience.strip()
    slot_text = req.zoom_meeting_slot.strip()
    rating_label = req.overall_wellness_label.strip()

    cursor.execute("SELECT id FROM users WHERE id = ?;", (req.user_id,))
    user_exists = cursor.fetchone() is not None

    if user_exists:
        cursor.execute("""
        INSERT INTO customer_wellness_assessments (
            user_id, overall_wellness_rating, overall_wellness_label,
            previous_nutrition_experience, zoom_meeting_slot
        )
        VALUES (?, ?, ?, ?, ?)
        ON CONFLICT(user_id) DO UPDATE SET
            overall_wellness_rating = excluded.overall_wellness_rating,
            overall_wellness_label = excluded.overall_wellness_label,
            previous_nutrition_experience = excluded.previous_nutrition_experience,
            zoom_meeting_slot = excluded.zoom_meeting_slot,
            updated_at = CURRENT_TIMESTAMP;
        """, (req.user_id, req.overall_wellness_rating, rating_label, exp_text, slot_text))

        # Sync into customer_wellness_responses so Admin Dashboard 360 profile displays it
        assessment_items = [
            ("overall_wellness_rating", "Current Overall Body Wellness Rating", f"{req.overall_wellness_rating} / 5 ({rating_label})"),
            ("previous_nutrition_experience", "Previous Nutrition / Diet Plans & Products", exp_text),
            ("zoom_meeting_slot", "One-to-One Personalization Zoom Meeting Slot", slot_text),
        ]
        for q_key, q_label, q_val in assessment_items:
            cursor.execute("""
            INSERT INTO customer_wellness_responses (
                id, user_id, category_id, question_key, question_label,
                response_value, response_text, is_confidential
            )
            VALUES (?, ?, 'goal_overall', ?, ?, ?, ?, 0)
            ON CONFLICT(id) DO UPDATE SET
                response_value = excluded.response_value,
                response_text = excluded.response_text,
                updated_at = CURRENT_TIMESTAMP;
            """, (f"resp_{req.user_id}_assessment_{q_key}", req.user_id, q_key, q_label, q_val, q_val))

        try:
            cursor.execute("""
            INSERT INTO customer_activity_logs (user_id, activity_type, description, new_value)
            VALUES (?, 'WELLNESS_ASSESSMENT_SUBMITTED', 'Customer completed Wellness Assessment & Personalization Questions.', ?);
            """, (req.user_id, json.dumps({
                "overall_wellness_rating": req.overall_wellness_rating,
                "overall_wellness_label": rating_label,
                "previous_nutrition_experience": exp_text,
                "zoom_meeting_slot": slot_text,
            })))
        except Exception:
            pass

        conn.commit()
    conn.close()

    return {
        "status": "success",
        "user_id": req.user_id,
        "assessment": {
            "overall_wellness_rating": req.overall_wellness_rating,
            "overall_wellness_label": rating_label,
            "previous_nutrition_experience": exp_text,
            "zoom_meeting_slot": slot_text,
        }
    }


@router.get("/user/{user_id}/assessment")
def get_wellness_assessment(user_id: str):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS customer_wellness_assessments (
        user_id TEXT PRIMARY KEY,
        overall_wellness_rating INTEGER NOT NULL,
        overall_wellness_label TEXT NOT NULL,
        previous_nutrition_experience TEXT NOT NULL,
        zoom_meeting_slot TEXT NOT NULL,
        submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    """)
    cursor.execute("""
    SELECT overall_wellness_rating, overall_wellness_label, previous_nutrition_experience, zoom_meeting_slot, submitted_at, updated_at
    FROM customer_wellness_assessments
    WHERE user_id = ?;
    """, (user_id,))
    row = cursor.fetchone()
    conn.close()
    if row:
        return {
            "status": "success",
            "user_id": user_id,
            "assessment": {
                "overall_wellness_rating": row[0],
                "overall_wellness_label": row[1],
                "previous_nutrition_experience": row[2],
                "zoom_meeting_slot": row[3],
                "submitted_at": row[4],
                "updated_at": row[5],
            }
        }
    return {"status": "success", "user_id": user_id, "assessment": None}
