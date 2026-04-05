from datetime import datetime, timezone
from uuid import uuid4

from fastapi import HTTPException

from app.db.json_store import JsonStore
from app.models.schemas import JobCreateRequest


DEFAULT_JOBS = [
    {
        "title": "Senior AI Engineer",
        "department": "Engineering",
        "location": "Remote",
        "employment_type": "Full-time",
        "description": (
            "Build and deploy production-ready ML systems, partner with product teams, "
            "and improve model quality and reliability."
        ),
        "required_skills": ["Python", "FastAPI", "PyTorch", "MLOps", "SQL"],
        "min_experience": 4,
        "status": "open",
    },
    {
        "title": "Frontend Engineer",
        "department": "Product Engineering",
        "location": "Hybrid",
        "employment_type": "Full-time",
        "description": (
            "Create polished, accessible React experiences with reliable API integrations "
            "and high-performance UX."
        ),
        "required_skills": ["React", "TypeScript", "Tailwind CSS", "Axios", "Testing"],
        "min_experience": 3,
        "status": "open",
    },
]


class JobService:
    def __init__(self, store: JsonStore) -> None:
        self.store = store

    @staticmethod
    def _normalize_skills(skills: list[str]) -> list[str]:
        normalized: list[str] = []
        seen: set[str] = set()
        for skill in skills:
            skill_name = skill.strip()
            if not skill_name:
                continue
            key = skill_name.lower()
            if key in seen:
                continue
            seen.add(key)
            normalized.append(skill_name)
        return normalized

    def ensure_seed_jobs(self) -> None:
        existing_jobs = self.store.list_items()
        if existing_jobs:
            return

        seeded_jobs: list[dict] = []
        for item in DEFAULT_JOBS:
            seeded_jobs.append(
                {
                    **item,
                    "id": str(uuid4()),
                    "created_at": datetime.now(timezone.utc).isoformat(),
                    "required_skills": self._normalize_skills(item["required_skills"]),
                }
            )

        self.store.save_items(seeded_jobs)

    def create_job(self, payload: JobCreateRequest) -> dict:
        job = payload.model_dump()
        job["id"] = str(uuid4())
        job["created_at"] = datetime.now(timezone.utc).isoformat()
        job["required_skills"] = self._normalize_skills(job.get("required_skills", []))
        self.store.append_item(job)
        return job

    def list_jobs(self) -> list[dict]:
        jobs = self.store.list_items()
        jobs.sort(key=lambda item: item.get("created_at", ""), reverse=True)
        return jobs

    def get_job(self, job_id: str) -> dict:
        job = self.store.get_by_id(job_id)
        if not job:
            raise HTTPException(status_code=404, detail="Job not found.")
        return job
