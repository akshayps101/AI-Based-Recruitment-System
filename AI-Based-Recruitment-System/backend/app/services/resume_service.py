from datetime import datetime, timezone
from io import BytesIO
import re
from pathlib import Path
from uuid import uuid4

from fastapi import HTTPException, UploadFile
from PyPDF2 import PdfReader

from app.db.json_store import JsonStore


SKILL_KEYWORDS = [
    "Python",
    "Java",
    "JavaScript",
    "TypeScript",
    "React",
    "Next.js",
    "Node.js",
    "FastAPI",
    "Django",
    "Flask",
    "SQL",
    "PostgreSQL",
    "MySQL",
    "MongoDB",
    "Redis",
    "Docker",
    "Kubernetes",
    "AWS",
    "Azure",
    "GCP",
    "TensorFlow",
    "PyTorch",
    "Machine Learning",
    "Deep Learning",
    "NLP",
    "Computer Vision",
    "MLOps",
    "Git",
    "CI/CD",
    "REST API",
    "Tailwind CSS",
]


class ResumeService:
    def __init__(self, store: JsonStore) -> None:
        self.store = store

    @staticmethod
    def _extract_email(text: str) -> str:
        match = re.search(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}", text)
        return match.group(0) if match else ""

    @staticmethod
    def _extract_phone(text: str) -> str:
        matches = re.findall(r"(?:\+?\d[\d\-\s().]{7,}\d)", text)
        for value in matches:
            digits = re.sub(r"\D", "", value)
            if 8 <= len(digits) <= 15:
                return value.strip()
        return ""

    @staticmethod
    def _extract_name(text: str, filename: str) -> str:
        lines = [line.strip() for line in text.splitlines() if line.strip()]
        skip_tokens = {"resume", "curriculum", "vitae", "email", "phone", "contact", "linkedin"}

        for line in lines[:12]:
            lowered = line.lower()
            if any(token in lowered for token in skip_tokens):
                continue
            if "@" in line or re.search(r"\d", line):
                continue
            if len(line.split()) < 2 or len(line.split()) > 4:
                continue
            if not re.match(r"^[A-Za-z][A-Za-z.\- ]+[A-Za-z.]$", line):
                continue
            return line.title()

        base_name = Path(filename).stem
        candidate = re.sub(r"[_\-]+", " ", base_name).strip()
        if candidate and len(candidate.split()) <= 5:
            return candidate.title()
        return ""

    @staticmethod
    def _extract_location(text: str) -> str:
        labeled_match = re.search(
            r"(?:location|address)\s*[:\-]\s*([A-Za-z][A-Za-z\s]+,\s*[A-Za-z.\s]{2,})",
            text,
            flags=re.IGNORECASE,
        )
        if labeled_match:
            return " ".join(labeled_match.group(1).split())

        for line in text.splitlines():
            candidate = line.strip()
            if len(candidate) < 4 or len(candidate) > 60:
                continue
            if "@" in candidate or re.search(r"\d", candidate):
                continue
            if re.match(r"^[A-Za-z][A-Za-z.\s]+,\s*[A-Za-z.\s]{2,}$", candidate):
                return candidate
        return ""

    @staticmethod
    def _extract_years_experience(text: str) -> float:
        matches = re.findall(r"(\d{1,2}(?:\.\d+)?)\s*\+?\s*(?:years?|yrs?)", text, flags=re.IGNORECASE)
        values = [float(value) for value in matches]
        if not values:
            return 0
        return min(max(values), 50)

    @staticmethod
    def _extract_skills(text: str) -> list[str]:
        text_lower = text.lower()
        detected: list[str] = []
        for skill in SKILL_KEYWORDS:
            pattern = r"\b" + re.escape(skill.lower()) + r"\b"
            if re.search(pattern, text_lower):
                detected.append(skill)
        return detected

    @staticmethod
    def _extract_summary(text: str) -> str:
        lines = [line.strip() for line in text.splitlines() if line.strip()]
        cleaned_lines = [
            line
            for line in lines
            if "@" not in line and "linkedin.com" not in line.lower() and not re.search(r"\+?\d", line)
        ]
        if not cleaned_lines:
            return ""

        heading_indexes = [
            index
            for index, line in enumerate(cleaned_lines)
            if line.lower() in {"summary", "professional summary", "profile", "objective"}
        ]
        if heading_indexes:
            start = heading_indexes[0] + 1
            summary_lines = cleaned_lines[start : start + 3]
            summary = " ".join(summary_lines).strip()
            return summary[:320]

        summary = " ".join(cleaned_lines[:3]).strip()
        return summary[:320]

    def _build_auto_profile(self, text: str, filename: str) -> dict:
        return {
            "name": self._extract_name(text, filename),
            "email": self._extract_email(text),
            "phone": self._extract_phone(text),
            "location": self._extract_location(text),
            "years_experience": self._extract_years_experience(text),
            "skills": self._extract_skills(text),
            "summary": self._extract_summary(text),
        }

    async def parse_resume(self, file: UploadFile) -> dict:
        file_bytes = await file.read()
        if not file_bytes:
            raise HTTPException(status_code=400, detail="Uploaded file is empty.")

        if file.content_type not in {"application/pdf", "application/octet-stream"}:
            raise HTTPException(status_code=400, detail="Only PDF files are supported.")

        try:
            pdf_reader = PdfReader(BytesIO(file_bytes))
        except Exception as exc:
            raise HTTPException(
                status_code=400,
                detail="Unable to parse PDF. Please upload a valid resume file.",
            ) from exc

        extracted_pages = [(page.extract_text() or "").strip() for page in pdf_reader.pages]
        extracted_text = "\n".join(filter(None, extracted_pages)).strip()
        if not extracted_text:
            extracted_text = "No readable text was extracted from this PDF."

        filename = file.filename or "resume.pdf"
        parsed_resume = {
            "id": str(uuid4()),
            "filename": filename,
            "page_count": len(pdf_reader.pages),
            "file_size": len(file_bytes),
            "extracted_text": extracted_text,
            "text_preview": (
                f"{extracted_text[:500]}..." if len(extracted_text) > 500 else extracted_text
            ),
            "auto_profile": self._build_auto_profile(extracted_text, filename),
            "parsed_at": datetime.now(timezone.utc).isoformat(),
        }

        self.store.append_item(parsed_resume)
        return parsed_resume

    async def parse_resumes(self, files: list[UploadFile]) -> list[dict]:
        if not files:
            raise HTTPException(status_code=400, detail="Upload at least one resume file.")

        parsed_resumes: list[dict] = []
        for file in files:
            parsed_resumes.append(await self.parse_resume(file))
        return parsed_resumes

    def get_resume(self, resume_id: str) -> dict:
        resume = self.store.get_by_id(resume_id)
        if not resume:
            raise HTTPException(status_code=404, detail="Resume not found.")
        return resume
