# AlgoRaider Backend

This is the backend server for the AlgoRaider project, built with FastAPI.

## Features

- FastAPI server
- Firebase Admin SDK integration (for authentication and database)
- Google Generative AI (Gemini) integration (for LLM capabilities)
- RESTful API endpoints

## Setup

1. Ensure Python 3.11+ is installed.
2. Install dependencies:
   ```
   pip install -r requirements.txt
   ```
3. Set up Firebase:
   - Download your service account key from Firebase Console.
   - Place it in the backend directory (e.g., `firebase-key.json`).
   - Update `main.py` to load the credentials.
4. Set up Gemini API:
   - Get your API key from Google AI Studio.
   - Set the API key in `main.py`.

## Running the Server

Run the development server:
```
uvicorn main:app --reload
```

The server will start at `http://127.0.0.1:8000`.

## API Documentation

Once running, visit `http://127.0.0.1:8000/docs` for interactive API documentation.

## Project Structure

- `main.py`: Main FastAPI application
- `requirements.txt`: Python dependencies
- `README.md`: This file

Future structure may include:
- `app/routers/`: API route handlers
- `app/models/`: Pydantic models
- `app/services/`: Business logic services