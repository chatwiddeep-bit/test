from fastapi import FastAPI, APIRouter, HTTPException, UploadFile, File, Form
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime
import base64


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class RelativeInfo(BaseModel):
    name: str
    relation: str
    occupation: Optional[str] = None
    phone: Optional[str] = None

class AddressInfo(BaseModel):
    street: Optional[str] = None
    city: str
    state: str
    country: str = "India"
    pincode: Optional[str] = None

class PersonalInfo(BaseModel):
    name: str
    dob: str  # Date of birth as string (YYYY-MM-DD)
    gender: str  # Male, Female, Other
    religion: Optional[str] = None
    caste: Optional[str] = None
    education: Optional[str] = None
    occupation: Optional[str] = None
    income: Optional[str] = None
    height: Optional[str] = None
    marital_status: str = "Never Married"  # Never Married, Divorced, Widowed

class ContactInfo(BaseModel):
    phone: str
    email: Optional[str] = None

class ProfileCreate(BaseModel):
    personal_info: PersonalInfo
    hobbies: List[str] = []
    address: AddressInfo
    relatives: List[RelativeInfo] = []
    contact: ContactInfo
    photos: List[str] = []  # base64 encoded images
    about_me: Optional[str] = None
    partner_preference: Optional[str] = None

class Profile(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    personal_info: PersonalInfo
    hobbies: List[str] = []
    address: AddressInfo
    relatives: List[RelativeInfo] = []
    contact: ContactInfo
    photos: List[str] = []  # base64 encoded images
    about_me: Optional[str] = None
    partner_preference: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class ProfileUpdate(BaseModel):
    personal_info: Optional[PersonalInfo] = None
    hobbies: Optional[List[str]] = None
    address: Optional[AddressInfo] = None
    relatives: Optional[List[RelativeInfo]] = None
    contact: Optional[ContactInfo] = None
    photos: Optional[List[str]] = None
    about_me: Optional[str] = None
    partner_preference: Optional[str] = None

# API Routes
@api_router.get("/")
async def root():
    return {"message": "Matrimony App API"}

@api_router.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.utcnow().isoformat()}

# Create Profile
@api_router.post("/profiles", response_model=Profile)
async def create_profile(profile_data: ProfileCreate):
    profile = Profile(**profile_data.dict())
    profile_dict = profile.dict()
    profile_dict['created_at'] = profile.created_at
    profile_dict['updated_at'] = profile.updated_at
    await db.profiles.insert_one(profile_dict)
    return profile

# Get All Profiles
@api_router.get("/profiles", response_model=List[Profile])
async def get_profiles(
    gender: Optional[str] = None,
    city: Optional[str] = None,
    religion: Optional[str] = None,
    min_age: Optional[int] = None,
    max_age: Optional[int] = None,
    limit: int = 50,
    skip: int = 0
):
    query = {}
    if gender:
        query["personal_info.gender"] = gender
    if city:
        query["address.city"] = {"$regex": city, "$options": "i"}
    if religion:
        query["personal_info.religion"] = {"$regex": religion, "$options": "i"}
    
    profiles = await db.profiles.find(query).skip(skip).limit(limit).sort("created_at", -1).to_list(limit)
    return [Profile(**profile) for profile in profiles]

# Get Single Profile
@api_router.get("/profiles/{profile_id}", response_model=Profile)
async def get_profile(profile_id: str):
    profile = await db.profiles.find_one({"id": profile_id})
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    return Profile(**profile)

# Update Profile
@api_router.put("/profiles/{profile_id}", response_model=Profile)
async def update_profile(profile_id: str, profile_update: ProfileUpdate):
    existing = await db.profiles.find_one({"id": profile_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Profile not found")
    
    update_data = {k: v for k, v in profile_update.dict().items() if v is not None}
    update_data['updated_at'] = datetime.utcnow()
    
    if update_data:
        await db.profiles.update_one({"id": profile_id}, {"$set": update_data})
    
    updated_profile = await db.profiles.find_one({"id": profile_id})
    return Profile(**updated_profile)

# Delete Profile
@api_router.delete("/profiles/{profile_id}")
async def delete_profile(profile_id: str):
    result = await db.profiles.delete_one({"id": profile_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Profile not found")
    return {"message": "Profile deleted successfully"}

# Add Photo to Profile
@api_router.post("/profiles/{profile_id}/photos")
async def add_photo(profile_id: str, photo: str = Form(...)):
    existing = await db.profiles.find_one({"id": profile_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Profile not found")
    
    await db.profiles.update_one(
        {"id": profile_id},
        {
            "$push": {"photos": photo},
            "$set": {"updated_at": datetime.utcnow()}
        }
    )
    return {"message": "Photo added successfully"}

# Search Profiles
@api_router.get("/profiles/search/{query}")
async def search_profiles(query: str):
    profiles = await db.profiles.find({
        "$or": [
            {"personal_info.name": {"$regex": query, "$options": "i"}},
            {"address.city": {"$regex": query, "$options": "i"}},
            {"personal_info.occupation": {"$regex": query, "$options": "i"}}
        ]
    }).limit(20).to_list(20)
    return [Profile(**profile) for profile in profiles]

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
