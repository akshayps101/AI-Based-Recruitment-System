from fastapi import APIRouter, Depends

from app.core.dependencies import get_notification_service
from app.models.schemas import AnalysisEmailRequest, AnalysisEmailResponse
from app.services.notification_service import NotificationService

router = APIRouter(prefix="/notifications", tags=["Notifications"])


@router.post("/analysis-email", response_model=AnalysisEmailResponse)
def send_analysis_email(
    payload: AnalysisEmailRequest,
    service: NotificationService = Depends(get_notification_service),
) -> AnalysisEmailResponse:
    return AnalysisEmailResponse(**service.send_analysis_email(payload.score_id))
