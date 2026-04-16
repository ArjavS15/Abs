from pydantic import BaseModel, Field, ConfigDict
from typing import Literal, Optional, Dict, Any
from datetime import datetime, timezone
import uuid

class ActivityLog(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    user_email: str
    action: Literal["grammar_check", "paraphrase", "plagiarism_check", "ai_detect", "humanize", "file_upload"]
    input_text: Optional[str] = None
    output_data: Optional[Dict[str, Any]] = None
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    ip_address: Optional[str] = None
