import os
from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import AnyHttpUrl
from typing import List

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
parent_dir = os.path.dirname(BASE_DIR)

class Settings(BaseSettings):
    GEMINI_KEY: str
    GEMINI_MODEL: str
    FIREBASE_CREDENTIALS: str
    CORS_ORIGINS: List[AnyHttpUrl] = []
    PORT_NUMBER: int
    DEBUG_MODE: bool
    HOST: str
    
    
    
    model_config = SettingsConfigDict(env_file=os.path.join(parent_dir,".env"), env_file_encoding="utf-8")
    
    
settings = Settings()