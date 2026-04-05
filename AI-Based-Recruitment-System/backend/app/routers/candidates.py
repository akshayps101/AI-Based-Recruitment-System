from fastapi import APIRouter, Depends, status

from app.core.dependencies import get_candidate_service
from app.models.schemas import CandidateCreateRequest, CandidateResponse
from app.services.candidate_service import CandidateService

router = APIRouter(prefix="/candidates", tags=["Candidates"])


@router.post("", response_model=CandidateResponse, status_code=status.HTTP_201_CREATED)
def create_candidate(
    payload: CandidateCreateRequest,
    service: CandidateService = Depends(get_candidate_service),
) -> CandidateResponse:
    return CandidateResponse(**service.create_candidate(payload))


@router.get("", response_model=list[CandidateResponse])
def list_candidates(
    service: CandidateService = Depends(get_candidate_service),
) -> list[CandidateResponse]:
    return [CandidateResponse(**candidate) for candidate in service.list_candidates()]


@router.get("/{candidate_id}", response_model=CandidateResponse)
def get_candidate(
    candidate_id: str,
    service: CandidateService = Depends(get_candidate_service),
) -> CandidateResponse:
    return CandidateResponse(**service.get_candidate(candidate_id))
