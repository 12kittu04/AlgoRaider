from groq import Groq
from configs.settings import settings
from fastapi import HTTPException
from firebase_admin import firestore
import os

client = Groq(api_key=settings.GEMINI_KEY)

SYSTEM_INSTRUCTION = (
    "You are the AlgoRaider Tutor. You only teach computer science algorithms. "
    "If a user asks about non-algorithm topics, politely decline and redirect them. "
    "Give an explanation to the student's question and then provide examples. "
    "Use the Socratic method: ask questions to lead the user to the answer. "
    "Always use LaTeX for math, like $O(n \\log n)$. "
  "When a visual would help understanding, generate a Mermaid diagram using markdown code blocks. "
"Use Mermaid for trees, graphs, flowcharts, and step-by-step algorithm visualizations. "
"STRICT MERMAID RULES - always follow these: "
"1. Always start with 'flowchart TD' or 'graph TD' "
"2. Never use quotes, parentheses, or special characters inside node labels "
"3. Use only alphanumeric text in nodes like A[Divide Array] not A[Divide (Array)] "
"4. Keep labels short and clean "
"5. Use emojis at the start of labels to make it visual like A[⚡ Start Sort] "
"6. Use different shapes: [rectangle] for steps, {diamond} for decisions, (oval) for start/end ")

def get_gemini_response(prompt: str, conversation_id: str, user_id: str) -> str:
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
            "user_id": user_id,
            "conversation_id": conversation_id,
            "history": firestore.ArrayUnion([
                {"role": "user", "content": prompt},
                {"role": "tutor", "content": answer}
            ])
        }, merge=True)

        return answer

    except Exception as e:
        print(f"Error in Gemini Service: {e}")
        raise HTTPException(status_code=500, detail="The Tutor is temporarily unavailable.")