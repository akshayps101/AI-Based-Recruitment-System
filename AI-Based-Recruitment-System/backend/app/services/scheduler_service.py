from datetime import datetime, timezone
from uuid import uuid4

from fastapi import HTTPException

from app.db.json_store import JsonStore
from app.models.schemas import InterviewScheduleRequest
from app.services.candidate_service import CandidateService
from app.services.job_service import JobService


class SchedulerService:
    def __init__(
        self,
        schedule_store: JsonStore,
        candidate_service: CandidateService,
        job_service: JobService,
    ) -> None:
        self.schedule_store = schedule_store
        self.candidate_service = candidate_service
        self.job_service = job_service

    def schedule_interview(self, payload: InterviewScheduleRequest) -> dict:
        self.candidate_service.get_candidate(payload.candidate_id)
        self.job_service.get_job(payload.job_id)

        start_time = payload.start_time
        if start_time.tzinfo is None:
            start_time = start_time.replace(tzinfo=timezone.utc)

        if start_time <= datetime.now(timezone.utc):
            raise HTTPException(
                status_code=400,
                detail="Interview start time must be in the future.",
            )

        schedule = payload.model_dump()
        schedule.update(
            {
                "id": str(uuid4()),
                "start_time": start_time.isoformat(),
                "status": "scheduled",
                "created_at": datetime.now(timezone.utc).isoformat(),
            }
        )
        self.schedule_store.append_item(schedule)
        return schedule

    def list_interviews(self) -> list[dict]:
        interviews = self.schedule_store.list_items()
        interviews.sort(key=lambda item: item.get("start_time", ""))
        return interviews
