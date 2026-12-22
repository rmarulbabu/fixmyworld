from fastapi import FastAPI, APIRouter, HTTPException, Depends, Response, Request, BackgroundTasks
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
import asyncio
import httpx

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Config
JWT_SECRET = os.environ.get('JWT_SECRET')
if not JWT_SECRET:
    raise RuntimeError('JWT_SECRET environment variable is required')
JWT_ALGORITHM = 'HS256'
ACCESS_TOKEN_EXPIRE = 60
REFRESH_TOKEN_EXPIRE = 7 * 24 * 60

app = FastAPI()
api_router = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# ==================== MODELS ====================

class UserRegister(BaseModel):
    name: str
    email: str
    password: str

class UserLogin(BaseModel):
    email: str
    password: str

class ComplaintCreate(BaseModel):
    category: str
    location: str
    description: str
    image: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    address: Optional[str] = None

# ==================== AUTHORITY DATA ====================

AUTHORITIES = {
    "road": {
        "name": "Local Municipal Corporation (Chennai Corporation)",
        "category": "Road / Garbage / Drainage",
        "email": None,
        "website": "https://chennaicorporation.gov.in",
        "phone": "1913",
        "whatsapp": "+914425619206",
        "icon": "road"
    },
    "electricity": {
        "name": "TANGEDCO",
        "category": "Electricity",
        "email": "customercare@tnebnet.org",
        "website": "https://tangedco.gov.in",
        "phone": "1912",
        "whatsapp": "+914425671234",
        "icon": "zap"
    },
    "water": {
        "name": "TWAD Board",
        "category": "Water Supply",
        "email": None,
        "website": "https://twadboard.tn.gov.in",
        "phone": "1916",
        "whatsapp": "+914425678901",
        "icon": "droplets"
    },
    "crime": {
        "name": "Tamil Nadu Police",
        "category": "Crime / Safety",
        "email": None,
        "website": "https://eservices.tnpolice.gov.in",
        "phone": "100",
        "whatsapp": "+914425003456",
        "icon": "shield-alert"
    },
    "cyber": {
        "name": "National Cyber Crime Portal",
        "category": "Cyber Crime",
        "email": None,
        "website": "https://cybercrime.gov.in",
        "phone": "1930",
        "whatsapp": "+911234567890",
        "icon": "monitor-x"
    },
    "women": {
        "name": "National Commission for Women",
        "category": "Women Safety",
        "email": None,
        "website": "https://ncw.nic.in",
        "phone": "7827-170-170",
        "whatsapp": "+917827170170",
        "icon": "heart-handshake"
    },
    "pollution": {
        "name": "TN Pollution Control Board",
        "category": "Pollution",
        "email": None,
        "website": "https://tnpcb.gov.in",
        "phone": "044-22353134",
        "whatsapp": "+914422353134",
        "icon": "cloud-off"
    },
    "land": {
        "name": "TN Registration Department",
        "category": "Land Issues",
        "email": None,
        "website": "https://tnreginet.gov.in",
        "phone": "044-28447777",
        "whatsapp": "+914428447777",
        "icon": "landmark"
    }
}

# ==================== AUTH HELPERS ====================

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(data: dict, expires_minutes: int) -> str:
    payload = data.copy()
    payload['exp'] = datetime.now(timezone.utc) + timedelta(minutes=expires_minutes)
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def decode_token(token: str) -> dict:
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_current_user(request: Request) -> dict:
    token = request.cookies.get("access_token")
    if not token:
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            token = auth_header.split(" ")[1]
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    payload = decode_token(token)
    user = await db.users.find_one({"id": payload["user_id"]}, {"_id": 0, "password": 0})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user

# ==================== AI LETTER GENERATION ====================

async def generate_complaint_letter(category: str, description: str, location: str, user_name: str) -> str:
    try:
        api_key = os.environ.get("EMERGENT_LLM_KEY")
        if not api_key:
            return _fallback_letter(category, description, location, user_name)

        from emergentintegrations.llm.chat import LlmChat, UserMessage
        chat = LlmChat(
            api_key=api_key,
            session_id=str(uuid.uuid4()),
            system_message="You are a formal complaint letter writer for Indian government authorities. Write professional, detailed complaint letters that are respectful but firm. Include specific details about the issue, location, and requested action. Format properly with salutation and closing. Keep under 300 words."
        )
        user_message = UserMessage(
            text=f"Write a formal complaint letter:\nCategory: {category}\nLocation: {location}\nComplainant: {user_name}\nIssue: {description}"
        )
        response = await chat.send_message(user_message)
        return response
    except Exception as e:
        logger.error(f"AI letter generation failed: {e}")
        return _fallback_letter(category, description, location, user_name)

def _fallback_letter(category, description, location, user_name):
    return f"""Dear Sir/Madam,

I, {user_name}, am writing to formally report an issue regarding {category} at {location}.

{description}

This matter requires your urgent attention as it is causing significant inconvenience to the residents of the area. I kindly request that appropriate corrective measures be initiated at the earliest.

I trust that your office will take this matter seriously and ensure prompt resolution.

Respectfully,
{user_name}"""

# ==================== EMAIL SENDING ====================

def send_complaint_email(to_email: str, subject: str, html_content: str) -> bool:
    try:
        from sendgrid import SendGridAPIClient
        from sendgrid.helpers.mail import Mail
        sender_email = os.environ.get("SENDER_EMAIL")
        api_key = os.environ.get("SENDGRID_API_KEY")
        if not api_key or not sender_email:
            logger.warning("SendGrid not configured, skipping email")
            return False
        message = Mail(from_email=sender_email, to_emails=to_email, subject=subject, html_content=html_content)
        sg = SendGridAPIClient(api_key)
        response = sg.send(message)
        logger.info(f"Email sent to {to_email}, status: {response.status_code}")
        return response.status_code == 202
    except Exception as e:
        logger.error(f"Email sending failed: {e}")
        return False

# ==================== AUTO-ESCALATION ====================

async def auto_escalation_task():
    while True:
        try:
            now = datetime.now(timezone.utc)
            two_days_ago = (now - timedelta(days=2)).isoformat()
            result1 = await db.complaints.update_many(
                {"status": "sent", "created_at": {"$lte": two_days_ago}},
                {"$set": {"status": "pending", "escalation_level": 2, "updated_at": now.isoformat()},
                 "$push": {"timeline": {"status": "pending", "timestamp": now.isoformat(), "note": "Auto-escalated: no response in 2 days"}}}
            )
            five_days_ago = (now - timedelta(days=5)).isoformat()
            result2 = await db.complaints.update_many(
                {"status": "pending", "created_at": {"$lte": five_days_ago}},
                {"$set": {"status": "escalated", "escalation_level": 3, "updated_at": now.isoformat()},
                 "$push": {"timeline": {"status": "escalated", "timestamp": now.isoformat(), "note": "Auto-escalated to highest level: no response in 5 days"}}}
            )
            if result1.modified_count or result2.modified_count:
                logger.info(f"Auto-escalation: {result1.modified_count} to pending, {result2.modified_count} to escalated")
        except Exception as e:
            logger.error(f"Auto-escalation error: {e}")
        await asyncio.sleep(3600)

# ==================== AUTH ENDPOINTS ====================

@api_router.post("/auth/register")
async def register(data: UserRegister, response: Response):
    existing = await db.users.find_one({"email": data.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    user = {
        "id": str(uuid.uuid4()),
        "name": data.name,
        "email": data.email,
        "password": hash_password(data.password),
        "role": "user",
        "created_at": datetime.now(timezone.utc).isoformat(),
        "login_attempts": 0,
        "locked_until": None
    }
    await db.users.insert_one(user)
    access_token = create_token({"user_id": user["id"], "role": user["role"]}, ACCESS_TOKEN_EXPIRE)
    refresh_token = create_token({"user_id": user["id"], "type": "refresh"}, REFRESH_TOKEN_EXPIRE)
    response.set_cookie("access_token", access_token, httponly=True, samesite="none", secure=True, max_age=ACCESS_TOKEN_EXPIRE * 60)
    response.set_cookie("refresh_token", refresh_token, httponly=True, samesite="none", secure=True, max_age=REFRESH_TOKEN_EXPIRE * 60)
    return {"user": {"id": user["id"], "name": user["name"], "email": user["email"], "role": user["role"]}, "access_token": access_token}

@api_router.post("/auth/login")
async def login(data: UserLogin, response: Response):
    user = await db.users.find_one({"email": data.email}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    if user.get("locked_until"):
        lock_time = datetime.fromisoformat(user["locked_until"])
        if datetime.now(timezone.utc) < lock_time:
            raise HTTPException(status_code=429, detail="Account locked. Try again in 15 minutes.")
        else:
            await db.users.update_one({"id": user["id"]}, {"$set": {"login_attempts": 0, "locked_until": None}})
            user["login_attempts"] = 0
    if not verify_password(data.password, user["password"]):
        attempts = user.get("login_attempts", 0) + 1
        update_data = {"login_attempts": attempts}
        if attempts >= 5:
            update_data["locked_until"] = (datetime.now(timezone.utc) + timedelta(minutes=15)).isoformat()
        await db.users.update_one({"id": user["id"]}, {"$set": update_data})
        raise HTTPException(status_code=401, detail="Invalid credentials")
    await db.users.update_one({"id": user["id"]}, {"$set": {"login_attempts": 0, "locked_until": None}})
    access_token = create_token({"user_id": user["id"], "role": user["role"]}, ACCESS_TOKEN_EXPIRE)
    refresh_token = create_token({"user_id": user["id"], "type": "refresh"}, REFRESH_TOKEN_EXPIRE)
    response.set_cookie("access_token", access_token, httponly=True, samesite="none", secure=True, max_age=ACCESS_TOKEN_EXPIRE * 60)
    response.set_cookie("refresh_token", refresh_token, httponly=True, samesite="none", secure=True, max_age=REFRESH_TOKEN_EXPIRE * 60)
    return {"user": {"id": user["id"], "name": user["name"], "email": user["email"], "role": user["role"]}, "access_token": access_token}

@api_router.post("/auth/logout")
async def logout(response: Response):
    response.delete_cookie("access_token")
    response.delete_cookie("refresh_token")
    return {"message": "Logged out"}

@api_router.get("/auth/me")
async def get_me(request: Request):
    user = await get_current_user(request)
    return {"user": {"id": user["id"], "name": user["name"], "email": user["email"], "role": user["role"]}}

@api_router.post("/auth/refresh")
async def refresh_token_endpoint(request: Request, response: Response):
    token = request.cookies.get("refresh_token")
    if not token:
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            token = auth_header.split(" ")[1]
    if not token:
        raise HTTPException(status_code=401, detail="No refresh token")
    payload = decode_token(token)
    if payload.get("type") != "refresh":
        raise HTTPException(status_code=401, detail="Invalid refresh token")
    user = await db.users.find_one({"id": payload["user_id"]}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    access_token = create_token({"user_id": user["id"], "role": user["role"]}, ACCESS_TOKEN_EXPIRE)
    response.set_cookie("access_token", access_token, httponly=True, samesite="none", secure=True, max_age=ACCESS_TOKEN_EXPIRE * 60)
    return {"access_token": access_token}

# ==================== AI IMAGE ANALYSIS & COMPLAINT GENERATION ====================

class GenerateComplaintRequest(BaseModel):
    image: str
    language: str = "en"
    category: str = ""
    location: str = ""

@api_router.post("/generate-complaint")
async def generate_complaint_from_image(data: GenerateComplaintRequest, request: Request):
    user = await get_current_user(request)
    
    image = data.image
    language = data.language
    category = data.category
    location = data.location

    # Extract base64 from data URL
    if "base64," in image:
        header, base64_data = image.split("base64,", 1)
    else:
        base64_data = image

    api_key = os.environ.get("EMERGENT_LLM_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="AI service not configured")

    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage, FileContent

        lang_instruction = "Generate the complaint entirely in Tamil language (தமிழ்). Use formal Tamil." if language == "ta" else "Generate the complaint in English."

        chat = LlmChat(
            api_key=api_key,
            session_id=str(uuid.uuid4()),
            system_message=f"You are a civic complaint analyzer and writer for Indian government authorities. Analyze images of civic issues and generate formal, detailed complaint text. {lang_instruction}"
        )

        category_hint = f"\nThe user has categorized this as: {category}" if category else ""
        location_hint = f"\nLocation: {location}" if location else ""

        prompt = f"""Analyze this image carefully and identify any civic issues visible (road damage, potholes, garbage accumulation, drainage problems, broken electricity infrastructure, water supply issues, pollution, illegal construction, safety hazards, etc.).

Generate a formal complaint based on what you observe in the image.{category_hint}{location_hint}

{lang_instruction}

You MUST return ONLY valid JSON in this exact format, no other text:
{{"title": "A clear, concise title summarizing the issue", "description": "A detailed formal complaint paragraph (150-250 words) describing the issue, its impact on citizens, and requesting immediate action", "suggested_category": "one of: road, electricity, water, crime, cyber, women, pollution, land", "priority": "one of: low, medium, high"}}"""

        file_content = FileContent(content_type="image", file_content_base64=base64_data)
        user_message = UserMessage(text=prompt, file_contents=[file_content])
        response = await chat.send_message(user_message)

        # Parse JSON response
        import json
        # Try to find JSON in the response
        response_text = response.strip()
        if response_text.startswith("```"):
            # Remove markdown code block
            lines = response_text.split("\n")
            response_text = "\n".join(lines[1:-1] if lines[-1].strip() == "```" else lines[1:])
        
        try:
            result = json.loads(response_text)
        except json.JSONDecodeError:
            # Try to extract JSON from response
            start = response_text.find("{")
            end = response_text.rfind("}") + 1
            if start >= 0 and end > start:
                result = json.loads(response_text[start:end])
            else:
                result = {"title": "Civic Issue Report", "description": response_text}

        return {
            "title": result.get("title", "Civic Issue Report"),
            "description": result.get("description", response_text),
            "suggested_category": result.get("suggested_category", ""),
            "priority": result.get("priority", "medium")
        }

    except Exception as e:
        logger.error(f"AI image analysis failed: {e}")
        raise HTTPException(status_code=500, detail=f"AI analysis failed: {str(e)}")

# ==================== COMPLAINT ENDPOINTS ====================

@api_router.post("/complaint")
async def create_complaint(data: ComplaintCreate, request: Request):
    user = await get_current_user(request)
    authority = AUTHORITIES.get(data.category)
    if not authority:
        raise HTTPException(status_code=400, detail="Invalid category")
    ai_letter = await generate_complaint_letter(authority["category"], data.description, data.location, user["name"])
    now = datetime.now(timezone.utc).isoformat()
    complaint = {
        "id": str(uuid.uuid4()),
        "user_id": user["id"],
        "user_name": user["name"],
        "user_email": user["email"],
        "category": data.category,
        "location": data.location,
        "description": data.description,
        "image": data.image,
        "latitude": data.latitude,
        "longitude": data.longitude,
        "address": data.address,
        "ai_letter": ai_letter,
        "authority": authority,
        "status": "sent",
        "escalation_level": 1,
        "created_at": now,
        "updated_at": now,
        "email_sent": False,
        "timeline": [{"status": "sent", "timestamp": now, "note": "Complaint submitted and formal letter generated"}]
    }
    if authority.get("email"):
        email_html = f"""<html><body style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
        <div style="background:linear-gradient(135deg,#9333EA,#EC4899);color:white;padding:20px;border-radius:8px 8px 0 0;">
        <h2 style="margin:0;">CivicVoice - Formal Complaint</h2></div>
        <div style="padding:20px;border:1px solid #e5e7eb;border-top:none;border-radius:0 0 8px 8px;background:#f9fafb;">
        <p><strong>Category:</strong> {authority['category']}</p>
        <p><strong>Location:</strong> {data.location}</p>
        <p><strong>From:</strong> {user['name']} ({user['email']})</p><hr>
        <div style="white-space:pre-wrap;line-height:1.6;">{ai_letter}</div><hr>
        <p style="color:#6b7280;font-size:12px;">Submitted via CivicVoice</p></div></body></html>"""
        email_sent = send_complaint_email(authority["email"], f"Formal Complaint: {authority['category']} at {data.location}", email_html)
        complaint["email_sent"] = email_sent
        if email_sent:
            complaint["timeline"].append({"status": "email_sent", "timestamp": now, "note": f"Email sent to {authority['email']}"})
    await db.complaints.insert_one(complaint)
    complaint.pop("_id", None)
    # Create notification
    await create_notification(
        user["id"],
        f"Your complaint about {authority['category']} at {data.location} has been submitted",
        "complaint_created",
        complaint["id"]
    )
    return complaint

@api_router.get("/complaints")
async def list_complaints(status: Optional[str] = None, category: Optional[str] = None):
    query = {}
    if status:
        query["status"] = status
    if category:
        query["category"] = category
    complaints = await db.complaints.find(query, {"_id": 0, "image": 0}).sort("created_at", -1).to_list(200)
    return {"complaints": complaints}

@api_router.get("/my-complaints")
async def my_complaints(request: Request, status: Optional[str] = None, search: Optional[str] = None):
    user = await get_current_user(request)
    query = {"user_id": user["id"]}
    if status:
        query["status"] = status
    if search:
        query["$or"] = [
            {"description": {"$regex": search, "$options": "i"}},
            {"location": {"$regex": search, "$options": "i"}},
            {"ai_letter": {"$regex": search, "$options": "i"}},
        ]
    complaints = await db.complaints.find(query, {"_id": 0, "image": 0}).sort("created_at", -1).to_list(200)
    return {"complaints": complaints}

@api_router.get("/complaint/{complaint_id}")
async def get_complaint(complaint_id: str):
    complaint = await db.complaints.find_one({"id": complaint_id}, {"_id": 0})
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
    return complaint

@api_router.patch("/complaint/{complaint_id}/escalate")
async def escalate_complaint(complaint_id: str, request: Request):
    user = await get_current_user(request)
    complaint = await db.complaints.find_one({"id": complaint_id}, {"_id": 0})
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
    if complaint["status"] == "resolved":
        raise HTTPException(status_code=400, detail="Cannot escalate resolved complaint")
    new_level = min(complaint["escalation_level"] + 1, 3)
    new_status = "pending" if new_level == 2 else "escalated"
    now = datetime.now(timezone.utc).isoformat()
    await db.complaints.update_one(
        {"id": complaint_id},
        {"$set": {"escalation_level": new_level, "status": new_status, "updated_at": now},
         "$push": {"timeline": {"status": new_status, "timestamp": now, "note": f"Manually escalated to level {new_level} by {user['name']}"}}}
    )
    updated = await db.complaints.find_one({"id": complaint_id}, {"_id": 0})
    await create_notification(
        complaint["user_id"],
        f"Your complaint has been escalated to Level {new_level}",
        "complaint_escalated",
        complaint_id
    )
    return updated

@api_router.patch("/complaint/{complaint_id}/resolve")
async def resolve_complaint(complaint_id: str, request: Request):
    user = await get_current_user(request)
    complaint = await db.complaints.find_one({"id": complaint_id}, {"_id": 0})
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
    now = datetime.now(timezone.utc).isoformat()
    await db.complaints.update_one(
        {"id": complaint_id},
        {"$set": {"status": "resolved", "updated_at": now},
         "$push": {"timeline": {"status": "resolved", "timestamp": now, "note": f"Marked as resolved by {user['name']}"}}}
    )
    updated = await db.complaints.find_one({"id": complaint_id}, {"_id": 0})
    await create_notification(
        complaint["user_id"],
        f"Your complaint about {complaint.get('authority', {}).get('category', '')} has been resolved",
        "complaint_resolved",
        complaint_id
    )
    return updated

# ==================== UTILITY ENDPOINTS ====================

# ==================== NOTIFICATION SYSTEM ====================

async def create_notification(user_id: str, message: str, notif_type: str, complaint_id: str = None):
    notif = {
        "id": str(uuid.uuid4()),
        "user_id": user_id,
        "message": message,
        "type": notif_type,
        "complaint_id": complaint_id,
        "is_read": False,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.notifications.insert_one(notif)
    return notif

@api_router.get("/notifications")
async def get_notifications(request: Request):
    user = await get_current_user(request)
    notifications = await db.notifications.find(
        {"user_id": user["id"]}, {"_id": 0}
    ).sort("created_at", -1).to_list(50)
    unread_count = await db.notifications.count_documents({"user_id": user["id"], "is_read": False})
    return {"notifications": notifications, "unread_count": unread_count}

@api_router.post("/notifications/read")
async def mark_notification_read(request: Request):
    user = await get_current_user(request)
    body = await request.json()
    notif_id = body.get("notification_id")
    if notif_id:
        await db.notifications.update_one(
            {"id": notif_id, "user_id": user["id"]},
            {"$set": {"is_read": True}}
        )
    return {"success": True}

@api_router.post("/notifications/read-all")
async def mark_all_notifications_read(request: Request):
    user = await get_current_user(request)
    await db.notifications.update_many(
        {"user_id": user["id"], "is_read": False},
        {"$set": {"is_read": True}}
    )
    return {"success": True}

# ==================== OTHER UTILITY ENDPOINTS ====================

@api_router.get("/authorities")
async def get_authorities():
    return {"authorities": AUTHORITIES}

@api_router.get("/stats")
async def get_stats():
    total = await db.complaints.count_documents({})
    sent = await db.complaints.count_documents({"status": "sent"})
    pending = await db.complaints.count_documents({"status": "pending"})
    escalated = await db.complaints.count_documents({"status": "escalated"})
    resolved = await db.complaints.count_documents({"status": "resolved"})
    return {"total": total, "sent": sent, "pending": pending, "escalated": escalated, "resolved": resolved}

@api_router.get("/reverse-geocode")
async def reverse_geocode(lat: float, lng: float):
    try:
        async with httpx.AsyncClient() as http_client:
            resp = await http_client.get(
                "https://nominatim.openstreetmap.org/reverse",
                params={"lat": lat, "lon": lng, "format": "json"},
                headers={"User-Agent": "CivicVoice/1.0"}
            )
            data = resp.json()
            return {"address": data.get("display_name", f"{lat}, {lng}")}
    except Exception as e:
        logger.error(f"Reverse geocode error: {e}")
        return {"address": f"{lat}, {lng}"}

@api_router.get("/")
async def root():
    return {"message": "CivicVoice API running"}

# ==================== STARTUP ====================

@app.on_event("startup")
async def startup():
    admin_email = os.environ.get("ADMIN_EMAIL")
    admin_password = os.environ.get("ADMIN_PASSWORD")
    if admin_email and admin_password:
        existing = await db.users.find_one({"email": admin_email}, {"_id": 0})
        if not existing:
            admin = {
                "id": str(uuid.uuid4()),
                "name": "Admin",
                "email": admin_email,
                "password": hash_password(admin_password),
                "role": "admin",
                "created_at": datetime.now(timezone.utc).isoformat(),
                "login_attempts": 0,
                "locked_until": None
            }
            await db.users.insert_one(admin)
            logger.info(f"Admin user seeded: {admin_email}")
    await db.users.create_index("email", unique=True)
    await db.users.create_index("id", unique=True)
    await db.complaints.create_index("id", unique=True)
    await db.complaints.create_index("user_id")
    await db.complaints.create_index("status")
    await db.notifications.create_index("user_id")
    await db.notifications.create_index([("user_id", 1), ("is_read", 1)])
    asyncio.create_task(auto_escalation_task())
    logger.info("CivicVoice backend started")

@app.on_event("shutdown")
async def shutdown():
    client.close()

app.include_router(api_router)
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', 'http://localhost:3000').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)
