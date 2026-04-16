from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from models.user_model import User
from models.logs_model import ActivityLog
from services.gemini_service import GeminiService
from utils.auth import get_current_user

router = APIRouter(prefix="/ai-detector", tags=["AI Detector"])

class AIDetectRequest(BaseModel):
    text: str

@router.post("/")
async def detect_ai(
    request: AIDetectRequest,
    current_user: User = Depends(get_current_user)
):
    """Detect AI-generated content using perplexity-based analysis"""
    from server import db
    
    # Check if feature is enabled
    settings = await db.settings.find_one()
    if settings and not settings.get('ai_detector_enabled', True):
        raise HTTPException(status_code=503, detail="AI detector is currently disabled")
    
    service = GeminiService()
    result = await service.detect_ai_via_perplexity(request.text)
    
    # Get threshold from settings
    threshold = settings.get('ai_detection_threshold', 70.0) if settings else 70.0
    
    # Apply threshold
    is_ai = result['ai_probability'] >= threshold
    
    # Log activity
    log = ActivityLog(
        user_id=current_user.id,
        user_email=current_user.email,
        action="ai_detect",
        input_text=request.text[:200],
        output_data={
            "ai_probability": result['ai_probability'],
            "verdict": result['verdict']
        }
    )
    log_doc = log.model_dump()
    log_doc['timestamp'] = log_doc['timestamp'].isoformat()
    await db.activity_logs.insert_one(log_doc)
    
    return {
        **result,
        "is_ai": is_ai,
        "threshold": threshold
    }
