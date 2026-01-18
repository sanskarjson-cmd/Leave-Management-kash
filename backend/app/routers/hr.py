from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models.user import User, UserRole, Gender
from app.models.leave_balance import LeaveBalance, Quarter
from app.models.leave_request import LeaveRequest, LeaveStatus
from app.dependencies import require_role
from app.utils.auth import get_password_hash
from pydantic import BaseModel, EmailStr
from typing import List, Optional
from datetime import datetime

router = APIRouter(prefix="/api/hr", tags=["HR"])

class CreateEmployeeRequest(BaseModel):
    employee_id: str
    email: EmailStr
    full_name: str
    gender: Gender
    role: UserRole
    manager_id: Optional[int] = None
    password: str = "Welcome@123"

class EmployeeResponse(BaseModel):
    id: int
    employee_id: str
    email: str
    full_name: str
    gender: str
    role: str
    manager_id: Optional[int]
    manager_name: Optional[str]
    is_active: bool
    
    class Config:
        from_attributes = True

@router.get("/dashboard-stats")
def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.HR))
):
    total_employees = db.query(User).filter(User.is_active == True).count()
    total_managers = db.query(User).filter(
        User.role == UserRole.MANAGER,
        User.is_active == True
    ).count()
    
    pending_leaves = db.query(LeaveRequest).filter(
        LeaveRequest.status == LeaveStatus.PENDING
    ).count()
    
    today = datetime.now().date()
    on_leave_today = db.query(func.count(func.distinct(LeaveRequest.user_id))).filter(
        LeaveRequest.status == LeaveStatus.APPROVED,
        LeaveRequest.start_date <= today,
        LeaveRequest.end_date >= today
    ).scalar()
    
    return {
        "total_employees": total_employees,
        "total_managers": total_managers,
        "pending_leaves": pending_leaves,
        "on_leave_today": on_leave_today
    }

@router.get("/employees", response_model=List[EmployeeResponse])
def get_all_employees(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.HR))
):
    employees = db.query(User).filter(User.is_active == True).all()
    
    result = []
    for emp in employees:
        result.append({
            "id": emp.id,
            "employee_id": emp.employee_id,
            "email": emp.email,
            "full_name": emp.full_name,
            "gender": emp.gender,
            "role": emp.role,
            "manager_id": emp.manager_id,
            "manager_name": emp.manager.full_name if emp.manager else None,
            "is_active": emp.is_active
        })
    
    return result

@router.post("/employees", response_model=EmployeeResponse)
def create_employee(
    request: CreateEmployeeRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.HR))
):
    existing = db.query(User).filter(
        (User.employee_id == request.employee_id) | (User.email == request.email)
    ).first()
    
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Employee ID or Email already exists"
        )
    
    new_user = User(
        employee_id=request.employee_id,
        email=request.email,
        full_name=request.full_name,
        gender=request.gender,
        role=request.role,
        manager_id=request.manager_id,
        password_hash=get_password_hash(request.password),
        is_active=True
    )
    
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    current_month = datetime.now().month
    quarter = Quarter.Q1 if current_month <= 3 else Quarter.Q2 if current_month <= 6 else Quarter.Q3 if current_month <= 9 else Quarter.Q4
    
    menstrual_leave = 3 if request.gender == Gender.FEMALE else 0
    
    leave_balance = LeaveBalance(
        user_id=new_user.id,
        quarter=quarter,
        year=datetime.now().year,
        casual_leave=2.5,
        earned_leave=3.0,
        menstrual_leave=menstrual_leave,
        carried_forward_el=0
    )
    
    db.add(leave_balance)
    db.commit()
    
    return {
        "id": new_user.id,
        "employee_id": new_user.employee_id,
        "email": new_user.email,
        "full_name": new_user.full_name,
        "gender": new_user.gender,
        "role": new_user.role,
        "manager_id": new_user.manager_id,
        "manager_name": new_user.manager.full_name if new_user.manager else None,
        "is_active": new_user.is_active
    }

@router.delete("/employees/{employee_id}")
def deactivate_employee(
    employee_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.HR))
):
    employee = db.query(User).filter(User.id == employee_id).first()
    
    if not employee:
        raise HTTPException(status_code=404, detail="Employee not found")
    
    employee.is_active = False
    db.commit()
    return {"message": "Employee deactivated successfully"}

@router.get("/pending-leaves")
def get_pending_leaves(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.HR))
):
    # HR can see ALL pending leaves
    requests = db.query(LeaveRequest).filter(
        LeaveRequest.status == LeaveStatus.PENDING
    ).all()
    
    result = []
    for req in requests:
        result.append({
            "id": req.id,
            "employee_name": req.user.full_name,
            "employee_id": req.user.employee_id,
            "leave_type": req.leave_type,
            "start_date": req.start_date,
            "end_date": req.end_date,
            "days_count": float(req.days_count),
            "reason": req.reason,
            "created_at": req.created_at
        })
    
    return result

class ApproveRejectRequest(BaseModel):
    comments: str = ""

@router.put("/approve-leave/{request_id}")
def approve_leave(
    request_id: int,
    request: ApproveRejectRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.HR))
):
    from app.models.leave_request import LeaveType
    from app.models.leave_balance import Quarter
    
    leave_req = db.query(LeaveRequest).filter(LeaveRequest.id == request_id).first()
    
    if not leave_req:
        raise HTTPException(status_code=404, detail="Leave request not found")
    
    leave_req.status = LeaveStatus.APPROVED
    leave_req.approver_id = current_user.id
    leave_req.approved_at = datetime.now()
    leave_req.comments = request.comments
    # Deduct leave balance
    current_month = datetime.now().month
    quarter = Quarter.Q1 if current_month <= 3 else Quarter.Q2 if current_month <= 6 else Quarter.Q3 if current_month <= 9 else Quarter.Q4
    
    balance = db.query(LeaveBalance).filter(
        LeaveBalance.user_id == leave_req.user_id,
        LeaveBalance.quarter == quarter,
        LeaveBalance.year == datetime.now().year
    ).first()
    
    if balance:
        if leave_req.leave_type == LeaveType.CASUAL_LEAVE:
            balance.casual_leave -= leave_req.days_count
        elif leave_req.leave_type == LeaveType.EARNED_LEAVE:
            if balance.carried_forward_el >= leave_req.days_count:
                balance.carried_forward_el -= leave_req.days_count
            else:
                remaining = leave_req.days_count - balance.carried_forward_el
                balance.carried_forward_el = 0
                balance.earned_leave -= remaining
        elif leave_req.leave_type == LeaveType.MENSTRUAL_LEAVE:
            balance.menstrual_leave -= int(leave_req.days_count)
    
    db.commit()
    return {"message": "Leave approved successfully"}

@router.put("/reject-leave/{request_id}")
def reject_leave(
    request_id: int,
    request: ApproveRejectRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.HR))
):
    leave_req = db.query(LeaveRequest).filter(LeaveRequest.id == request_id).first()
    
    if not leave_req:
        raise HTTPException(status_code=404, detail="Leave request not found")
    
    leave_req.status = LeaveStatus.REJECTED
    leave_req.approver_id = current_user.id
    leave_req.comments = request.comments 
    
    db.commit()
    return {"message": "Leave rejected successfully"}