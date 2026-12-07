
import json
from urllib.request import urlopen

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from config import settings
from ai.gemini_client import generate_ai_response
from routes.review_routes import router as review_router


# =====================================
# INITIALIZE FASTAPI APPLICATION
# =====================================

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="AI Powered Multi-Language Code Reviewer"
)


# =====================================
# CORS CONFIGURATION
# =====================================

origins = [
    "https://codesense-frontend-tau.vercel.app",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =====================================
# REGISTER API ROUTES
# =====================================

app.include_router(review_router)


# =====================================
# HOME ROUTE
# =====================================

@app.get("/")
async def home():
    return {
        "message": "Welcome to AI Code Reviewer",
        "status": "Running",
        "version": settings.APP_VERSION
    }


# =====================================
# HEALTH CHECK
# =====================================

@app.get("/health")
async def health_check():
    return {
        "status": "Healthy",
        "application": settings.APP_NAME
    }


# =====================================
# TEMPORARY OUTBOUND IP DIAGNOSTIC
# =====================================

@app.get("/debug/egress")
def check_egress():
    try:
        with urlopen("https://ipinfo.io/json", timeout=10) as response:
            data = json.loads(response.read().decode("utf-8"))

        return {
            "ip": data.get("ip"),
            "city": data.get("city"),
            "region": data.get("region"),
            "country": data.get("country"),
            "org": data.get("org")
        }

    except Exception as exc:
        print(f"IP location check failed: {exc}")

        raise HTTPException(
            status_code=502,
            detail=f"IP location check failed: {exc}"
        )


# =====================================
# GEMINI CONNECTION TEST
# =====================================

@app.get("/api/v1/ai/test")
async def test_gemini():
    try:
        response = await generate_ai_response(
            "Reply with: Gemini AI connection successful!"
        )

        return {
            "status": "success",
            "gemini_response": response
        }

    except Exception as exc:
        print(f"Gemini connection error: {exc}")

        raise HTTPException(
            status_code=502,
            detail="Gemini AI connection failed."
        )
