from fastapi import FastAPI, APIRouter
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from datetime import datetime, timezone

# Import routes
from routes import auth, grammar, paraphrase, plagiarism, ai_detector, humanizer, upload, admin as admin_routes
from models.user_model import User
from models.settings_model import SystemSettings
from utils.auth import hash_password

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI(title="PlegiAi API", version="2.0")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ===== STARTUP EVENT =====
@app.on_event("startup")
async def startup_event():
    """Initialize database with default data"""
    
    # Create default admin if not exists
    admin_email = "admin@plegiai.com"
    admin_exists = await db.users.find_one({"email": admin_email})
    
    if not admin_exists:
        admin_user = User(
            email=admin_email,
            full_name="Admin User",
            role="admin"
        )
        admin_doc = admin_user.model_dump()
        admin_doc['created_at'] = admin_doc['created_at'].isoformat()
        admin_doc['password'] = hash_password("Admin@123")
        
        await db.users.insert_one(admin_doc)
        logger.info(f"Default admin created: {admin_email} / Admin@123")
    
    # Create default settings if not exists
    settings_exists = await db.settings.find_one()
    if not settings_exists:
        default_settings = SystemSettings()
        settings_dict = default_settings.model_dump()
        settings_dict['updated_at'] = settings_dict['updated_at'].isoformat()
        await db.settings.insert_one(settings_dict)
        logger.info("Default settings created")
    
    # Create sample plagiarism database
    doc_count = await db.documents.count_documents({})
    if doc_count == 0:
        sample_docs = [
            {
                "id": "sample_1",
                "user_id": "system",
                "title": "The Impact of Artificial Intelligence",
                "content": "Artificial intelligence has revolutionized numerous industries by automating complex tasks and providing insights through data analysis. Machine learning algorithms can now process vast amounts of information to identify patterns and make predictions with remarkable accuracy.",
                "created_at": datetime.now(timezone.utc).isoformat()
            },
            {
                "id": "sample_2",
                "user_id": "system",
                "title": "Climate Change and Its Effects",
                "content": "Climate change represents one of the most pressing challenges of our time. Rising global temperatures, melting ice caps, and extreme weather events are clear indicators of the environmental crisis we face. Immediate action is required to reduce greenhouse gas emissions and transition to renewable energy sources.",
                "created_at": datetime.now(timezone.utc).isoformat()
            },
            {
                "id": "sample_3",
                "user_id": "system",
                "title": "The Evolution of Technology",
                "content": "Technology has evolved at an unprecedented pace over the past few decades. From the advent of personal computers to smartphones and cloud computing, each innovation has transformed how we live, work, and communicate. The future promises even more groundbreaking developments in fields like quantum computing and biotechnology.",
                "created_at": datetime.now(timezone.utc).isoformat()
            }
        ]
        await db.documents.insert_many(sample_docs)
        logger.info(f"Created {len(sample_docs)} sample documents for plagiarism detection")

# ===== ROUTES =====
@api_router.get("/")
async def root():
    return {
        "message": "PlegiAi API v2.0 - AI Writing Assistant Platform",
        "features": [
            "Grammar Checker",
            "Paraphraser",
            "Plagiarism Checker",
            "AI Detector",
            "AI Humanizer",
            "File Upload",
            "Admin Panel"
        ]
    }

# Include all routers
api_router.include_router(auth.router)
api_router.include_router(grammar.router)
api_router.include_router(paraphrase.router)
api_router.include_router(plagiarism.router)
api_router.include_router(ai_detector.router)
api_router.include_router(humanizer.router)
api_router.include_router(upload.router)
api_router.include_router(admin_routes.router)

# Include the API router in the main app
app.include_router(api_router)

# CORS Middleware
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
