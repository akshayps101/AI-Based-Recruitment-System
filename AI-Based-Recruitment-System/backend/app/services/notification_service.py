from fastapi import HTTPException, status

from app.services.candidate_service import CandidateService
from app.services.job_service import JobService
from app.services.scoring_service import ScoringService
from app.utils.email_utils import (
    EmailDispatchError,
    SMTPConfigurationError,
    is_smtp_configured,
    send_email,
)


class NotificationService:
    def __init__(
        self,
        candidate_service: CandidateService,
        job_service: JobService,
        scoring_service: ScoringService,
    ) -> None:
        self.candidate_service = candidate_service
        self.job_service = job_service
        self.scoring_service = scoring_service

    def _ensure_smtp_config(self) -> None:
        if not is_smtp_configured():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "SMTP is not configured. Set RECRUIT_SMTP_HOST, "
                    "RECRUIT_SMTP_PORT, RECRUIT_SMTP_USERNAME, and "
                    "RECRUIT_SMTP_PASSWORD."
                ),
            )

    @staticmethod
    def _subject(score: dict, job: dict) -> str:
        if int(score.get("match_score", 0)) >= 60:
            return f"Application Update: Shortlisted for {job['title']}"
        return f"Application Update for {job['title']}"

    @staticmethod
    def _body(candidate: dict, job: dict, score: dict) -> str:
        candidate_name = candidate.get("name", "Candidate")
        match_score = int(score.get("match_score", 0))
        matched_skills = ", ".join(score.get("matched_skills", [])) or "N/A"
        missing_skills = ", ".join(score.get("missing_skills", [])) or "N/A"
        recommendation = score.get("recommendation", "Needs Review")
        summary = score.get("summary", "")

        if match_score >= 60:
            status_line = (
                "We are pleased to share that your profile has been shortlisted for the next stage."
            )
        else:
            status_line = (
                "Thank you for applying. At this stage, your profile is not selected for the next round."
            )

        return (
            f"Hello {candidate_name},\n\n"
            f"{status_line}\n\n"
            f"Role: {job['title']}\n"
            f"Match Score: {match_score}%\n"
            f"Recommendation: {recommendation}\n"
            f"Matched Skills: {matched_skills}\n"
            f"Missing Skills: {missing_skills}\n\n"
            f"Summary:\n{summary}\n\n"
            "Regards,\n"
            "HR Team"
        )

    def send_analysis_email(self, score_id: str) -> dict:
        self._ensure_smtp_config()

        score = self.scoring_service.get_score(score_id)
        candidate = self.candidate_service.get_candidate(score["candidate_id"])
        job = self.job_service.get_job(score["job_id"])

        recipient = candidate["email"]
        subject = self._subject(score, job)
        body = self._body(candidate, job, score)

        try:
            send_email(to_email=recipient, subject=subject, body=body)
        except SMTPConfigurationError as exc:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=str(exc),
            ) from exc
        except EmailDispatchError as exc:
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail=str(exc),
            ) from exc

        return {
            "sent": True,
            "recipient": recipient,
            "subject": subject,
            "message": "Analysis email sent successfully from HR account.",
        }
