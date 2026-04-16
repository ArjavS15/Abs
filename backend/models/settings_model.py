from pydantic import BaseModel, Field, ConfigDict
from datetime import datetime, timezone

class SystemSettings(BaseModel):
    model_config = ConfigDict(extra="ignore")
    grammar_checker_enabled: bool = True
    paraphraser_enabled: bool = True
    plagiarism_checker_enabled: bool = True
    ai_detector_enabled: bool = True
    humanizer_enabled: bool = True
    ai_detection_threshold: float = 0.7
    plagiarism_threshold: float = 30.0
    max_file_size_mb: int = 10
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
