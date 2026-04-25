import google.generativeai as genai
from configs.settings import settings
from fastapi import HTTPException
from firebase_admin import firestore
import os

# 1. Setup the Brain (Gemini)
genai.configure(api_key=settings.GEMINI_KEY)

# We add the "Tutor Persona" here so it never hallucinates about the weather
SYSTEM_INSTRUCTION = (
    "You are the AlgoRaider Tutor. You only teach computer science algorithms. "
    "If a user asks about non-algorithm topics, politely decline and redirect them. "
    "Use the Socratic method: ask questions to lead the user to the answer. "
    "Always use LaTeX for math, like $O(n \log n)$."
)

model = genai.GenerativeModel(
    model_name=settings.GEMINI_MODEL,
    system_instruction=SYSTEM_INSTRUCTION
)

def get_gemini_response(prompt: str, conversation_id: str) -> str:
    try:
        # 2. Get the answer from Gemini
        # We start a chat to keep it conversational
        chat = model.start_chat(history=[])
        response = chat.send_message(prompt)
        answer = response.text

        # 3. Save to the "Shelf" (Firestore)
        db = firestore.client()
        doc_ref = db.collection("conversations").document(conversation_id)
        
        doc_ref.set({
            "last_updated": firestore.SERVER_TIMESTAMP,
            "history": firestore.ArrayUnion([
                {"role": "user", "content": prompt},
                {"role": "tutor", "content": answer}
            ])
        }, merge=True)

        return answer

    except Exception as e:
        print(f"Error in Gemini Service: {e}")
        raise HTTPException(status_code=500, detail="The Tutor is temporarily unavailable.")
