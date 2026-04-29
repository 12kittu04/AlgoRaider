from fastapi import APIRouter, Depends, HTTPException
from dependencies.auth import verify_token
from pydantic import BaseModel
from services.gemini import get_gemini_response
from firebase_admin import firestore
from services.limiter import Limiter

limiter = Limiter()
router = APIRouter()

class ChatRequest(BaseModel):
    message: str
    conversation_id: str
    user_id:str
    
@router.post("/chat")
async def chat(request: ChatRequest, user=Depends(verify_token)):
    user_id = user["uid"]
    allowed, message = limiter.check_limit(user_id)
    if not allowed:
        raise HTTPException(status_code = 429, detail = "Too many requests")
    # Here you would implement the logic to handle the chat message,
    # such as saving it to a database or processing it with an AI model.
    gemini_response = get_gemini_response(request.message,request.conversation_id, request.user_id)
    return {"message": gemini_response, "user_id": request.user_id, "conversation_id": request.conversation_id}

@router.get("/conversations")
async def get_conversations(user=Depends(verify_token)):
    db = firestore.client()
    docs = db.collection("conversations")\
        .where("user_id", "==", user["uid"])\
        .order_by("last_updated", direction=firestore.Query.DESCENDING)\
        .limit(20)\
        .stream()
    
    conversations = []
    for doc in docs:
        data = doc.to_dict()
        conversations.append({
            "conversation_id": doc.id,
            "last_updated": data.get("last_updated"),
            "first_message": data.get("history", [{}])[0].get("content", "New conversation")[:50]
        })
    
    return {"conversations": conversations}

@router.get("/conversations/{conversation_id}")
async def get_conversation(conversation_id: str, user=Depends(verify_token)):
    db = firestore.client()
    doc = db.collection("conversations").document(conversation_id).get()
    
    if not doc.exists:
        raise HTTPException(status_code=404, detail="Conversation not found")
    
    data = doc.to_dict()
    if data.get("user_id") != user["uid"]:
        raise HTTPException(status_code=403, detail="Unauthorized")
    
    return {"history": data.get("history", [])}
