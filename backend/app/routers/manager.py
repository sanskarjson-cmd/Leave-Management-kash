from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User, UserRole
from app.models.leave_request import LeaveRequest, LeaveStatus, LeaveType
from app.models.leave_balance import LeaveBalance, Quarter
from app.dependencies import get_current_user
from pydantic import BaseModel
from datetime import datetime, date

router = APIRouter(prefix="/api/manager", tags=["Manager"])

class ApproveRejectRequest(BaseModel):
    comments: str = ""

@router.get("/pending-requests")
def get_pending_requests(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role not in [UserRole.MANAGER, UserRole.HR]:
        raise HTTPException(status_code=403, detail="Access denied")
    
    team_member_ids = [member.id for member in current_user.team_members]
    
    requests = db.query(LeaveRequest).filter(
        LeaveRequest.user_id.in_(team_member_ids),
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

@router.put("/approve-leave/{request_id}")
def approve_leave(
    request_id: int,
    request: ApproveRejectRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    leave_req = db.query(LeaveRequest).filter(LeaveRequest.id == request_id).first()
    
    if not leave_req:
        raise HTTPException(status_code=404, detail="Leave request not found")
    
    if leave_req.user.manager_id != current_user.id and current_user.role != UserRole.HR:
        raise HTTPException(status_code=403, detail="Not authorized to approve this request")
    
    leave_req.status = LeaveStatus.APPROVED
    leave_req.approver_id = current_user.id
    leave_req.approved_at = datetime.now()
    leave_req.comments = request.comments
    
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
    current_user: User = Depends(get_current_user)
):
    leave_req = db.query(LeaveRequest).filter(LeaveRequest.id == request_id).first()
    
    if not leave_req:
        raise HTTPException(status_code=404, detail="Leave request not found")
    
    if leave_req.user.manager_id != current_user.id and current_user.role != UserRole.HR:
        raise HTTPException(status_code=403, detail="Not authorized to reject this request")
    
    leave_req.status = LeaveStatus.REJECTED
    leave_req.approver_id = current_user.id
    leave_req.comments = request.comments
    
    db.commit()
    return {"message": "Leave rejected successfully"}

@router.get("/team-calendar")
def get_team_calendar(
    start_date: date,
    end_date: date,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    team_member_ids = [member.id for member in current_user.team_members]
    
    leaves = db.query(LeaveRequest).filter(
        LeaveRequest.user_id.in_(team_member_ids),
        LeaveRequest.status == LeaveStatus.APPROVED,
        LeaveRequest.start_date <= end_date,
        LeaveRequest.end_date >= start_date
    ).all()
    
    result = []
    for leave in leaves:
        result.append({
            "employee_name": leave.user.full_name,
            "employee_id": leave.user.employee_id,
            "leave_type": leave.leave_type,
            "start_date": leave.start_date,
            "end_date": leave.end_date,
            "days_count": float(leave.days_count)
        })
    
    return result

@router.get("/team-members")
def get_team_members(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    result = []
    for member in current_user.team_members:
        result.append({
            "id": member.id,
            "employee_id": member.employee_id,
            "full_name": member.full_name,
            "email": member.email,
            "role": member.role
        })
    
    return result