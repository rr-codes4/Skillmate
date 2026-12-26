"""
Database connection & session setup for Skillmate.
- Local dev: defaults to SQLite (skillmate.db) for instant zero-config testing.
- Production: reads DATABASE_URL from .env (Supabase PostgreSQL).
"""
import os
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./skillmate.db")

connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(DATABASE_URL, connect_args=connect_args)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    """FastAPI dependency that opens and safely closes a DB session per request."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
