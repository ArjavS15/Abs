from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from models.user_model import User
from models.logs_model import ActivityLog
from models.document_model import Document
from services.similarity import SimilarityService
from utils.auth import get_current_user

router = APIRouter(prefix="/plagiarism", tags=["Plagiarism"])

class PlagiarismCheckRequest(BaseModel):
    text: str

@router.post("/check")
async def check_plagiarism(
    request: PlagiarismCheckRequest,
    current_user: User = Depends(get_current_user)
):
    """Check plagiarism using TF-IDF and cosine similarity"""
    from server import db
    
    # Check if feature is enabled
    settings = await db.settings.find_one()
    if settings and not settings.get('plagiarism_checker_enabled', True):
        raise HTTPException(status_code=503, detail="Plagiarism checker is currently disabled")
    
    # Get documents from database for comparison
    documents = await db.documents.find({}, {"_id": 0}).to_list(1000)
    
    # Calculate plagiarism
    service = SimilarityService()
    result = service.calculate_plagiarism(request.text, documents)
    
    # Log activity
    log = ActivityLog(
        user_id=current_user.id,
        user_email=current_user.email,
        action="plagiarism_check",
        input_text=request.text[:200],
        output_data={"plagiarism_percentage": result['plagiarism_percentage']}
    )
    log_doc = log.model_dump()
    log_doc['timestamp'] = log_doc['timestamp'].isoformat()
    await db.activity_logs.insert_one(log_doc)
    
    # Store user's document in database for future comparisons (optional)
    doc = Document(
        user_id=current_user.id,
        title=f"Document by {current_user.email}",
        content=request.text
    )
    doc_dict = doc.model_dump()
    doc_dict['created_at'] = doc_dict['created_at'].isoformat()
    await db.documents.insert_one(doc_dict)
    
    return result
