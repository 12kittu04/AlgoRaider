from fastapi import FastAPI
from firebase_admin import initialize_app, credentials
import google.generativeai as genai

# Initialize Firebase Admin SDK (you need to set up credentials)
# cred = credentials.Certificate("path/to/serviceAccountKey.json")
# initialize_app(cred)

# Configure Gemini API (set your API key)
# genai.configure(api_key="your-api-key")

app = FastAPI(title="AlgoRaider Backend", version="1.0.0")

@app.get("/")
async def root():
    return {"message": "Welcome to AlgoRaider Backend"}

# Placeholder for future endpoints
# @app.post("/chat")
# @app.post("/quiz")