from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from groq import Groq
from dotenv import load_dotenv
import joblib
import numpy as np
import os
import json


# =========================================================
# EDUVIGIL AI - FASTAPI BACKEND
# =========================================================

load_dotenv()

app = FastAPI(
    title="EDUVIGIL AI API",
    version="2.0.0"
)


# =========================================================
# CORS
# =========================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =========================================================
# GROQ AI
# =========================================================

GROQ_API_KEY = os.getenv("GROQ_API_KEY")

groq_client = None

if GROQ_API_KEY:
    groq_client = Groq(
        api_key=GROQ_API_KEY
    )
    print("✅ Groq AI client loaded")
else:
    print("⚠️ GROQ_API_KEY not found")
    print("⚠️ AI Assistant will not work until the API key is configured.")


# =========================================================
# LOAD TRAINED ML MODEL
# =========================================================

MODEL_PATH = os.path.expanduser(
    "~/EDUVIGIL-AI/ml/dropout_model.pkl"
)

try:
    model = joblib.load(MODEL_PATH)

    print("✅ EDUVIGIL Random Forest model loaded")
    print(f"✅ Model: {type(model).__name__}")
    print(f"✅ Features: {model.n_features_in_}")

except Exception as error:

    print("❌ Could not load ML model")
    print(error)

    model = None


# =========================================================
# STUDENT INPUT MODEL
# =========================================================

class StudentData(BaseModel):

    attendance: float
    gpa: float
    failed_subjects: int
    assignment_completion: float
    engagement_score: float


# =========================================================
# CHAT INPUT MODEL
# =========================================================

class ChatRequest(BaseModel):

    message: str

    students: list = []


# =========================================================
# ROOT
# =========================================================

@app.get("/")
def root():

    return {
        "system": "EDUVIGIL AI",
        "status": "online",
        "version": "2.0.0",
        "groq_enabled": groq_client is not None,
        "ml_model_loaded": model is not None
    }


# =========================================================
# HEALTH CHECK
# =========================================================

@app.get("/health")
def health():

    return {
        "status": "healthy",
        "model": "RandomForestClassifier",
        "model_loaded": model is not None,
        "groq_enabled": groq_client is not None
    }


# =========================================================
# DROPOUT PREDICTION
# =========================================================

@app.post("/predict")
def predict(data: StudentData):

    if model is None:

        return {
            "error": "ML model is not loaded."
        }


    # -----------------------------------------------------
    # Prepare features
    # IMPORTANT:
    # Must match training feature order
    # -----------------------------------------------------

    features = np.array([[
        data.attendance,
        data.gpa,
        data.failed_subjects,
        data.assignment_completion,
        data.engagement_score
    ]])


    # -----------------------------------------------------
    # ML prediction
    # -----------------------------------------------------

    prediction = model.predict(features)[0]

    probabilities = model.predict_proba(features)[0]


    # Class 1 = At Risk
    risk_score = float(
        probabilities[1] * 100
    )


    # -----------------------------------------------------
    # Risk level
    # -----------------------------------------------------

    if risk_score >= 70:

        risk_level = "High"

    elif risk_score >= 40:

        risk_level = "Medium"

    else:

        risk_level = "Low"


    # -----------------------------------------------------
    # Prediction text
    # -----------------------------------------------------

    prediction_text = (
        "At Risk"
        if prediction == 1
        else "Not At Risk"
    )


    # =====================================================
    # RISK FACTORS
    # =====================================================

    risk_factors = []


    if data.attendance < 75:

        risk_factors.append(
            "Low attendance"
        )


    if data.gpa < 6.0:

        risk_factors.append(
            "Low GPA"
        )


    if data.failed_subjects > 0:

        risk_factors.append(
            "Failed subjects"
        )


    if data.assignment_completion < 70:

        risk_factors.append(
            "Low assignment completion"
        )


    if data.engagement_score < 60:

        risk_factors.append(
            "Low student engagement"
        )


    # =====================================================
    # COUNSELING RECOMMENDATIONS
    # =====================================================

    recommendations = []


    if data.attendance < 75:

        recommendations.append(
            "Schedule an attendance improvement plan."
        )


    if data.gpa < 6.0:

        recommendations.append(
            "Provide academic support and subject mentoring."
        )


    if data.failed_subjects > 0:

        recommendations.append(
            "Arrange remedial classes for failed subjects."
        )


    if data.assignment_completion < 70:

        recommendations.append(
            "Monitor assignment completion weekly."
        )


    if data.engagement_score < 60:

        recommendations.append(
            "Schedule a counselor meeting to identify engagement barriers."
        )


    if not recommendations:

        recommendations.append(
            "Continue regular academic monitoring."
        )


    # =====================================================
    # FINAL RESPONSE
    # =====================================================

    return {

        "risk_score": round(
            risk_score,
            2
        ),

        "risk_level": risk_level,

        "prediction": prediction_text,

        "risk_factors": risk_factors,

        "recommendations": recommendations
    }


# =========================================================
# GROQ AI ASSISTANT
# =========================================================

@app.post("/chat")
def chat(data: ChatRequest):

    # -----------------------------------------------------
    # Check Groq
    # -----------------------------------------------------

    if groq_client is None:

        return {
            "reply": (
                "Groq AI is not configured. "
                "Please check your GROQ_API_KEY in the backend .env file."
            )
        }


    # -----------------------------------------------------
    # Prepare student information
    # -----------------------------------------------------

    students = data.students or []


    # Limit context to avoid unnecessarily huge requests
    students_for_ai = students[:100]


    student_context = json.dumps(
        students_for_ai,
        indent=2
    )


    # -----------------------------------------------------
    # EDUVIGIL AI SYSTEM PROMPT
    # -----------------------------------------------------

    system_prompt = """
You are EDUVIGIL AI, an intelligent counselor assistant
for a college student early-warning and intervention system.

Your job is to help counselors understand student academic
risk and decide appropriate interventions.

You have access to student data supplied by the EDUVIGIL
dashboard.

Analyze the available information carefully.

Important principles:

1. Never claim that a student will definitely drop out.
2. Treat the risk score as a prediction, not a certainty.
3. Identify the strongest warning signals.
4. Recommend practical counselor interventions.
5. Prioritize high-risk students when appropriate.
6. Explain recommendations clearly.
7. Do not invent student information.
8. If the requested information is not available, say so.
9. Protect student privacy and avoid unnecessary personal details.
10. Keep responses concise but useful for a counselor.

Available student fields may include:

- name
- id
- department
- year
- attendance
- gpa
- failed_subjects
- assignment_completion
- engagement_score
- risk
- level
- factor

You are not a replacement for a human counselor.
Your role is to support counselor decision-making.
"""


    # -----------------------------------------------------
    # User prompt
    # -----------------------------------------------------

    user_prompt = f"""
CURRENT EDUVIGIL STUDENT DATA:

{student_context}


COUNSELOR QUESTION:

{data.message}


Analyze the student data above and answer the counselor's
question using only the available information.
"""


    # -----------------------------------------------------
    # Call Groq
    # -----------------------------------------------------

    try:

        completion = groq_client.chat.completions.create(

            model="llama-3.3-70b-versatile",

            messages=[

                {
                    "role": "system",
                    "content": system_prompt
                },

                {
                    "role": "user",
                    "content": user_prompt
                }

            ],

            temperature=0.3,

            max_tokens=700
        )


        reply = completion.choices[0].message.content


        return {
            "reply": reply
        }


    except Exception as error:

        print("❌ Groq API error:")
        print(error)


        return {

            "reply": (
                "I couldn't connect to the Groq AI service "
                "right now. Please check your API configuration "
                "and backend connection."
            )

        }


# =========================================================
# END
# =========================================================