

from pydantic import BaseModel, EmailStr
from typing import Optional


class UserSignup(BaseModel):
    name: str
    email: EmailStr
    password: str
    user_category: str
    education: Optional[str] = None
    experience_level: Optional[str] = None
    skills: Optional[str] = None
    interests: Optional[str] = None


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserProfile(BaseModel):
    name: str
    email: EmailStr
    user_category: Optional[str] = None
    education: Optional[str] = None
    study_year: Optional[str] = None
    experience_level: Optional[str] = None
    skills: Optional[str] = None
    interests: Optional[str] = None


class UserProfileUpdate(BaseModel):
    name: Optional[str] = None
    education: Optional[str] = None
    study_year: Optional[str] = None
    experience_level: Optional[str] = None
    skills: Optional[str] = None
    interests: Optional[str] = None
