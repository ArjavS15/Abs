from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Literal
from models.user_model import User
from models.logs_model import ActivityLog
from services.gemini_service import GeminiService
from utils.auth import get_current_user

router = APIRouter(prefix="/paraphrase", tags=["Paraphrase"])

class ParaphraseRequest(BaseModel):
    text: str
    mode: Literal["standard", "fluency", "formal", "creative"] = "standard"
    strength: int = 5

@router.post("/")
async def paraphrase_text(
    request: ParaphraseRequest,
    current_user: User = Depends(get_current_user)
):
    """Paraphrase text using Gemini API"""
    from server import db
    
    # Check if feature is enabled
    settings = await db.settings.find_one()
    if settings and not settings.get('paraphraser_enabled', True):
        raise HTTPException(status_code=503, detail="Paraphraser is currently disabled")
    
    # Validate strength
    if not 1 <= request.strength <= 10:
        raise HTTPException(status_code=400, detail="Strength must be between 1 and 10")
    
    service = GeminiService()
    paraphrased_text = await service.paraphrase(request.text, request.mode, request.strength)
    
    # Log activity
    log = ActivityLog(
        user_id=current_user.id,
        user_email=current_user.email,
        action="paraphrase",
        input_text=request.text[:200],
        output_data={"mode": request.mode, "strength": request.strength}
    )
    log_doc = log.model_dump()
    log_doc['timestamp'] = log_doc['timestamp'].isoformat()
    await db.activity_logs.insert_one(log_doc)
    
    return {
        "original_text": request.text,
        "paraphrased_text": paraphrased_text,
        "mode": request.mode,
        "strength": request.strength
    }
