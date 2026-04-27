from fastapi import APIRouter, Depends
from dependencies.auth import verify_token
from pydantic import BaseModel
from services.gemini import get_gemini_response

router = APIRouter()

class ChatRequest(BaseModel):
    message: str
    conversation_id: str
    
@router.post("/chat")
async def chat(request: ChatRequest, user=Depends(verify_token)):
    # Here you would implement the logic to handle the chat message,
    # such as saving it to a database or processing it with an AI model.
    gemini_response = get_gemini_response(request.message,request.conversation_id)
    return {"message": gemini_response, "user_id": user["uid"], "conversation_id": request.conversation_id}