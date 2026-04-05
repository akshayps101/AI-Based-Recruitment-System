from fastapi import APIRouter, Depends

from app.core.dependencies import get_scoring_service
from app.models.schemas import ScoreRequest, ScoreResponse
from app.services.scoring_service import ScoringService

router = APIRouter(prefix="/scoring", tags=["Scoring"])


@router.post("/evaluate", response_model=ScoreResponse)
def evaluate_candidate(
    payload: ScoreRequest,
    service: ScoringService = Depends(get_scoring_service),
) -> ScoreResponse:
    return ScoreResponse(**service.evaluate(payload))


@router.get("/history", response_model=list[ScoreResponse])
def list_scoring_history(
    service: ScoringService = Depends(get_scoring_service),
) -> list[ScoreResponse]:
    return [ScoreResponse(**entry) for entry in service.list_history()]
