from fastapi import FastAPI, APIRouter, HTTPException, Depends, status, UploadFile, File, Form
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Literal
import uuid
from datetime import datetime, timezone, timedelta
import jwt
from passlib.context import CryptContext
import random

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
SECRET_KEY = os.environ.get('SECRET_KEY', 'your-secret-key-change-in-production-2024')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30 * 24 * 60  # 30 days

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


# ===== MODELS =====
class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    full_name: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Token(BaseModel):
    access_token: str
    token_type: str
    user: User

class AnalyzeRequest(BaseModel):
    type: Literal["text", "image", "video"]
    data: Optional[str] = None  # For text analysis

class AnalyzeResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    prediction: Literal["AI Generated", "Human Written", "Mixed"]
    confidence: float
    type: Literal["text", "image", "video"]
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class HumanizeRequest(BaseModel):
    text: str

class HumanizeResponse(BaseModel):
    original_text: str
    humanized_text: str

class HistoryItem(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    prediction: str
    confidence: float
    type: str
    timestamp: datetime
    preview: Optional[str] = None


# ===== HELPER FUNCTIONS =====
def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> User:
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid authentication credentials")
        
        user_doc = await db.users.find_one({"id": user_id}, {"_id": 0, "password": 0})
        if user_doc is None:
            raise HTTPException(status_code=401, detail="User not found")
        
        # Convert ISO string timestamp back to datetime
        if isinstance(user_doc.get('created_at'), str):
            user_doc['created_at'] = datetime.fromisoformat(user_doc['created_at'])
        
        return User(**user_doc)
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.JWTError:
        raise HTTPException(status_code=401, detail="Could not validate credentials")


def mock_ai_detection(content_type: str, data: Optional[str] = None) -> tuple[str, float]:
    """Mock AI detection logic - returns random results for MVP"""
    predictions = ["AI Generated", "Human Written", "Mixed"]
    
    # Generate somewhat realistic random results
    rand = random.random()
    
    if rand < 0.4:
        prediction = "AI Generated"
        confidence = random.uniform(65, 98)
    elif rand < 0.8:
        prediction = "Human Written"
        confidence = random.uniform(60, 95)
    else:
        prediction = "Mixed"
        confidence = random.uniform(50, 75)
    
    return prediction, round(confidence, 2)


# ===== ROUTES =====
@api_router.get("/")
async def root():
    return {"message": "PlegiAi API v1.0"}


# Authentication endpoints
@api_router.post("/auth/register", response_model=Token, status_code=status.HTTP_201_CREATED)
async def register(user_data: UserCreate):
    # Check if user exists
    existing_user = await db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create new user
    user = User(
        email=user_data.email,
        full_name=user_data.full_name
    )
    
    user_doc = user.model_dump()
    user_doc['created_at'] = user_doc['created_at'].isoformat()
    user_doc['password'] = hash_password(user_data.password)
    
    await db.users.insert_one(user_doc)
    
    # Create access token
    access_token = create_access_token(data={"sub": user.id})
    
    return Token(access_token=access_token, token_type="bearer", user=user)


@api_router.post("/auth/login", response_model=Token)
async def login(credentials: UserLogin):
    # Find user
    user_doc = await db.users.find_one({"email": credentials.email})
    if not user_doc:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    # Verify password
    if not verify_password(credentials.password, user_doc['password']):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    # Remove sensitive data
    user_doc.pop('password', None)
    user_doc.pop('_id', None)
    
    # Convert ISO string timestamp back to datetime
    if isinstance(user_doc.get('created_at'), str):
        user_doc['created_at'] = datetime.fromisoformat(user_doc['created_at'])
    
    user = User(**user_doc)
    
    # Create access token
    access_token = create_access_token(data={"sub": user.id})
    
    return Token(access_token=access_token, token_type="bearer", user=user)


# Analysis endpoint
@api_router.post("/analyze", response_model=AnalyzeResponse)
async def analyze_content(
    type: str = Form(...),
    data: Optional[str] = Form(None),
    file: Optional[UploadFile] = File(None),
    current_user: User = Depends(get_current_user)
):
    """Unified endpoint for text, image, and video analysis"""
    
    # Validate type
    if type not in ["text", "image", "video"]:
        raise HTTPException(status_code=400, detail="Invalid type. Must be 'text', 'image', or 'video'")
    
    # Validate input
    if type == "text" and not data:
        raise HTTPException(status_code=400, detail="Text data is required for text analysis")
    
    if type in ["image", "video"] and not file:
        raise HTTPException(status_code=400, detail=f"File is required for {type} analysis")
    
    # Mock AI detection
    prediction, confidence = mock_ai_detection(type, data)
    
    # Create analysis result
    result = AnalyzeResponse(
        prediction=prediction,
        confidence=confidence,
        type=type
    )
    
    # Store in history
    history_doc = result.model_dump()
    history_doc['timestamp'] = history_doc['timestamp'].isoformat()
    history_doc['user_id'] = current_user.id
    history_doc['preview'] = data[:100] if data else f"Uploaded {type}"
    
    await db.analysis_history.insert_one(history_doc)
    
    return result


# Humanize endpoint (mocked)
@api_router.post("/humanize", response_model=HumanizeResponse)
async def humanize_text(
    request: HumanizeRequest,
    current_user: User = Depends(get_current_user)
):
    """Mock humanization endpoint - adds slight variations to text"""
    
    # Mock humanization - just adds a simple transformation
    humanized = request.text.replace("AI", "human intelligence").replace("artificial", "natural")
    humanized = f"{humanized} (This is a mock humanization for MVP purposes)"
    
    # Store in humanization history
    history_doc = {
        "id": str(uuid.uuid4()),
        "user_id": current_user.id,
        "original_text": request.text,
        "humanized_text": humanized,
        "timestamp": datetime.now(timezone.utc).isoformat()
    }
    
    await db.humanization_history.insert_one(history_doc)
    
    return HumanizeResponse(
        original_text=request.text,
        humanized_text=humanized
    )


# History endpoint
@api_router.get("/history", response_model=List[HistoryItem])
async def get_history(
    current_user: User = Depends(get_current_user),
    limit: int = 50
):
    """Get user's analysis history"""
    
    history_docs = await db.analysis_history.find(
        {"user_id": current_user.id},
        {"_id": 0}
    ).sort("timestamp", -1).limit(limit).to_list(limit)
    
    # Convert ISO string timestamps back to datetime
    for doc in history_docs:
        if isinstance(doc.get('timestamp'), str):
            doc['timestamp'] = datetime.fromisoformat(doc['timestamp'])
    
    return history_docs


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
