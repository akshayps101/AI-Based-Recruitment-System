from fastapi import APIRouter, Depends

from app.core.dependencies import get_analytics_service
from app.models.schemas import DashboardAnalyticsResponse
from app.services.analytics_service import AnalyticsService

router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get("/dashboard", response_model=DashboardAnalyticsResponse)
def dashboard_analytics(
    service: AnalyticsService = Depends(get_analytics_service),
) -> DashboardAnalyticsResponse:
    return DashboardAnalyticsResponse(**service.get_dashboard_analytics())
