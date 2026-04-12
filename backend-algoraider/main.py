from fastapi import FastAPI
from firebase_admin import initialize_app, credentials
import google.generativeai as genai
import os
from dotenv import load_dotenv
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
from configs.settings import settings

# Load environment variables from .env file
load_dotenv()

# Initialize Firebase Admin SDK (you need to set up credentials)
# cred = credentials.Certificate("path/to/serviceAccountKey.json")
# initialize_app(cred)

# Configure Gemini API (set your API key)
# genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

app = FastAPI(title="AlgoRaider Backend", version="1.0.0", debug=settings.DEBUG_MODE)


# Set up CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root():
    return {"message": "Welcome to AlgoRaider Backend"}

if(__name__ == "__main__"):
    uvicorn.run(app, host=settings.HOST, port=settings.PORT_NUMBER)
# Placeholder for future endpoints
# @app.post("/chat")
# @app.post("/quiz")