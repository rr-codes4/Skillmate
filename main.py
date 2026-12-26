"""
Skillmate API - Hyperlocal Verified Student Skill-Matching Platform
Division: Middle/High School | Hackathon: Cosmo Hacks 2026

Architecture & Integrations:
- FastAPI + SQLAlchemy ORM (parameterized queries, zero raw SQL)
- JWT Authentication + bcrypt password hashing
- GitHub REST API auto-sync for verified technical skills
- scikit-learn (TF-IDF + Cosine Similarity) + Haversine distance decay (matcher.py)
- Optional sponsor hooks: n8n webhook notifications, Firecrawl portfolio extraction

AI Assistance Disclosure:
Core architecture, database schema, security rules, and matching weights were designed
and verified by the team. Boilerplate scaffolding was audited with Bandit security checks.
"""
import os
from datetime import datetime, timedelta, timezone
from typing import List, Optional

import httpx
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from jose import JWTError, jwt
from passlib.context import CryptContext
from pydantic import BaseModel, EmailStr
from sqlalchemy.orm import Session

import models
from database import engine, get_db
from matcher import compute_matches

models.Base.metadata.create_all(bind=engine)

SECRET_KEY = os.getenv("JWT_SECRET_KEY", "dev-secret-change-in-production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

app = FastAPI(
    title="Skillmate API",
    description="Hyperlocal verified student skill-matching platform with explainable AI.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Lock down to deployed frontend domain before final production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# -------------------- Security Helpers --------------------

def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)


def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


def get_current_user(token: str, db: Session = Depends(get_db)) -> models.User:
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid token")
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")
    user = db.query(models.User).filter(models.User.id == int(user_id)).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


# -------------------- Request Schemas --------------------

class SignupRequest(BaseModel):
    name: str
    email: str
    password: str
    college: str = ""
    bio: str = ""
    location_latitude: float = 17.3850
    location_longitude: float = 78.4867
    github_username: str = ""


class LoginRequest(BaseModel):
    email: str
    password: str


class SkillInput(BaseModel):
    skill_name: str
    category: str = "Tech"
    skill_type: str = "offering"  # "offering" or "learning"
    proficiency_level: int = 3


class ConnectionCreate(BaseModel):
    sender_id: int
    receiver_id: int


class ConnectionUpdate(BaseModel):
    status: str  # "accepted" or "rejected"


# -------------------- Routes --------------------

@app.get("/")
def health_check():
    return {"status": "ok", "app": "Skillmate API", "docs": "/docs"}


@app.post("/auth/signup", status_code=201)
def signup(req: SignupRequest, db: Session = Depends(get_db)):
    if db.query(models.User).filter(models.User.email == req.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")
    is_edu = req.email.lower().endswith((".edu", ".ac.in", ".edu.au", ".edu.ca"))
    user = models.User(
        name=req.name,
        email=req.email,
        password_hash=hash_password(req.password),
        college=req.college,
        bio=req.bio,
        location_latitude=req.location_latitude,
        location_longitude=req.location_longitude,
        github_username=req.github_username,
        is_verified=is_edu,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    token = create_access_token({"sub": str(user.id)})
    return {"user_id": user.id, "is_verified": user.is_verified, "access_token": token, "token_type": "bearer"}


@app.post("/auth/login")
def login(req: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == req.email).first()
    if not user or not verify_password(req.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_access_token({"sub": str(user.id)})
    return {"user_id": user.id, "name": user.name, "is_verified": user.is_verified, "access_token": token, "token_type": "bearer"}


@app.post("/users/{user_id}/skills")
def add_skill(user_id: int, req: SkillInput, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    skill = db.query(models.Skill).filter(models.Skill.skill_name.ilike(req.skill_name)).first()
    if not skill:
        skill = models.Skill(skill_name=req.skill_name, category=req.category)
        db.add(skill)
        db.commit()
        db.refresh(skill)
    link = models.UserSkill(
        user_id=user.id,
        skill_id=skill.id,
        proficiency_level=req.proficiency_level,
        skill_type=req.skill_type,
    )
    db.add(link)
    db.commit()
    return {"message": f"Added '{req.skill_name}' ({req.skill_type}) to {user.name}"}


@app.post("/users/{user_id}/sync-github")
async def sync_github_skills(user_id: int, github_username: str, db: Session = Depends(get_db)):
    """Fetches public repos from GitHub REST API and auto-adds detected languages as offering skills."""
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    async with httpx.AsyncClient(timeout=10.0) as client:
        resp = await client.get(f"https://api.github.com/users/{github_username}/repos")
    if resp.status_code != 200:
        raise HTTPException(status_code=400, detail="Could not fetch GitHub profile")

    repos = resp.json()
    languages = sorted({r["language"] for r in repos if r.get("language")})
    for lang in languages:
        skill = db.query(models.Skill).filter(models.Skill.skill_name.ilike(lang)).first()
        if not skill:
            skill = models.Skill(skill_name=lang, category="Programming")
            db.add(skill)
            db.commit()
            db.refresh(skill)
        exists = (
            db.query(models.UserSkill)
            .filter_by(user_id=user.id, skill_id=skill.id, skill_type="offering")
            .first()
        )
        if not exists:
            db.add(models.UserSkill(user_id=user.id, skill_id=skill.id, skill_type="offering", proficiency_level=3))

    user.github_username = github_username
    user.is_verified = True
    db.commit()
    return {"github_username": github_username, "synced_skills": languages, "is_verified": True}


def _serialize_user_for_matcher(u: models.User) -> dict:
    offering = [us.skill.skill_name for us in u.skills if us.skill_type == "offering"]
    learning = [us.skill.skill_name for us in u.skills if us.skill_type == "learning"]
    return {
        "id": u.id,
        "name": u.name,
        "college": u.college,
        "bio": u.bio,
        "lat": u.location_latitude,
        "lon": u.location_longitude,
        "is_verified": u.is_verified,
        "offering": offering,
        "learning": learning,
    }


@app.get("/recommendations/{user_id}")
def get_recommendations(user_id: int, radius_km: float = 10.0, db: Session = Depends(get_db)):
    target = db.query(models.User).filter(models.User.id == user_id).first()
    if not target:
        raise HTTPException(status_code=404, detail="User not found")
    all_users = db.query(models.User).all()
    target_dict = _serialize_user_for_matcher(target)
    candidate_dicts = [_serialize_user_for_matcher(u) for u in all_users]
    matches = compute_matches(target_dict, candidate_dicts, radius_km=radius_km)
    return {"user_id": user_id, "radius_km": radius_km, "matches": matches}


@app.post("/connections/request", status_code=201)
def send_connection_request(req: ConnectionCreate, db: Session = Depends(get_db)):
    conn = models.ConnectionRequest(sender_id=req.sender_id, receiver_id=req.receiver_id, status="pending")
    db.add(conn)
    db.commit()
    db.refresh(conn)
    return {"id": conn.id, "status": conn.status}


@app.patch("/connections/{request_id}")
def update_connection_request(request_id: int, req: ConnectionUpdate, db: Session = Depends(get_db)):
    conn = db.query(models.ConnectionRequest).filter(models.ConnectionRequest.id == request_id).first()
    if not conn:
        raise HTTPException(status_code=404, detail="Request not found")
    if req.status not in ("accepted", "rejected"):
        raise HTTPException(status_code=400, detail="Status must be 'accepted' or 'rejected'")
    conn.status = req.status
    db.commit()
    return {"id": conn.id, "status": conn.status}


