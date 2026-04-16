from fastapi import APIRouter, HTTPException, Depends, UploadFile, File
from models.user_model import User
from models.logs_model import ActivityLog
from services.file_processor import FileProcessor
from utils.auth import get_current_user
import os

router = APIRouter(prefix="/upload", tags=["File Upload"])

ALLOWED_EXTENSIONS = ['.pdf', '.docx', '.doc', '.pptx', '.ppt', '.txt']

@router.post("/file")
async def upload_file(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user)
):
    """Upload and extract text from file"""
    from server import db
    
    # Get max file size from settings
    settings = await db.settings.find_one()
    max_size_mb = settings.get('max_file_size_mb', 10) if settings else 10
    
    # Get file extension
    file_extension = os.path.splitext(file.filename)[1].lower()
    
    # Validate file type
    if file_extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"File type not supported. Allowed: {', '.join(ALLOWED_EXTENSIONS)}"
        )
    
    # Read file content
    content = await file.read()
    
    # Check file size
    file_size_mb = len(content) / (1024 * 1024)
    if file_size_mb > max_size_mb:
        raise HTTPException(
            status_code=400,
            detail=f"File size exceeds maximum of {max_size_mb}MB"
        )
    
    # Extract text
    extracted_text = await FileProcessor.extract_text_from_file(content, file_extension)
    
    if not extracted_text:
        raise HTTPException(
            status_code=400,
            detail="Could not extract text from file"
        )
    
    # Log activity
    log = ActivityLog(
        user_id=current_user.id,
        user_email=current_user.email,
        action="file_upload",
        input_text=None,
        output_data={
            "filename": file.filename,
            "file_type": file_extension,
            "file_size_mb": round(file_size_mb, 2)
        }
    )
    log_doc = log.model_dump()
    log_doc['timestamp'] = log_doc['timestamp'].isoformat()
    await db.activity_logs.insert_one(log_doc)
    
    return {
        "filename": file.filename,
        "file_type": file_extension,
        "file_size_mb": round(file_size_mb, 2),
        "extracted_text": extracted_text,
        "text_length": len(extracted_text)
    }
