from fastapi import APIRouter, Depends, File, UploadFile, status

from app.core.dependencies import get_resume_service
from app.models.schemas import ResumeBatchParseResponse, ResumeParseResponse
from app.services.resume_service import ResumeService

router = APIRouter(prefix="/resumes", tags=["Resumes"])


def _build_resume_response(parsed: dict) -> ResumeParseResponse:
    return ResumeParseResponse(
        resume_id=parsed["id"],
        filename=parsed["filename"],
        page_count=parsed["page_count"],
        file_size=parsed["file_size"],
        extracted_text=parsed["extracted_text"],
        text_preview=parsed["text_preview"],
        auto_profile=parsed.get("auto_profile", {}),
        parsed_at=parsed["parsed_at"],
    )


@router.post("/upload", response_model=ResumeParseResponse, status_code=status.HTTP_201_CREATED)
async def upload_resume(
    file: UploadFile = File(...),
    service: ResumeService = Depends(get_resume_service),
) -> ResumeParseResponse:
    parsed = await service.parse_resume(file)
    return _build_resume_response(parsed)


@router.post(
    "/upload-batch",
    response_model=ResumeBatchParseResponse,
    status_code=status.HTTP_201_CREATED,
)
async def upload_resumes(
    files: list[UploadFile] = File(...),
    service: ResumeService = Depends(get_resume_service),
) -> ResumeBatchParseResponse:
    parsed_resumes = await service.parse_resumes(files)
    return ResumeBatchParseResponse(
        resumes=[_build_resume_response(parsed) for parsed in parsed_resumes],
    )


@router.get("/{resume_id}", response_model=ResumeParseResponse)
def get_resume(
    resume_id: str,
    service: ResumeService = Depends(get_resume_service),
) -> ResumeParseResponse:
    parsed = service.get_resume(resume_id)
    return _build_resume_response(parsed)
