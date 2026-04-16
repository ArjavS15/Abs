from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from models.user_model import User
from models.logs_model import ActivityLog
from services.gemini_service import GeminiService
from utils.auth import get_current_user

router = APIRouter(prefix="/humanizer", tags=["Humanizer"])

class HumanizeRequest(BaseModel):
    text: str

@router.post("/")
async def humanize_text(
    request: HumanizeRequest,
    current_user: User = Depends(get_current_user)
):
    """Humanize AI-generated text using Gemini"""
    from server import db
    
    # Check if feature is enabled
    settings = await db.settings.find_one()
    if settings and not settings.get('humanizer_enabled', True):
        raise HTTPException(status_code=503, detail="Humanizer is currently disabled")
    
    service = GeminiService()
    humanized_text = await service.humanize(request.text)
    
    # Log activity
    log = ActivityLog(
        user_id=current_user.id,
        user_email=current_user.email,
        action="humanize",
        input_text=request.text[:200],
        output_data={}
    )
    log_doc = log.model_dump()
    log_doc['timestamp'] = log_doc['timestamp'].isoformat()
    await db.activity_logs.insert_one(log_doc)
    
    return {
        "original_text": request.text,
        "humanized_text": humanized_text
    }
