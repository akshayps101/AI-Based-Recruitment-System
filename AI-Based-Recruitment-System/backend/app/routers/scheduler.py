from fastapi import APIRouter, Depends, status

from app.core.dependencies import get_scheduler_service
from app.models.schemas import InterviewScheduleRequest, InterviewScheduleResponse
from app.services.scheduler_service import SchedulerService

router = APIRouter(prefix="/scheduler", tags=["Scheduler"])


@router.post(
    "/interviews",
    response_model=InterviewScheduleResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_interview_schedule(
    payload: InterviewScheduleRequest,
    service: SchedulerService = Depends(get_scheduler_service),
) -> InterviewScheduleResponse:
    return InterviewScheduleResponse(**service.schedule_interview(payload))


@router.get("/interviews", response_model=list[InterviewScheduleResponse])
def list_interviews(
    service: SchedulerService = Depends(get_scheduler_service),
) -> list[InterviewScheduleResponse]:
    return [InterviewScheduleResponse(**item) for item in service.list_interviews()]
