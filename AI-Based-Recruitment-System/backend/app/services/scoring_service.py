from datetime import datetime, timezone
from uuid import uuid4

from fastapi import HTTPException

from app.db.json_store import JsonStore
from app.models.schemas import RecommendationBadge, ScoreRequest
from app.services.candidate_service import CandidateService
from app.services.job_service import JobService
from app.services.resume_service import ResumeService


COMMON_SKILLS = {
    "python",
    "fastapi",
    "react",
    "tailwind css",
    "javascript",
    "typescript",
    "sql",
    "pytorch",
    "tensorflow",
    "machine learning",
    "nlp",
    "data analysis",
    "docker",
    "kubernetes",
    "aws",
    "azure",
    "gcp",
    "mlops",
    "git",
    "axios",
}


class ScoringService:
    def __init__(
        self,
        candidate_service: CandidateService,
        job_service: JobService,
        resume_service: ResumeService,
        score_store: JsonStore,
    ) -> None:
        self.candidate_service = candidate_service
        self.job_service = job_service
        self.resume_service = resume_service
        self.score_store = score_store

    @staticmethod
    def _normalize(values: list[str]) -> list[str]:
        return [value.strip().lower() for value in values if value and value.strip()]

    @staticmethod
    def _extract_text_skills(text: str) -> set[str]:
        text_blob = text.lower()
        return {skill for skill in COMMON_SKILLS if skill in text_blob}

    @staticmethod
    def _recommendation(score: int) -> RecommendationBadge:
        if score >= 80:
            return RecommendationBadge.STRONG_FIT
        if score >= 60:
            return RecommendationBadge.POTENTIAL_FIT
        return RecommendationBadge.NEEDS_REVIEW

    def evaluate(self, payload: ScoreRequest) -> dict:
        candidate = self.candidate_service.get_candidate(payload.candidate_id)
        job = self.job_service.get_job(payload.job_id)

        resume_text = (payload.resume_text or "").strip()
        if not resume_text and candidate.get("resume_id"):
            resume = self.resume_service.get_resume(candidate["resume_id"])
            resume_text = resume.get("extracted_text", "")

        candidate_skills = set(self._normalize(candidate.get("skills", [])))
        resume_skills = self._extract_text_skills(resume_text)
        available_skills = candidate_skills | resume_skills

        required_lookup = {
            skill.lower(): skill for skill in job.get("required_skills", []) if skill.strip()
        }
        required_skills = set(required_lookup.keys())
        matched_keys = required_skills & available_skills
        missing_keys = required_skills - available_skills

        match_ratio = (len(matched_keys) / len(required_skills)) if required_skills else 0
        base_score = match_ratio * 100

        experience_gap = float(candidate.get("years_experience", 0)) - float(
            job.get("min_experience", 0)
        )
        if experience_gap >= 2:
            base_score += 8
        elif experience_gap >= 0:
            base_score += 4
        else:
            base_score -= min(15, abs(experience_gap) * 5)

        match_score = max(0, min(100, round(base_score)))
        recommendation = self._recommendation(match_score)

        matched_skills = sorted(required_lookup[key] for key in matched_keys)
        missing_skills = sorted(required_lookup[key] for key in missing_keys)
        summary = (
            f"{candidate['name']} matches {len(matched_skills)}/{len(required_skills)} required "
            f"skills for {job['title']} with a score of {match_score}."
        )

        result = {
            "id": str(uuid4()),
            "candidate_id": candidate["id"],
            "job_id": job["id"],
            "match_score": match_score,
            "matched_skills": matched_skills,
            "missing_skills": missing_skills,
            "summary": summary,
            "recommendation": recommendation.value,
            "scored_at": datetime.now(timezone.utc).isoformat(),
        }
        self.score_store.append_item(result)
        return result

    def list_history(self) -> list[dict]:
        history = self.score_store.list_items()
        history.sort(key=lambda item: item.get("scored_at", ""), reverse=True)
        return history

    def get_score(self, score_id: str) -> dict:
        score = self.score_store.get_by_id(score_id)
        if not score:
            raise HTTPException(status_code=404, detail="Score record not found.")
        return score
