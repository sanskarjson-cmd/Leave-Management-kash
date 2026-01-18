from datetime import datetime, timedelta
from jose import JWTError, jwt
from passlib.context import CryptContext
from app.config import settings

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

print(f"AUTH.PY LOADED - SECRET_KEY: {settings.SECRET_KEY[:20]}...")

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    print(f"CREATE TOKEN - Using SECRET: {settings.SECRET_KEY[:20]}...")
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    print(f"CREATE TOKEN - Generated token: {encoded_jwt[:30]}...")
    return encoded_jwt

def decode_token(token: str):
    try:
        print(f"DECODE TOKEN - Using SECRET: {settings.SECRET_KEY[:20]}...")
        print(f"DECODE TOKEN - Token to decode: {token[:30]}...")
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        print(f"DECODE TOKEN - Success: {payload}")
        return payload
    except JWTError as e:
        print(f"DECODE TOKEN - FAILED: {e}")
        return None