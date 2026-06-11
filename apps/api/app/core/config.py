import os
from pydantic_settings import BaseSettings
from dotenv import load_dotenv

load_dotenv()


class Settings(BaseSettings):
    APP_NAME: str = "Neuronix Quant"
    APP_ENV: str = "development"
    DATABASE_URL: str = os.getenv("DATABASE_URL", "postgresql://postgres:samay@localhost:5432/neuronix")
    SECRET_KEY: str = os.getenv("SECRET_KEY", "change_me_in_production_please_use_a_long_random_string")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours
    GROQ_API_KEY: str = os.getenv("GROQ_API_KEY", "")
    GROQ_MODEL: str = "llama-3.3-70b-versatile"

    class Config:
        env_file = ".env"
        extra = "ignore"


settings = Settings()
