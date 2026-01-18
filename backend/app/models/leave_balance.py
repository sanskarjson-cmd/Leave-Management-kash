from sqlalchemy import Column, Integer, Numeric, Enum, ForeignKey, TIMESTAMP, UniqueConstraint
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base
import enum

class Quarter(str, enum.Enum):
    Q1 = "Q1"
    Q2 = "Q2"
    Q3 = "Q3"
    Q4 = "Q4"

class LeaveBalance(Base):
    __tablename__ = "leave_balances"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    quarter = Column(Enum(Quarter), nullable=False)
    year = Column(Integer, nullable=False)
    casual_leave = Column(Numeric(4, 1), default=2.5)
    earned_leave = Column(Numeric(4, 1), default=3.0)
    menstrual_leave = Column(Integer, default=0)
    carried_forward_el = Column(Numeric(4, 1), default=0)
    created_at = Column(TIMESTAMP, server_default=func.now())
    updated_at = Column(TIMESTAMP, server_default=func.now(), onupdate=func.now())

    __table_args__ = (UniqueConstraint('user_id', 'quarter', 'year', name='unique_user_quarter'),)

    user = relationship("User", back_populates="leave_balances")