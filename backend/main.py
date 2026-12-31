import math
from fastapi import HTTPException, Depends

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from typing import List, Dict, Any
import math
from curriculum_sources import get_career_source, collect_curriculum
# USER AUTHENTICATION IMPORTS
from sqlalchemy.orm import Session
from database import engine, get_db
from models import Base, User
from schemas import UserSignup, UserLogin, UserProfile, UserProfileUpdate
from auth import hash_password, verify_password, create_access_token, verify_token
import csv
import os
LEARNING_RESOURCES_FILE = os.path.join(
    os.path.dirname(__file__),
    "learning_resources_completed (1).csv"
)

# Create FastAPI application
app = FastAPI(title="AI Career Compass API")
security = HTTPBearer()
# CREATE USER DATABASE TABLES
Base.metadata.create_all(bind=engine)


# Enable frontend connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://ai-career-compass-2-0.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load career dataset
df = pd.read_csv("Top_207_IT_Job_Roles_Skills_Dataset.csv")

# Clean dataset
df = df.drop_duplicates().reset_index(drop=True)
df = df.fillna("")


# Combine career information
df["Career_Profile"] = (
    df["Job Description"].astype(str) + " " +
    df["Skills"].astype(str) + " " +
    df["Certifications"].astype(str)
)


# Build TF-IDF model
vectorizer = TfidfVectorizer(stop_words="english")
tfidf_matrix = vectorizer.fit_transform(df["Career_Profile"])


# Request model for recommendations and skill gap
class CareerRequest(BaseModel):
    skills: str
    interests: str


# Request model for learning roadmap
class RoadmapRequest(BaseModel):
    skills: str
    career: str
    duration: str
    daily_hours: str
    skill_level: str
    learning_preference: str
    is_recommended: bool


# Home endpoint
@app.get("/")
def home():
    return {
        "message": "AI Career Compass API is running!"
    }

# JOB ROLE EXPLORER - GET ALL CAREERS
@app.get("/careers")
def get_all_careers(q: str = ""):

    careers = df.copy()

    # Search careers by job title
    if q.strip():
        careers = careers[
            careers["Job Title"].astype(str).str.contains(
                q.strip(),
                case=False,
                regex=False,
                na=False
            )
        ]

    results = []

    for _, row in careers.iterrows():
        results.append({
            "career": row["Job Title"],
            "description": row["Job Description"],
            "skills": row["Skills"],
            "certifications": row["Certifications"]
        })

    return {
        "total": len(results),
        "careers": results
    }


# JOB ROLE EXPLORER - GET CAREER DETAILS
@app.get("/career/{career_name}")
def get_career_details(career_name: str):

    matching_rows = df[
        df["Job Title"].astype(str).str.strip().str.lower()
        == career_name.strip().lower()
    ]

    if matching_rows.empty:
        raise HTTPException(
            status_code=404,
            detail="Career not found"
        )

    row = matching_rows.iloc[0]

    return {
        "career": row["Job Title"],
        "description": row["Job Description"],
        "skills": row["Skills"],
        "certifications": row["Certifications"]
    }



# Career recommendation endpoint
@app.post("/recommend")
def recommend_careers(request: CareerRequest):

    user_profile = request.skills + " " + request.interests

    user_vector = vectorizer.transform([user_profile])

    similarity_scores = cosine_similarity(
        user_vector, tfidf_matrix
    ).flatten()

    top_indices = similarity_scores.argsort()[-5:][::-1]

    recommendations = []

    for index in top_indices:
        recommendations.append({
            "career": df.iloc[index]["Job Title"],
            "match_score": round(
                float(similarity_scores[index]) * 100, 2
            )
        })

    return {
        "recommendations": recommendations
    }


# Skill gap analysis endpoint
@app.post("/skill-gap")
def skill_gap(request: CareerRequest):

    user_skills = [
        skill.strip().lower()
        for skill in request.skills.split(",")
        if skill.strip()
    ]

    career = request.interests.strip().lower()

    matching_rows = df[
        df["Job Title"].str.lower() == career
    ]

    if matching_rows.empty:
        return {
            "error": "Career not found in dataset"
        }

    required_text = matching_rows.iloc[0]["Skills"]

    required_skills = [
        skill.strip().lower()
        for skill in required_text.split(",")
        if skill.strip()
    ]

    matched = [
        skill for skill in required_skills
        if skill in user_skills
    ]

    missing = [
        skill for skill in required_skills
        if skill not in user_skills
    ]

    percentage = (
        round(len(matched) / len(required_skills) * 100, 2)
        if required_skills else 0
    )

    return {
        "career": matching_rows.iloc[0]["Job Title"],
        "matched_skills": matched,
        "missing_skills": missing,
        "match_percentage": percentage
    }


# Learning roadmap endpoint

CAREER_CURRICULUM = {
    "DATA SCIENTIST": {
        "phases": [
            {
                "name": "Phase 1: Data Science Foundations",
                "level": "Beginner",
                "skills": ["Statistics", "R", "Data Science"],
                "topics": [
                    "Introduction to Data Science",
                    "Types of Data",
                    "Descriptive Statistics",
                    "Mean, Median and Mode",
                    "Variance and Standard Deviation",
                    "Introduction to R",
                    "R Variables and Data Types",
                    "Vectors and Data Frames",
                    "R Functions"
                ]
            },
            {
                "name": "Phase 2: Data Preparation",
                "level": "Beginner to Intermediate",
                "skills": ["Data Wrangling"],
                "topics": [
                    "Introduction to Data Wrangling",
                    "Data Collection",
                    "Data Cleaning",
                    "Handling Missing Values",
                    "Removing Duplicate Records",
                    "Data Transformation",
                    "Data Integration",
                    "Exploratory Data Analysis"
                ]
            },
            {
                "name": "Phase 3: Data Visualization",
                "level": "Intermediate",
                "skills": ["Data Visualization"],
                "topics": [
                    "Principles of Data Visualization",
                    "Bar Charts and Line Charts",
                    "Histograms",
                    "Scatter Plots",
                    "Correlation Visualization",
                    "Dashboard Fundamentals",
                    "Communicating Data Insights"
                ]
            },
            {
                "name": "Phase 4: Big Data Technologies",
                "level": "Intermediate to Advanced",
                "skills": ["Hadoop", "Spark"],
                "topics": [
                    "Introduction to Big Data",
                    "Hadoop Architecture",
                    "HDFS Fundamentals",
                    "MapReduce Concepts",
                    "Introduction to Apache Spark",
                    "Spark Architecture",
                    "RDDs and DataFrames",
                    "Spark SQL"
                ]
            },
            {
                "name": "Phase 5: Cloud Computing",
                "level": "Advanced",
                "skills": ["Cloud Computing"],
                "topics": [
                    "Introduction to Cloud Computing",
                    "Cloud Service Models",
                    "Cloud Storage",
                    "Cloud Data Processing",
                    "Data Pipeline Fundamentals",
                    "Cloud-Based Data Workflows"
                ]
            },
            {
                "name": "Phase 6: Portfolio Projects",
                "level": "Advanced",
                "skills": ["Real-world Data Science Projects"],
                "topics": [
                    "Define a Real-World Problem",
                    "Collect and Explore Data",
                    "Clean and Prepare Data",
                    "Visualize Findings",
                    "Build a Predictive Model",
                    "Evaluate Model Performance",
                    "Present Project Results"
                ]
            }
        ]
    }
}

def get_career_curriculum(career):
    career_name = career.strip().upper()
    return CAREER_CURRICULUM.get(career_name)


def get_dataset_curriculum(career):
    career_name = career.strip().lower()

    matching_rows = df[
        df["Job Title"].astype(str).str.strip().str.lower()
        == career_name
    ]

    if matching_rows.empty:
        return None

    row = matching_rows.iloc[0]

    raw_skills = str(row["Skills"])

    skills = [
        skill.strip()
        for skill in raw_skills.replace(";", ",").replace("|", ",").split(",")
        if skill.strip()
    ]

    if not skills:
        return None

    phases = []

    # Divide career skills into manageable learning phases
    chunk_size = 3

    for index in range(0, len(skills), chunk_size):
        phase_skills = skills[index:index + chunk_size]

        phases.append({
            "name": f"Learning Phase {len(phases) + 1}",
            "level": "Based on selected skill level",
            "skills": phase_skills,
            "topics": [
                f"Learn the fundamentals of {skill}"
                for skill in phase_skills
            ]
        })

    return {"phases": phases}


def generate_weekly_schedule(topics, daily_hours, duration):

    if not topics:
        return {
            "total_topics": 0,
            "estimated_total_hours": 0,
            "total_weeks": 0,
            "weekly_schedule": [],
            "workload_warning": False,
            "required_daily_hours": 0
        }

    if daily_hours <= 0:
        raise ValueError("Daily learning hours must be greater than zero.")

    # Convert selected duration into weeks
    duration_text = duration.lower().strip()
    duration_value = float(duration_text.split()[0])

    if "year" in duration_text:
        target_weeks = round(duration_value * 52)
    elif "month" in duration_text:
        target_weeks = round(duration_value * 4.345)
    elif "week" in duration_text:
        target_weeks = round(duration_value)
    else:
        raise ValueError("Unsupported duration format.")

    target_weeks = max(1, target_weeks)

    # Estimate learning workload
    hours_per_topic = 2
    total_topics = len(topics)
    total_hours = total_topics * hours_per_topic

    available_hours = daily_hours * 7 * target_weeks

    workload_warning = total_hours > available_hours

    required_daily_hours = round(
        total_hours / (target_weeks * 7), 2
    )

    # Distribute topics across the selected duration
    schedule = []

    for index, topic in enumerate(topics):
        week_number = min(
            target_weeks,
            (index * target_weeks // total_topics) + 1
        )

        schedule.append({
            "week": week_number,
            "topic": topic,
            "estimated_hours": hours_per_topic
        })

    return {
        "total_topics": total_topics,
        "estimated_total_hours": total_hours,
        "total_weeks": target_weeks,
        "weekly_schedule": schedule,
        "available_hours": round(available_hours, 2),
        "workload_warning": workload_warning,
        "required_daily_hours": required_daily_hours
    }


@app.post("/generate-roadmap")
def generate_roadmap(request: RoadmapRequest):

    try:
        # Step 1: Find the career's mapped track
        career_info = get_career_source(request.career)

        curriculum = None

        if career_info:
            track = career_info["track"]

            # Currently supported curriculum sources
            track_source_keys = {
                "Data Engineering": "data_engineering",
                "Cloud Computing": "aws_cloud"
            }

            source_key = track_source_keys.get(track)

            if source_key:
                result = collect_curriculum(source_key)

                if result["success"]:
                    curriculum = {
                        "phases": [
                            {
                                "name": module["module_title"],
                                "topics": module["topics"],
                                "skills": module["topics"],
                                "level": request.skill_level
                            }
                            for module in result["modules"]
                        ]
                    }

        # Step 2: Fall back to the existing curriculum
        if curriculum is None:
          curriculum = get_career_curriculum(request.career)

        if curriculum is None:
          curriculum = get_dataset_curriculum(request.career)

        if curriculum is None:
            raise HTTPException(
                status_code=404,
                detail="Verified curriculum is not available for this career yet."
            )

        # Step 3: Calculate daily learning hours
        daily_time = request.daily_hours.lower().strip()
        daily_value = float(daily_time.split()[0])

        if "minute" in daily_time:
            daily_hours = daily_value / 60
        else:
            daily_hours = daily_value

        if daily_hours <= 0:
            raise ValueError(
                "Daily learning time must be greater than zero."
            )
                # Step 3.5: Classify user skills

        user_skills = [
            skill.strip().lower()
            for skill in request.skills.replace(";", ",").replace("|", ",").split(",")
            if skill.strip()
        ]

        required_skills = []

        for phase in curriculum["phases"]:
            for skill in phase.get("skills", []):
                if skill.strip() and skill.strip().lower() not in required_skills:
                    required_skills.append(skill.strip().lower())

        known_skills = [
            skill for skill in required_skills
            if skill in user_skills
        ]

        missing_skills = [
            skill for skill in required_skills
            if skill not in user_skills
        ]
        # Step 4: Collect all topics
        all_topics = []

        for phase in curriculum["phases"]:
            all_topics.extend(phase["topics"])

        # Step 5: Generate weekly schedule
        schedule_result = generate_weekly_schedule(
            all_topics,
            daily_hours,
            request.duration
        )

        weekly_schedule = schedule_result["weekly_schedule"]

        # Step 6: Generate roadmap modules
        modules = []
        topic_index = 0

        for index, phase in enumerate(curriculum["phases"]):

            phase_topics = phase["topics"]

            module_schedule = weekly_schedule[
                topic_index:topic_index + len(phase_topics)
            ]

            topic_index += len(phase_topics)

            modules.append({
                "module_number": index + 1,
                "module_title": phase["name"],
                "skill": ", ".join(phase["skills"]),
                "level": phase["level"],
                "topics": phase_topics,

                "week": (
                    module_schedule[0]["week"]
                    if module_schedule else 0
                ),

                "weekly_schedule": module_schedule,

                "learning_objectives": [
                    f"Understand {topic}"
                    for topic in phase_topics
                ],

                "daily_tasks": [
                    {
                        "day": i + 1,
                        "task": topic
                    }
                    for i, topic in enumerate(phase_topics)
                ],

                "project": (
                    f"Complete a practical project related to {phase['name']}"
                ),

                "assessment": (
                    f"Complete an assessment on {phase['name']}"
                )
            })

        # Step 7: Return the complete roadmap
        return {
            "career": request.career,
            "duration": request.duration,
            "daily_hours": request.daily_hours,
            "skill_level": request.skill_level,
            "learning_preference": request.learning_preference,
            "total_topics": schedule_result["total_topics"],
            "estimated_total_hours": schedule_result["estimated_total_hours"],
            "total_weeks": schedule_result["total_weeks"],
            "available_hours": schedule_result["available_hours"],
            "workload_warning": schedule_result["workload_warning"],
            "required_daily_hours": schedule_result["required_daily_hours"],
            "known_skills": known_skills,
            "roadmap_skills": missing_skills,
            "missing_skills": missing_skills,
            "weekly_schedule": weekly_schedule,
            "modules": modules
        }

    except HTTPException:
        raise

    except Exception as error:
        print("ROADMAP ERROR:", repr(error))

        raise HTTPException(
            status_code=500,
            detail=f"Roadmap generation failed: {str(error)}"
        )


# USER SIGNUP API
@app.post("/signup")
def signup(user_data: UserSignup, db: Session = Depends(get_db)):

    # Check whether email already exists
    existing_user = db.query(User).filter(
        User.email == user_data.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    # Create new user with all signup details
    new_user = User(
        name=user_data.name,
        email=user_data.email,
        hashed_password=hash_password(user_data.password),
        user_category=user_data.user_category,
        education=user_data.education,
        experience_level=user_data.experience_level,
        skills=user_data.skills,
        interests=user_data.interests
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    # Create login token
    token = create_access_token({
        "sub": str(new_user.id)
    })

    return {
        "message": "Account created successfully",
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": new_user.id,
            "name": new_user.name,
            "email": new_user.email,
            "user_category": new_user.user_category
        }
    }

    # GET CURRENT LOGGED-IN USER
def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    payload = verify_token(credentials.credentials)

    if not payload or "sub" not in payload:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        )

    user = db.query(User).filter(
        User.id == int(payload["sub"])
    ).first()

    if not user:
        raise HTTPException(
            status_code=401,
            detail="User not found"
        )

    return user
@app.post("/login")
def login(user_data: UserLogin, db: Session = Depends(get_db)):

    user = db.query(User).filter(
        User.email == user_data.email
    ).first()

    if not user or not verify_password(
        user_data.password,
        user.hashed_password
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    token = create_access_token({
        "sub": str(user.id)
    })

    return {
        "message": "Login successful",
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "user_category": user.user_category
        }
    }
# GET USER PROFILE
@app.get("/profile")
def get_profile(
    current_user: User = Depends(get_current_user)
):
    return {
        "name": current_user.name,
        "email": current_user.email,
        "user_category": current_user.user_category,
        "education": current_user.education,
        "study_year": current_user.study_year,
        "experience_level": current_user.experience_level,
        "skills": current_user.skills,
        "interests": current_user.interests
    }

    # UPDATE USER PROFILE
@app.put("/profile")
def update_profile(
    profile_data: UserProfileUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    updates = profile_data.model_dump(exclude_unset=True)

    for key, value in updates.items():
        setattr(current_user, key, value)

    db.commit()
    db.refresh(current_user)

    return {
      "message": "Profile updated successfully",
      "profile": {
        "name": current_user.name,
        "email": current_user.email,
        "user_category": current_user.user_category,
        "education": current_user.education,
        "study_year": current_user.study_year,
        "experience_level": current_user.experience_level,
        "skills": current_user.skills,
        "interests": current_user.interests
    }
}
@app.get("/learning-resources")
def get_learning_resources(skill: str):
    try:
        resources = []

        with open(
            LEARNING_RESOURCES_FILE,
            "r",
            encoding="utf-8-sig"
        ) as file:
            reader = csv.DictReader(file)

            for row in reader:
                if row["skill_name"].strip().lower() == skill.strip().lower():
                    resources.append(row)

        if not resources:
            return {
                "success": False,
                "message": "No learning resources found for this skill.",
                "resources": []
            }

        return {
            "success": True,
            "skill": skill,
            "resources": resources
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )

