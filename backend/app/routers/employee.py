from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.models.leave_balance import LeaveBalance, Quarter
from app.models.leave_request import LeaveRequest, LeaveType, LeaveStatus
from app.dependencies import get_current_user
from pydantic import BaseModel
from datetime import datetime, date
from typing import List, Optional

router = APIRouter(prefix="/api/employee", tags=["Employee"])

class LeaveBalanceResponse(BaseModel):
    casual_leave: float
    earned_leave: float
    menstrual_leave: int
    carried_forward_el: float
    quarter: str
    year: int

class ApplyLeaveRequest(BaseModel):
    leave_type: LeaveType
    start_date: date
    end_date: date
    reason: str

class LeaveRequestResponse(BaseModel):
    id: int
    leave_type: str
    start_date: date
    end_date: date
    days_count: float
    reason: str
    status: str
    comments: Optional[str]
    created_at: datetime
    
    class Config:
        from_attributes = True

@router.get("/leave-balance", response_model=LeaveBalanceResponse)
def get_leave_balance(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    current_month = datetime.now().month
    quarter = Quarter.Q1 if current_month <= 3 else Quarter.Q2 if current_month <= 6 else Quarter.Q3 if current_month <= 9 else Quarter.Q4
    year = datetime.now().year
    
    balance = db.query(LeaveBalance).filter(
        LeaveBalance.user_id == current_user.id,
        LeaveBalance.quarter == quarter,
        LeaveBalance.year == year
    ).first()
    
    if not balance:
        raise HTTPException(status_code=404, detail="Leave balance not found")
    
    return {
        "casual_leave": float(balance.casual_leave),
        "earned_leave": float(balance.earned_leave),
        "menstrual_leave": balance.menstrual_leave,
        "carried_forward_el": float(balance.carried_forward_el),
        "quarter": balance.quarter,
        "year": balance.year
    }

@router.post("/apply-leave")
def apply_leave(
    request: ApplyLeaveRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    days_count = (request.end_date - request.start_date).days + 1
    
    current_month = datetime.now().month
    quarter = Quarter.Q1 if current_month <= 3 else Quarter.Q2 if current_month <= 6 else Quarter.Q3 if current_month <= 9 else Quarter.Q4
    year = datetime.now().year
    
    balance = db.query(LeaveBalance).filter(
        LeaveBalance.user_id == current_user.id,
        LeaveBalance.quarter == quarter,
        LeaveBalance.year == year
    ).first()
    
    if not balance:
        raise HTTPException(status_code=400, detail="Leave balance not initialized")
    
    if request.leave_type == LeaveType.CASUAL_LEAVE:
        if balance.casual_leave < days_count:
            raise HTTPException(status_code=400, detail="Insufficient casual leave balance")
    elif request.leave_type == LeaveType.EARNED_LEAVE:
        total_el = balance.earned_leave + balance.carried_forward_el
        if total_el < days_count:
            raise HTTPException(status_code=400, detail="Insufficient earned leave balance")
    elif request.leave_type == LeaveType.MENSTRUAL_LEAVE:
        if current_user.gender != "female":
            raise HTTPException(status_code=400, detail="Menstrual leave only available for female employees")
        if balance.menstrual_leave < days_count:
            raise HTTPException(status_code=400, detail="Insufficient menstrual leave balance")
    
    leave_request = LeaveRequest(
        user_id=current_user.id,
        leave_type=request.leave_type,
        start_date=request.start_date,
        end_date=request.end_date,
        days_count=days_count,
        reason=request.reason,
        status=LeaveStatus.PENDING
    )
    
    db.add(leave_request)
    db.commit()
    
    return {"message": "Leave request submitted successfully", "request_id": leave_request.id}

@router.get("/leave-history", response_model=List[LeaveRequestResponse])
def get_leave_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    requests = db.query(LeaveRequest).filter(
        LeaveRequest.user_id == current_user.id
    ).order_by(LeaveRequest.created_at.desc()).all()
    
    return requests