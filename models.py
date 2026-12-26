"""
SQLAlchemy ORM models for Skillmate.
Uses parameterized ORM queries everywhere to prevent SQL injection.
"""
from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Float, Boolean, ForeignKey, DateTime, Text
from sqlalchemy.orm import relationship
from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False)
    email = Column(String(180), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    college = Column(String(180), default="")
    location_latitude = Column(Float, default=0.0)
    location_longitude = Column(Float, default=0.0)
    bio = Column(Text, default="")
    github_username = Column(String(100), default="")
    is_verified = Column(Boolean, default=False)

    skills = relationship("UserSkill", back_populates="user", cascade="all, delete-orphan")


class Skill(Base):
    __tablename__ = "skills"

    id = Column(Integer, primary_key=True, index=True)
    skill_name = Column(String(100), unique=True, index=True, nullable=False)
    category = Column(String(100), default="General")

    user_skills = relationship("UserSkill", back_populates="skill")


class UserSkill(Base):
    __tablename__ = "user_skills"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    skill_id = Column(Integer, ForeignKey("skills.id"), nullable=False)
    proficiency_level = Column(Integer, default=3)  # 1 (Beginner) to 5 (Expert)
    skill_type = Column(String(20), nullable=False)  # "offering" or "learning"

    user = relationship("User", back_populates="skills")
    skill = relationship("Skill", back_populates="user_skills")


class ConnectionRequest(Base):
    __tablename__ = "connection_requests"

    id = Column(Integer, primary_key=True, index=True)
    sender_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    receiver_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    status = Column(String(20), default="pending")  # "pending", "accepted", "rejected"
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))


class Project(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(150), nullable=False)
    description = Column(Text, default="")
    required_skills = Column(Text, default="")
    creator_id = Column(Integer, ForeignKey("users.id"), nullable=False)
