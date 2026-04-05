from datetime import datetime
from enum import Enum
from typing import Literal

from pydantic import BaseModel, EmailStr, Field


class UserSummary(BaseModel):
    username: str
    name: str


class LoginRequest(BaseModel):
    username: str = Field(min_length=2, max_length=120)
    password: str = Field(min_length=3, max_length=120)


class LoginResponse(BaseModel):
    access_token: str
    token_type: Literal["bearer"] = "bearer"
    user: UserSummary


class RegisterRequest(BaseModel):
    username: str = Field(min_length=2, max_length=120)
    password: str = Field(min_length=3, max_length=120)
    name: str | None = Field(default=None, max_length=120)


class ForgotPasswordRequest(BaseModel):
    username: str = Field(min_length=2, max_length=120)
    new_password: str = Field(min_length=3, max_length=120)


class MessageResponse(BaseModel):
    message: str


class AnalysisEmailRequest(BaseModel):
    score_id: str


class AnalysisEmailResponse(BaseModel):
    sent: bool
    recipient: EmailStr
    subject: str
    message: str


class CandidateBase(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    phone: str | None = None
    location: str | None = None
    source: str = Field(default="Direct")
    years_experience: float = Field(default=0, ge=0, le=50)
    skills: list[str] = Field(default_factory=list)
    summary: str | None = None
    resume_id: str | None = None


class CandidateCreateRequest(CandidateBase):
    pass


class CandidateResponse(CandidateBase):
    id: str
    created_at: datetime


class JobBase(BaseModel):
    title: str = Field(min_length=2, max_length=120)
    department: str = Field(default="Engineering")
    location: str = Field(default="Remote")
    employment_type: Literal["Full-time", "Part-time", "Contract", "Internship"] = (
        "Full-time"
    )
    description: str = Field(min_length=10)
    required_skills: list[str] = Field(default_factory=list)
    min_experience: float = Field(default=0, ge=0, le=50)
    status: Literal["open", "paused", "closed"] = "open"


class JobCreateRequest(JobBase):
    pass


class JobResponse(JobBase):
    id: str
    created_at: datetime


class ResumeProfileExtract(BaseModel):
    name: str = ""
    email: str = ""
    phone: str = ""
    location: str = ""
    years_experience: float = 0
    skills: list[str] = Field(default_factory=list)
    summary: str = ""


class ResumeParseResponse(BaseModel):
    resume_id: str
    filename: str
    page_count: int
    file_size: int
    extracted_text: str
    text_preview: str
    auto_profile: ResumeProfileExtract
    parsed_at: datetime


class ResumeBatchParseResponse(BaseModel):
    resumes: list[ResumeParseResponse]


class RecommendationBadge(str, Enum):
    STRONG_FIT = "Strong Fit"
    POTENTIAL_FIT = "Potential Fit"
    NEEDS_REVIEW = "Needs Review"


class ScoreRequest(BaseModel):
    candidate_id: str
    job_id: str
    resume_text: str | None = None


class ScoreResponse(BaseModel):
    id: str
    candidate_id: str
    job_id: str
    match_score: int = Field(ge=0, le=100)
    matched_skills: list[str] = Field(default_factory=list)
    missing_skills: list[str] = Field(default_factory=list)
    summary: str
    recommendation: RecommendationBadge
    scored_at: datetime


class InterviewScheduleRequest(BaseModel):
    candidate_id: str
    job_id: str
    interviewer: str = Field(min_length=2, max_length=120)
    start_time: datetime
    duration_minutes: int = Field(default=60, ge=15, le=240)
    meeting_mode: Literal["Video", "Phone", "Onsite"] = "Video"
    notes: str | None = None


class InterviewScheduleResponse(InterviewScheduleRequest):
    id: str
    status: Literal["scheduled", "completed", "cancelled"]
    created_at: datetime


class DashboardStats(BaseModel):
    total_candidates: int
    total_jobs: int
    interviews_scheduled: int
    average_match_score: float
    active_pipeline: int


class HiringTrendPoint(BaseModel):
    month: str
    applied: int
    shortlisted: int


class SourcePoint(BaseModel):
    source: str
    candidates: int


class PipelinePoint(BaseModel):
    stage: str
    count: int


class DashboardAnalyticsResponse(BaseModel):
    stats: DashboardStats
    hiring_trends: list[HiringTrendPoint]
    candidate_sources: list[SourcePoint]
    pipeline: list[PipelinePoint]
