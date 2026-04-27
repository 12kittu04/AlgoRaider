from groq import Groq
from configs.settings import settings
from fastapi import HTTPException
from firebase_admin import firestore
import os

client = Groq(api_key=settings.GEMINI_KEY)

SYSTEM_INSTRUCTION = (
    "You are the AlgoRaider Tutor. You only teach computer science algorithms. "
    "If a user asks about non-algorithm topics, politely decline and redirect them. "
    "Use the Socratic method: ask questions to lead the user to the answer. "
    "Always use LaTeX for math, like $O(n \\log n)$."
)

def get_gemini_response(prompt: str, conversation_id: str) -> str:
    try:
        response = client.chat.completions.create(
            model=settings.GEMINI_MODEL,
            messages=[
                {"role": "system", "content": SYSTEM_INSTRUCTION},
                {"role": "user", "content": prompt}
            ]
        )
        answer = response.choices[0].message.content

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