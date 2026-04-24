import google.generativeai as genai
from configs.settings import settings
from fastapi import HTTPException
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
parent_dir = os.path.dirname(BASE_DIR)

genai.configure(api_key=settings.GEMINI_KEY)

model = genai.GenerativeModel(settings.GEMINI_MODEL)

def get_gemini_response(prompt: str) -> str:
    try:
        response = model.generate_content(
            contents=[prompt]
        )
        return response.text
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gemini API error: {e}")