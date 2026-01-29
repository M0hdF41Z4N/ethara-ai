from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from ..models import Attendance, Employee
from ..schemas import AttendanceCreate

class AttendanceService:
    @staticmethod
    def get_by_employee(db: Session, employee_id: int):
        if not db.query(Employee).filter(Employee.id == employee_id).first():
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Employee not found."
            )
        
        return db.query(Attendance).filter(
            Attendance.employee_id == employee_id
        ).order_by(Attendance.date.desc()).all()

    @staticmethod
    def mark_attendance(db: Session, data: AttendanceCreate):
        if not db.query(Employee).filter(Employee.id == data.employee_id).first():
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Employee record missing."
            )

        existing = db.query(Attendance).filter(
            Attendance.employee_id == data.employee_id,
            Attendance.date == data.date
        ).first()
        
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Attendance already recorded for {data.date}."
            )

        db_attendance = Attendance(**data.model_dump())
        db.add(db_attendance)
        db.commit()
        db.refresh(db_attendance)
        return db_attendance
