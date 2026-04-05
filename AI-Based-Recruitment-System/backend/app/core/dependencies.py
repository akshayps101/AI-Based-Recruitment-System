from app.core.config import settings
from app.db.json_store import JsonStore
from app.services.analytics_service import AnalyticsService
from app.services.auth_service import AuthService
from app.services.candidate_service import CandidateService
from app.services.job_service import JobService
from app.services.notification_service import NotificationService
from app.services.resume_service import ResumeService
from app.services.scheduler_service import SchedulerService
from app.services.scoring_service import ScoringService


resume_store = JsonStore(settings.data_dir / "resumes.json")
candidate_store = JsonStore(settings.data_dir / "candidates.json")
job_store = JsonStore(settings.data_dir / "jobs.json")
schedule_store = JsonStore(settings.data_dir / "schedules.json")
score_store = JsonStore(settings.data_dir / "score_history.json")
legacy_users_file = settings.data_dir.parent.parent / "data" / "users.json"

resume_service = ResumeService(resume_store)
candidate_service = CandidateService(candidate_store)
job_service = JobService(job_store)
job_service.ensure_seed_jobs()
scoring_service = ScoringService(candidate_service, job_service, resume_service, score_store)
scheduler_service = SchedulerService(schedule_store, candidate_service, job_service)
auth_service = AuthService(settings.data_dir / "users.json", legacy_users_file=legacy_users_file)
analytics_service = AnalyticsService(
    candidate_service,
    job_service,
    scoring_service,
    scheduler_service,
)
notification_service = NotificationService(
    candidate_service,
    job_service,
    scoring_service,
)


def get_resume_service() -> ResumeService:
    return resume_service


def get_candidate_service() -> CandidateService:
    return candidate_service


def get_job_service() -> JobService:
    return job_service


def get_scoring_service() -> ScoringService:
    return scoring_service


def get_scheduler_service() -> SchedulerService:
    return scheduler_service


def get_analytics_service() -> AnalyticsService:
    return analytics_service


def get_auth_service() -> AuthService:
    return auth_service


def get_notification_service() -> NotificationService:
    return notification_service
