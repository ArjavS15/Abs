from fastapi import APIRouter, HTTPException, Depends
from models.user_model import User
from models.settings_model import SystemSettings
from utils.auth import require_admin
from typing import List, Dict, Any
from datetime import datetime
from pydantic import BaseModel

router = APIRouter(prefix="/admin", tags=["Admin"])

# ===== USER MANAGEMENT =====
@router.get("/users")
async def get_all_users(
    admin: User = Depends(require_admin)
):
    """Get all users"""
    from server import db
    users = await db.users.find({}, {"_id": 0, "password": 0}).to_list(1000)
    
    # Convert timestamps
    for user in users:
        if isinstance(user.get('created_at'), str):
            user['created_at'] = datetime.fromisoformat(user['created_at'])
    
    return {"users": users, "total": len(users)}

@router.delete("/users/{user_id}")
async def delete_user(
    user_id: str,
    admin: User = Depends(require_admin)
):
    """Delete a user"""
    from server import db
    result = await db.users.delete_one({"id": user_id})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    
    return {"message": "User deleted successfully"}

class UpdateUserStatusRequest(BaseModel):
    is_active: bool

@router.patch("/users/{user_id}/status")
async def update_user_status(
    user_id: str,
    request: UpdateUserStatusRequest,
    admin: User = Depends(require_admin)
):
    """Block or unblock a user"""
    from server import db
    result = await db.users.update_one(
        {"id": user_id},
        {"$set": {"is_active": request.is_active}}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    
    status = "activated" if request.is_active else "deactivated"
    return {"message": f"User {status} successfully"}

# ===== CONTENT MONITORING =====
@router.get("/logs")
async def get_activity_logs(
    admin: User = Depends(require_admin),
    limit: int = 100,
    action: str = None
):
    """Get activity logs"""
    from server import db
    query = {}
    if action:
        query["action"] = action
    
    logs = await db.activity_logs.find(query, {"_id": 0}).sort("timestamp", -1).limit(limit).to_list(limit)
    
    # Convert timestamps
    for log in logs:
        if isinstance(log.get('timestamp'), str):
            log['timestamp'] = datetime.fromisoformat(log['timestamp'])
    
    return {"logs": logs, "total": len(logs)}

@router.get("/documents")
async def get_all_documents(
    admin: User = Depends(require_admin),
    limit: int = 50
):
    """Get all uploaded documents"""
    from server import db
    docs = await db.documents.find({}, {"_id": 0}).sort("created_at", -1).limit(limit).to_list(limit)
    
    # Convert timestamps
    for doc in docs:
        if isinstance(doc.get('created_at'), str):
            doc['created_at'] = datetime.fromisoformat(doc['created_at'])
    
    return {"documents": docs, "total": len(docs)}

@router.delete("/documents/{document_id}")
async def delete_document(
    document_id: str,
    admin: User = Depends(require_admin)
):
    """Delete a document"""
    from server import db
    result = await db.documents.delete_one({"id": document_id})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Document not found")
    
    return {"message": "Document deleted successfully"}

# ===== ANALYTICS =====
@router.get("/analytics")
async def get_analytics(
    admin: User = Depends(require_admin)
):
    """Get platform analytics"""
    from server import db
    
    # Total users
    total_users = await db.users.count_documents({"role": "user"})
    active_users = await db.users.count_documents({"role": "user", "is_active": True})
    
    # Total checks
    total_checks = await db.activity_logs.count_documents({})
    
    # Checks by type
    grammar_checks = await db.activity_logs.count_documents({"action": "grammar_check"})
    plagiarism_checks = await db.activity_logs.count_documents({"action": "plagiarism_check"})
    ai_detections = await db.activity_logs.count_documents({"action": "ai_detect"})
    paraphrases = await db.activity_logs.count_documents({"action": "paraphrase"})
    humanizations = await db.activity_logs.count_documents({"action": "humanize"})
    file_uploads = await db.activity_logs.count_documents({"action": "file_upload"})
    
    # AI vs Human statistics (from AI detection logs)
    ai_logs = await db.activity_logs.find(
        {"action": "ai_detect"},
        {"output_data": 1, "_id": 0}
    ).to_list(1000)
    
    ai_count = sum(1 for log in ai_logs if log.get("output_data", {}).get("verdict") == "AI")
    human_count = len(ai_logs) - ai_count
    
    return {
        "users": {
            "total": total_users,
            "active": active_users,
            "inactive": total_users - active_users
        },
        "checks": {
            "total": total_checks,
            "grammar": grammar_checks,
            "plagiarism": plagiarism_checks,
            "ai_detection": ai_detections,
            "paraphrase": paraphrases,
            "humanize": humanizations,
            "file_uploads": file_uploads
        },
        "ai_detection_stats": {
            "ai_generated": ai_count,
            "human_written": human_count,
            "total_analyzed": len(ai_logs)
        }
    }

# ===== SYSTEM SETTINGS =====
@router.get("/settings")
async def get_settings(
    admin: User = Depends(require_admin)
):
    """Get system settings"""
    from server import db
    settings = await db.settings.find_one({}, {"_id": 0})
    
    if not settings:
        # Create default settings
        default_settings = SystemSettings()
        settings_dict = default_settings.model_dump()
        settings_dict['updated_at'] = settings_dict['updated_at'].isoformat()
        await db.settings.insert_one(settings_dict)
        return default_settings.model_dump()
    
    return settings

class UpdateSettingsRequest(BaseModel):
    grammar_checker_enabled: bool = None
    paraphraser_enabled: bool = None
    plagiarism_checker_enabled: bool = None
    ai_detector_enabled: bool = None
    humanizer_enabled: bool = None
    ai_detection_threshold: float = None
    plagiarism_threshold: float = None
    max_file_size_mb: int = None

@router.patch("/settings")
async def update_settings(
    request: UpdateSettingsRequest,
    admin: User = Depends(require_admin)
):
    """Update system settings"""
    from server import db
    from datetime import timezone
    
    # Build update dict with only provided fields
    update_data = {k: v for k, v in request.model_dump().items() if v is not None}
    
    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")
    
    # Add timestamp
    update_data['updated_at'] = datetime.now(timezone.utc).isoformat()
    
    # Upsert settings
    await db.settings.update_one(
        {},
        {"$set": update_data},
        upsert=True
    )
    
    return {"message": "Settings updated successfully", "updated_fields": list(update_data.keys())}
