from collections import Counter
from datetime import datetime, timezone

from app.services.candidate_service import CandidateService
from app.services.job_service import JobService
from app.services.scheduler_service import SchedulerService
from app.services.scoring_service import ScoringService


class AnalyticsService:
    def __init__(
        self,
        candidate_service: CandidateService,
        job_service: JobService,
        scoring_service: ScoringService,
        scheduler_service: SchedulerService,
    ) -> None:
        self.candidate_service = candidate_service
        self.job_service = job_service
        self.scoring_service = scoring_service
        self.scheduler_service = scheduler_service

    @staticmethod
    def _parse_datetime(value: str | None) -> datetime | None:
        if not value:
            return None
        try:
            return datetime.fromisoformat(value.replace("Z", "+00:00"))
        except ValueError:
            return None

    @staticmethod
    def _recent_months(window: int = 6) -> list[tuple[str, str]]:
        now = datetime.now(timezone.utc)
        months: list[tuple[str, str]] = []
        for offset in range(window - 1, -1, -1):
            month_index = now.month - offset
            year = now.year
            while month_index <= 0:
                month_index += 12
                year -= 1
            key = f"{year}-{month_index:02d}"
            label = datetime(year, month_index, 1, tzinfo=timezone.utc).strftime("%b")
            months.append((key, label))
        return months

    def _build_hiring_trends(
        self,
        candidates: list[dict],
        scores: list[dict],
    ) -> list[dict]:
        months = self._recent_months()
        applied_counts = {month_key: 0 for month_key, _ in months}
        shortlisted_counts = {month_key: 0 for month_key, _ in months}

        for candidate in candidates:
            created_at = self._parse_datetime(candidate.get("created_at"))
            if not created_at:
                continue
            key = created_at.strftime("%Y-%m")
            if key in applied_counts:
                applied_counts[key] += 1

        for score in scores:
            if score.get("match_score", 0) < 60:
                continue
            scored_at = self._parse_datetime(score.get("scored_at"))
            if not scored_at:
                continue
            key = scored_at.strftime("%Y-%m")
            if key in shortlisted_counts:
                shortlisted_counts[key] += 1

        points: list[dict] = []
        for month_key, label in months:
            points.append(
                {
                    "month": label,
                    "applied": applied_counts[month_key],
                    "shortlisted": shortlisted_counts[month_key],
                }
            )
        return points

    @staticmethod
    def _source_breakdown(candidates: list[dict]) -> list[dict]:
        source_counter = Counter(
            (candidate.get("source") or "Direct").strip() for candidate in candidates
        )
        if not source_counter:
            source_counter["Direct"] = 0
        return [
            {"source": source, "candidates": count}
            for source, count in sorted(source_counter.items(), key=lambda item: item[1], reverse=True)
        ]

    @staticmethod
    def _pipeline_breakdown(
        candidates: list[dict],
        scores: list[dict],
        interviews: list[dict],
    ) -> list[dict]:
        scores_by_candidate: dict[str, int] = {}
        for score in scores:
            candidate_id = score.get("candidate_id")
            if not candidate_id:
                continue
            score_value = int(score.get("match_score", 0))
            scores_by_candidate[candidate_id] = max(score_value, scores_by_candidate.get(candidate_id, 0))

        interviewed = {
            interview.get("candidate_id")
            for interview in interviews
            if interview.get("status") == "scheduled"
        }

        applied = 0
        screened_out = 0
        shortlisted = 0
        interview_scheduled = 0

        for candidate in candidates:
            candidate_id = candidate.get("id")
            if not candidate_id:
                continue

            score = scores_by_candidate.get(candidate_id)
            if candidate_id in interviewed:
                interview_scheduled += 1
                continue
            if score is None:
                continue
            if score >= 60:
                shortlisted += 1
            else:
                screened_out += 1

        applied = max(0, len(candidates))

        return [
            {"stage": "Applied", "count": applied},
            {"stage": "Screened Out", "count": screened_out},
            {"stage": "Shortlisted", "count": shortlisted},
            {"stage": "Interview Scheduled", "count": interview_scheduled},
        ]

    def get_dashboard_analytics(self) -> dict:
        candidates = self.candidate_service.list_candidates()
        jobs = self.job_service.list_jobs()
        scores = self.scoring_service.list_history()
        interviews = self.scheduler_service.list_interviews()

        average_match_score = (
            round(sum(item.get("match_score", 0) for item in scores) / len(scores), 1)
            if scores
            else 0.0
        )

        pipeline = self._pipeline_breakdown(candidates, scores, interviews)
        screened_out_count = next(
            (point["count"] for point in pipeline if point["stage"] == "Screened Out"),
            0,
        )
        active_pipeline = max(0, len(candidates) - screened_out_count)

        return {
            "stats": {
                "total_candidates": len(candidates),
                "total_jobs": len(jobs),
                "interviews_scheduled": len(
                    [item for item in interviews if item.get("status") == "scheduled"]
                ),
                "average_match_score": average_match_score,
                "active_pipeline": active_pipeline,
            },
            "hiring_trends": self._build_hiring_trends(candidates, scores),
            "candidate_sources": self._source_breakdown(candidates),
            "pipeline": pipeline,
        }
