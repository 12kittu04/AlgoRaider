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

from firebase_admin import firestore

def get_gemini_response(prompt: str, conversation_id: str) -> str:
    try:
        # 1. Get the answer from Gemini
        response = model.generate_content(contents=[prompt])
        answer = response.text

        # 2. Connect to that empty Firestore screen
        db = firestore.client()
        
        # 3. This line creates the 'collection' and 'document' automatically!
        # It's like telling Python: "If the shelf isn't there, build it."
        doc_ref = db.collection("conversations").document(conversation_id)
        
        # 4. Save the chat
        doc_ref.set({
            "last_message": answer,
            "history": firestore.ArrayUnion([
                {"role": "user", "content": prompt},
                {"role": "tutor", "content": answer}
            ])
        }, merge=True)

        return answer

    except Exception as e:
        print(f"Error: {e}")
        return "I'm having trouble connecting to my algorithmic brain."
