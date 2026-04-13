import firebase_admin
from firebase_admin import credentials
from configs.settings import settings
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
credentials_path = os.path.join(BASE_DIR, settings.FIREBASE_CREDENTIALS)    

def initialize_firebase():
    try:
        cred = credentials.Certificate(credentials_path)
        firebase_admin.initialize_app(cred)
    except ValueError:
        print("Firebase already initialized.")
    except Exception as e:
        print(f"Error initializing Firebase: {e}")
        raise e
        
initialize_firebase()