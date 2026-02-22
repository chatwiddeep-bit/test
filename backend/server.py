from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional, Literal
import uuid
from datetime import datetime, timedelta
import jwt
from passlib.context import CryptContext


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
SECRET_KEY = os.environ.get('JWT_SECRET', 'matrimony-secret-key-2024')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_DAYS = 30

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Create the main app
app = FastAPI(title="Matrimony App API")
api_router = APIRouter(prefix="/api")
security = HTTPBearer()

# Maharashtra Districts
MAHARASHTRA_DISTRICTS = [
    "Ahmednagar", "Akola", "Amravati", "Aurangabad", "Beed", "Bhandara",
    "Buldhana", "Chandrapur", "Dhule", "Gadchiroli", "Gondia", "Hingoli",
    "Jalgaon", "Jalna", "Kolhapur", "Latur", "Mumbai City", "Mumbai Suburban",
    "Nagpur", "Nanded", "Nandurbar", "Nashik", "Osmanabad", "Palghar",
    "Parbhani", "Pune", "Raigad", "Ratnagiri", "Sangli", "Satara",
    "Sindhudurg", "Solapur", "Thane", "Wardha", "Washim", "Yavatmal"
]

# ===================== MODELS =====================

class UserRole(str):
    SUPER_ADMIN = "super_admin"
    EDITOR = "editor"
    USER = "user"

class UserRegister(BaseModel):
    name: str
    email: EmailStr
    phone: str
    password: str
    gender: Literal["Male", "Female"]

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    name: str
    email: str
    phone: str
    gender: str
    role: str
    is_paid: bool
    is_active: bool
    created_at: datetime

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse

class RelativeInfo(BaseModel):
    name: str
    relation: str
    occupation: Optional[str] = None
    phone: Optional[str] = None

class AddressInfo(BaseModel):
    district: str  # Maharashtra district
    village_town: Optional[str] = None
    full_address: Optional[str] = None

class PersonalInfo(BaseModel):
    name: str
    dob: str
    gender: Literal["Male", "Female"]
    religion: Optional[str] = None
    caste: Optional[str] = None
    education: Optional[str] = None
    occupation: Optional[str] = None
    income: Optional[str] = None
    height: Optional[str] = None
    marital_status: str = "Never Married"

class ContactInfo(BaseModel):
    phone: str
    email: Optional[str] = None
    whatsapp: Optional[str] = None

class ProfileCreate(BaseModel):
    personal_info: PersonalInfo
    hobbies: List[str] = []
    address: AddressInfo
    relatives: List[RelativeInfo] = []
    contact: ContactInfo
    photos: List[str] = []  # base64 encoded (max 3)
    biodata_image: Optional[str] = None  # For editor to upload biodata image directly
    about_me: Optional[str] = None
    partner_preference: Optional[str] = None

class Profile(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: Optional[str] = None
    personal_info: PersonalInfo
    hobbies: List[str] = []
    address: AddressInfo
    relatives: List[RelativeInfo] = []
    contact: ContactInfo
    photos: List[str] = []
    biodata_image: Optional[str] = None
    about_me: Optional[str] = None
    partner_preference: Optional[str] = None
    status: str = "pending"  # pending, approved, rejected, needs_modification
    modification_note: Optional[str] = None
    created_by: str = "user"  # user or editor
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class ProfileUpdate(BaseModel):
    personal_info: Optional[PersonalInfo] = None
    hobbies: Optional[List[str]] = None
    address: Optional[AddressInfo] = None
    relatives: Optional[List[RelativeInfo]] = None
    contact: Optional[ContactInfo] = None
    photos: Optional[List[str]] = None
    biodata_image: Optional[str] = None
    about_me: Optional[str] = None
    partner_preference: Optional[str] = None

class ProfileStatusUpdate(BaseModel):
    status: Literal["approved", "rejected", "needs_modification"]
    modification_note: Optional[str] = None

class UserStatusUpdate(BaseModel):
    is_paid: Optional[bool] = None
    is_active: Optional[bool] = None
    role: Optional[Literal["user", "editor"]] = None

# ===================== AUTH HELPERS =====================

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(days=ACCESS_TOKEN_EXPIRE_DAYS)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("sub")
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        user = await db.users.find_one({"id": user_id})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_admin_user(current_user: dict = Depends(get_current_user)):
    if current_user["role"] not in ["super_admin", "editor"]:
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user

async def get_super_admin(current_user: dict = Depends(get_current_user)):
    if current_user["role"] != "super_admin":
        raise HTTPException(status_code=403, detail="Super Admin access required")
    return current_user

# ===================== AUTH ROUTES =====================

@api_router.post("/auth/register", response_model=TokenResponse)
async def register(user_data: UserRegister):
    # Check if email exists
    existing = await db.users.find_one({"email": user_data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Check if phone exists
    existing_phone = await db.users.find_one({"phone": user_data.phone})
    if existing_phone:
        raise HTTPException(status_code=400, detail="Phone number already registered")
    
    user = {
        "id": str(uuid.uuid4()),
        "name": user_data.name,
        "email": user_data.email,
        "phone": user_data.phone,
        "password": hash_password(user_data.password),
        "gender": user_data.gender,
        "role": "user",
        "is_paid": False,
        "is_active": True,
        "created_at": datetime.utcnow()
    }
    
    await db.users.insert_one(user)
    
    token = create_access_token({"sub": user["id"]})
    user_response = UserResponse(**user)
    
    return TokenResponse(access_token=token, user=user_response)

@api_router.post("/auth/login", response_model=TokenResponse)
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email})
    if not user or not verify_password(credentials.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    if not user.get("is_active", True):
        raise HTTPException(status_code=403, detail="Account is deactivated")
    
    token = create_access_token({"sub": user["id"]})
    user_response = UserResponse(**user)
    
    return TokenResponse(access_token=token, user=user_response)

@api_router.get("/auth/me", response_model=UserResponse)
async def get_me(current_user: dict = Depends(get_current_user)):
    return UserResponse(**current_user)

# ===================== ADMIN ROUTES =====================

@api_router.get("/admin/users")
async def get_all_users(admin: dict = Depends(get_admin_user)):
    users = await db.users.find().to_list(1000)
    return [{"id": u["id"], "name": u["name"], "email": u["email"], 
             "phone": u["phone"], "gender": u["gender"], "role": u["role"],
             "is_paid": u.get("is_paid", False), "is_active": u.get("is_active", True),
             "created_at": u["created_at"]} for u in users]

@api_router.put("/admin/users/{user_id}")
async def update_user_status(user_id: str, update: UserStatusUpdate, admin: dict = Depends(get_admin_user)):
    user = await db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Editors cannot change roles
    if admin["role"] == "editor" and update.role:
        raise HTTPException(status_code=403, detail="Only Super Admin can change roles")
    
    update_data = {k: v for k, v in update.dict().items() if v is not None}
    if update_data:
        await db.users.update_one({"id": user_id}, {"$set": update_data})
    
    updated = await db.users.find_one({"id": user_id})
    return {"message": "User updated", "user": UserResponse(**updated)}

@api_router.get("/admin/profiles")
async def get_all_profiles_admin(status: Optional[str] = None, admin: dict = Depends(get_admin_user)):
    query = {}
    if status:
        query["status"] = status
    profiles = await db.profiles.find(query).sort("created_at", -1).to_list(1000)
    return [Profile(**p) for p in profiles]

@api_router.put("/admin/profiles/{profile_id}/status")
async def update_profile_status(profile_id: str, update: ProfileStatusUpdate, admin: dict = Depends(get_admin_user)):
    profile = await db.profiles.find_one({"id": profile_id})
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    
    update_data = {
        "status": update.status,
        "updated_at": datetime.utcnow()
    }
    if update.modification_note:
        update_data["modification_note"] = update.modification_note
    
    await db.profiles.update_one({"id": profile_id}, {"$set": update_data})
    
    updated = await db.profiles.find_one({"id": profile_id})
    return Profile(**updated)

@api_router.post("/admin/profiles", response_model=Profile)
async def create_profile_by_editor(profile_data: ProfileCreate, admin: dict = Depends(get_admin_user)):
    """Editor creates profile (can include biodata_image)"""
    profile = Profile(**profile_data.dict(), created_by="editor", status="approved")
    profile_dict = profile.dict()
    await db.profiles.insert_one(profile_dict)
    return profile

@api_router.get("/admin/stats")
async def get_stats(admin: dict = Depends(get_super_admin)):
    total_users = await db.users.count_documents({})
    paid_users = await db.users.count_documents({"is_paid": True})
    total_profiles = await db.profiles.count_documents({})
    pending_profiles = await db.profiles.count_documents({"status": "pending"})
    approved_profiles = await db.profiles.count_documents({"status": "approved"})
    
    return {
        "total_users": total_users,
        "paid_users": paid_users,
        "total_profiles": total_profiles,
        "pending_profiles": pending_profiles,
        "approved_profiles": approved_profiles
    }

# ===================== PROFILE ROUTES =====================

@api_router.get("/")
async def root():
    return {"message": "Matrimony App API", "version": "2.0"}

@api_router.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.utcnow().isoformat()}

@api_router.get("/districts")
async def get_districts():
    return {"districts": MAHARASHTRA_DISTRICTS}

@api_router.post("/profiles", response_model=Profile)
async def create_profile(profile_data: ProfileCreate, current_user: dict = Depends(get_current_user)):
    # Check if user already has a profile
    existing = await db.profiles.find_one({"user_id": current_user["id"]})
    if existing:
        raise HTTPException(status_code=400, detail="Profile already exists. Please update instead.")
    
    # Limit photos to 3
    photos = profile_data.photos[:3] if profile_data.photos else []
    
    profile = Profile(
        **profile_data.dict(),
        user_id=current_user["id"],
        created_by="user",
        status="pending"
    )
    profile.photos = photos
    profile_dict = profile.dict()
    await db.profiles.insert_one(profile_dict)
    return profile

@api_router.get("/profiles")
async def get_profiles(
    district: Optional[str] = None,
    limit: int = 50,
    skip: int = 0,
    current_user: dict = Depends(get_current_user)
):
    # Gender logic: Male sees Female, Female sees Male
    opposite_gender = "Female" if current_user["gender"] == "Male" else "Male"
    
    query = {
        "status": "approved",
        "personal_info.gender": opposite_gender
    }
    
    if district:
        query["address.district"] = district
    
    profiles = await db.profiles.find(query).skip(skip).limit(limit).sort("created_at", -1).to_list(limit)
    
    # If user is not paid, mask contact info
    is_paid = current_user.get("is_paid", False)
    
    result = []
    for p in profiles:
        profile = Profile(**p)
        if not is_paid:
            # Mask contact info for unpaid users
            profile.contact = ContactInfo(phone="*******", email=None, whatsapp=None)
            profile.address.full_address = None
            # Only show first photo, rest locked
            if profile.photos:
                profile.photos = [profile.photos[0]]
        result.append(profile)
    
    return result

@api_router.get("/profiles/me", response_model=Optional[Profile])
async def get_my_profile(current_user: dict = Depends(get_current_user)):
    profile = await db.profiles.find_one({"user_id": current_user["id"]})
    if not profile:
        return None
    return Profile(**profile)

@api_router.get("/profiles/{profile_id}")
async def get_profile(profile_id: str, current_user: dict = Depends(get_current_user)):
    profile = await db.profiles.find_one({"id": profile_id})
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    
    p = Profile(**profile)
    is_paid = current_user.get("is_paid", False)
    
    # If it's user's own profile, show everything
    if p.user_id == current_user["id"]:
        return p
    
    if not is_paid:
        p.contact = ContactInfo(phone="*******", email=None, whatsapp=None)
        p.address.full_address = None
        if p.photos:
            p.photos = [p.photos[0]]
    
    return p

@api_router.put("/profiles/{profile_id}", response_model=Profile)
async def update_profile(profile_id: str, profile_update: ProfileUpdate, current_user: dict = Depends(get_current_user)):
    existing = await db.profiles.find_one({"id": profile_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Profile not found")
    
    # Only owner can update
    if existing.get("user_id") != current_user["id"] and current_user["role"] not in ["super_admin", "editor"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    update_data = {k: v for k, v in profile_update.dict().items() if v is not None}
    update_data['updated_at'] = datetime.utcnow()
    update_data['status'] = 'pending'  # Re-submit for approval
    
    # Limit photos to 3
    if 'photos' in update_data and update_data['photos']:
        update_data['photos'] = update_data['photos'][:3]
    
    await db.profiles.update_one({"id": profile_id}, {"$set": update_data})
    
    updated = await db.profiles.find_one({"id": profile_id})
    return Profile(**updated)

@api_router.delete("/profiles/{profile_id}")
async def delete_profile(profile_id: str, current_user: dict = Depends(get_current_user)):
    existing = await db.profiles.find_one({"id": profile_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Profile not found")
    
    if existing.get("user_id") != current_user["id"] and current_user["role"] != "super_admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    
    await db.profiles.delete_one({"id": profile_id})
    return {"message": "Profile deleted"}

@api_router.get("/profiles/search/{query}")
async def search_profiles(query: str, current_user: dict = Depends(get_current_user)):
    opposite_gender = "Female" if current_user["gender"] == "Male" else "Male"
    
    profiles = await db.profiles.find({
        "status": "approved",
        "personal_info.gender": opposite_gender,
        "$or": [
            {"personal_info.name": {"$regex": query, "$options": "i"}},
            {"address.district": {"$regex": query, "$options": "i"}},
            {"personal_info.occupation": {"$regex": query, "$options": "i"}}
        ]
    }).limit(20).to_list(20)
    
    is_paid = current_user.get("is_paid", False)
    result = []
    for p in profiles:
        profile = Profile(**p)
        if not is_paid:
            profile.contact = ContactInfo(phone="*******", email=None, whatsapp=None)
            if profile.photos:
                profile.photos = [profile.photos[0]]
        result.append(profile)
    
    return result

# ===================== PAYMENT INFO =====================

@api_router.get("/payment-info")
async def get_payment_info():
    """Get UPI and WhatsApp details for manual payment"""
    return {
        "upi_id": os.environ.get("UPI_ID", "your-upi@paytm"),
        "whatsapp_number": os.environ.get("WHATSAPP_NUMBER", "+919876543210"),
        "amount": os.environ.get("SUBSCRIPTION_AMOUNT", "499"),
        "message": "Pay via UPI and send screenshot on WhatsApp for account activation"
    }

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# Create default super admin on startup
@app.on_event("startup")
async def create_default_admin():
    existing = await db.users.find_one({"role": "super_admin"})
    if not existing:
        admin = {
            "id": str(uuid.uuid4()),
            "name": "Super Admin",
            "email": "admin@matrimony.com",
            "phone": "9999999999",
            "password": hash_password("admin123"),
            "gender": "Male",
            "role": "super_admin",
            "is_paid": True,
            "is_active": True,
            "created_at": datetime.utcnow()
        }
        await db.users.insert_one(admin)
        logger.info("Default Super Admin created: admin@matrimony.com / admin123")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
