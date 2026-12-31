

from sqlalchemy import Column, Integer, String
from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)

    # Profile and signup information
    user_category = Column(String, nullable=True)
    education = Column(String, nullable=True)
    study_year = Column(String, nullable=True)
    experience_level = Column(String, nullable=True)
    skills = Column(String, nullable=True)
    interests = Column(String, nullable=True)
