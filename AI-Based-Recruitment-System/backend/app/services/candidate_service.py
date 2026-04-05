from datetime import datetime, timezone
from uuid import uuid4

from fastapi import HTTPException

from app.db.json_store import JsonStore
from app.models.schemas import CandidateCreateRequest


class CandidateService:
    def __init__(self, store: JsonStore) -> None:
        self.store = store

    @staticmethod
    def _normalize_skills(skills: list[str]) -> list[str]:
        normalized: list[str] = []
        seen: set[str] = set()
        for skill in skills:
            skill_name = skill.strip()
            if not skill_name:
                continue
            key = skill_name.lower()
            if key in seen:
                continue
            seen.add(key)
            normalized.append(skill_name)
        return normalized

    def create_candidate(self, payload: CandidateCreateRequest) -> dict:
        candidate = payload.model_dump()
        candidate["id"] = str(uuid4())
        candidate["skills"] = self._normalize_skills(candidate.get("skills", []))
        candidate["created_at"] = datetime.now(timezone.utc).isoformat()
        self.store.append_item(candidate)
        return candidate

    def list_candidates(self) -> list[dict]:
        candidates = self.store.list_items()
        candidates.sort(key=lambda item: item.get("created_at", ""), reverse=True)
        return candidates

    def get_candidate(self, candidate_id: str) -> dict:
        candidate = self.store.get_by_id(candidate_id)
        if not candidate:
            raise HTTPException(status_code=404, detail="Candidate not found.")
        return candidate
