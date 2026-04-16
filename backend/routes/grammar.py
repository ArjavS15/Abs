from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from models.user_model import User
from models.logs_model import ActivityLog
from services.language_tool import LanguageToolService
from utils.auth import get_current_user
from datetime import datetime, timezone

router = APIRouter(prefix="/grammar", tags=["Grammar"])

class GrammarCheckRequest(BaseModel):
    text: str
    language: str = "en-US"

@router.post("/check")
async def check_grammar(
    request: GrammarCheckRequest,
    current_user: User = Depends(get_current_user)
):
    """Check grammar using LanguageTool API"""
    from server import db
    
    # Check if feature is enabled
    settings = await db.settings.find_one()
    if settings and not settings.get('grammar_checker_enabled', True):
        raise HTTPException(status_code=503, detail="Grammar checker is currently disabled")
    
    service = LanguageToolService()
    result = await service.check_grammar(request.text, request.language)
    
    # Log activity
    log = ActivityLog(
        user_id=current_user.id,
        user_email=current_user.email,
        action="grammar_check",
        input_text=request.text[:200],
        output_data={"total_errors": result.get('total_errors', 0)}
    )
    log_doc = log.model_dump()
    log_doc['timestamp'] = log_doc['timestamp'].isoformat()
    await db.activity_logs.insert_one(log_doc)
    
    return result
