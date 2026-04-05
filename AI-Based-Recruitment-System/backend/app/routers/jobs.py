from fastapi import APIRouter, Depends, status

from app.core.dependencies import get_job_service
from app.models.schemas import JobCreateRequest, JobResponse
from app.services.job_service import JobService

router = APIRouter(prefix="/jobs", tags=["Jobs"])


@router.post("", response_model=JobResponse, status_code=status.HTTP_201_CREATED)
def create_job(
    payload: JobCreateRequest,
    service: JobService = Depends(get_job_service),
) -> JobResponse:
    return JobResponse(**service.create_job(payload))


@router.get("", response_model=list[JobResponse])
def list_jobs(
    service: JobService = Depends(get_job_service),
) -> list[JobResponse]:
    return [JobResponse(**job) for job in service.list_jobs()]


@router.get("/{job_id}", response_model=JobResponse)
def get_job(
    job_id: str,
    service: JobService = Depends(get_job_service),
) -> JobResponse:
    return JobResponse(**service.get_job(job_id))
