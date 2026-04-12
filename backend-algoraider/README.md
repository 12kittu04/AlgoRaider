# AlgoRaider — Backend Setup Guide

This guide walks you through setting up the Python backend for AlgoRaider on your local machine. Follow each step in order before attempting to run the server.

---

## Prerequisites

Before you begin, make sure you have the following installed on your machine:

- **Python 3.11** — [Download here](https://www.python.org/downloads/)
- **Git** — to clone the repository
- **VSCode** (recommended) — as your code editor

To verify Python is installed correctly, open a terminal and run:
```
python --version
```
You should see `Python 3.11.x`. If you see a different version or an error, install Python 3.11 before continuing.

---

## Step 1 — Clone the Repository

If you haven't already, clone the AlgoRaider repository to your machine:

```
git clone https://github.com/12kittu04/AlgoRaider.git
```

Once cloned, open the entire `AlgoRaider` folder in VSCode.

---

## Step 2 — Navigate to the Backend Folder

The backend lives inside the `backend-algoraider` folder. Every terminal command in this guide must be run from inside that folder.

Open a terminal in VSCode and run:

```
cd AlgoRaider\backend-algoraider
```

You should now be inside `backend-algoraider`. Confirm this by checking your terminal prompt shows the correct path.

---

## Step 3 — Set Up the Virtual Environment

A virtual environment keeps your backend dependencies isolated from the rest of your machine. You need to create one inside the `backend-algoraider` folder.

**Create the virtual environment:**
```
python -m venv venv
```

This creates a folder called `venv` inside `backend-algoraider`. Do not modify or commit this folder.

**Activate the virtual environment:**

On Windows:
```
venv\Scripts\Activate.ps1
```

If you get a permissions error on Windows, run this first then try again:
```
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

Once activated, you should see `(venv)` at the start of your terminal prompt. You must see this before continuing. If you do not see it, the virtual environment is not active and the next steps will not work correctly.

---

## Step 4 — Install Dependencies

With the virtual environment active, install all required packages:

```
pip install -r requirements.txt
```

This installs everything the backend needs. You should see each package being installed. If you see any errors, make sure your virtual environment is active and you are inside the `backend-algoraider` folder.

To verify the installation worked, run:
```
pip list
```
You should see `fastapi`, `uvicorn`, `firebase-admin`, `google-generativeai`, `pydantic-settings`, and `python-dotenv` in the list.

---

## Step 5 — Configure Environment Variables

The backend requires a `.env` file to run. This file contains sensitive credentials and is not included in the repository for security reasons.

**Create your `.env` file:**

Inside `backend-algoraider`, create a new file called exactly `.env` with no prefix or suffix.

Use the `.env.example` file in the same folder as your template. It contains all the required variable names with placeholder values. Copy those variable names into your `.env` file and fill in the real values.

You will need to obtain the following:

- **GEMINI_KEY** — your Gemini API key from [Google AI Studio](https://aistudio.google.com/)
- **GEMINI_MODEL** — the name of the Gemini model you are using
- **FIREBASE_CREDENTIALS** — the relative path to your Firebase service account JSON file
- **CORS_ORIGINS** — comma separated list of allowed frontend URLs with no spaces
- **PORT_NUMBER** — use `8000` for local development
- **DEBUG_MODE** — use `True` for local development

**Firebase Service Account:**

To get the Firebase service account JSON file, go to the Firebase console, open the project settings, navigate to the Service Accounts tab, and generate a new private key. Place that downloaded JSON file inside the `firebase` folder within `backend-algoraider`. Never commit this file to GitHub.

---

## Step 6 — Run the Server

With your virtual environment active and `.env` file in place, start the server:

```
python main.py
```

If everything is configured correctly you should see:

```
INFO:     Started server process
INFO:     Waiting for application startup.
INFO:     Application startup complete.
INFO:     Uvicorn running on http://127.0.0.1:8000
```

**Verify the server is running:**

Open your browser and go to `http://127.0.0.1:8000` — you should see a JSON health check response confirming the server is running.

Go to `http://127.0.0.1:8000/docs` to see the auto-generated API documentation. This is useful for testing endpoints during development.

To stop the server press `CTRL+C` in your terminal.

---

## Important Reminders

- Always activate the virtual environment before running any backend commands
- Never commit your `.env` file or Firebase service account JSON file to GitHub
- Every time you open a new terminal you must navigate to `backend-algoraider` and activate `venv` before running the server
- If a teammate adds new packages to `requirements.txt`, run `pip install -r requirements.txt` again to stay up to date

---

## Folder Structure

```
backend-algoraider/
├── configs/          # Environment variable loading and app settings
├── dependencies/     # Reusable functions shared across the app
├── firebase/         # Firebase Admin SDK initialization and auth
├── routes/           # API endpoint definitions
├── services/         # LLM (Gemini) connection logic
├── main.py           # Application entry point
├── requirements.txt  # Python package dependencies
├── .env              # Your local credentials (never commit this)
└── .env.example      # Template showing required variable names
```

---

## Troubleshooting

**`ModuleNotFoundError`** — Your virtual environment is not active. Navigate to `backend-algoraider` and run the activation command from Step 3.

**`Could not parse .env`** — Check your `.env` file for spaces around equals signs or incorrectly formatted values.

**`Field required` error on startup** — A required variable is missing or misspelled in your `.env` file. Check that all six variable names match exactly.

**Server won't start after cloning** — Make sure you have completed every step in order. The most common cause is a missing `.env` file or inactive virtual environment.
