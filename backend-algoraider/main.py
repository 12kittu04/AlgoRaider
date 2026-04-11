from fastapi import FastAPI
from firebase_admin import initialize_app, credentials
import google.generativeai as genai
import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# Initialize Firebase Admin SDK (you need to set up credentials)
# cred = credentials.Certificate("path/to/serviceAccountKey.json")
# initialize_app(cred)

# Configure Gemini API (set your API key)
# genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

app = FastAPI(title="AlgoRaider Backend", version="1.0.0")

@app.get("/")
async def root():
    return {"message": "Welcome to AlgoRaider Backend"}

# Placeholder for future endpoints
# @app.post("/chat")
# @app.post("/quiz")