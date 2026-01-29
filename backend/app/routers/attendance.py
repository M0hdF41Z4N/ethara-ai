from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from typing import List

from ..database import get_db
from ..schemas import AttendanceCreate, AttendanceResponse, APIResponse
from ..services.attendance_service import AttendanceService

router = APIRouter(prefix="/api/attendance", tags=["attendance"])

@router.post("", response_model=APIResponse, status_code=status.HTTP_201_CREATED)
def mark_attendance(attendance: AttendanceCreate, db: Session = Depends(get_db)):
    result = AttendanceService.mark_attendance(db, attendance)
    return APIResponse(
        success=True,
        message="Attendance recorded successfully.",
        data=AttendanceResponse.model_validate(result)
    )

@router.get("/{employee_id}", response_model=APIResponse)
def get_employee_attendance(employee_id: int, db: Session = Depends(get_db)):
    records = AttendanceService.get_by_employee(db, employee_id)
    data = [AttendanceResponse.model_validate(r) for r in records]
    return APIResponse(
        success=True,
        message=f"Retrieved {len(data)} attendance records.",
        data=data
    )
