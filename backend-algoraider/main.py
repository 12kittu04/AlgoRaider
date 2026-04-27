from fastapi import FastAPI
from dotenv import load_dotenv
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
from configs.settings import settings
from firebase.credentials import initialize_firebase
from routes.chats import router as chat_router

# Load environment variables from .env file
load_dotenv()


# Initialize Firebase Admin SDK
initialize_firebase()


# Configure Gemini API (set your API key)
# genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

app = FastAPI(title="AlgoRaider Backend", version="1.0.0", debug=settings.DEBUG_MODE)


# Set up CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include chat router
app.include_router(chat_router, prefix="/api")

@app.get("/")
async def root():
    return {"message": "Welcome to AlgoRaider Backend"}

if(__name__ == "__main__"):
    uvicorn.run(app, host=settings.HOST, port=settings.PORT_NUMBER)
# Placeholder for future endpoints
# @app.post("/chat")
# @app.post("/quiz")