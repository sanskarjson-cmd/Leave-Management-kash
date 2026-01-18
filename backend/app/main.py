from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base
from app.routers import auth, hr, employee, manager

from app.config import settings
print(f"SERVER STARTED - SECRET_KEY: {settings.SECRET_KEY[:20]}...")

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Leave Management System", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(hr.router)
app.include_router(employee.router)
app.include_router(manager.router)

@app.get("/")
def read_root():
    return {"message": "Leave Management System API"}
