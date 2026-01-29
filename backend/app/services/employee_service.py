from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from ..models import Employee
from ..schemas import EmployeeCreate

class EmployeeService:
    @staticmethod
    def get_all(db: Session):
        return db.query(Employee).order_by(Employee.created_at.desc()).all()

    @staticmethod
    def create(db: Session, employee_data: EmployeeCreate):
        if db.query(Employee).filter(Employee.employee_id == employee_data.employee_id).first():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Employee ID '{employee_data.employee_id}' is already assigned."
            )
        
        if db.query(Employee).filter(Employee.email == employee_data.email).first():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Email '{employee_data.email}' is already in use."
            )

        db_employee = Employee(**employee_data.model_dump())
        db.add(db_employee)
        db.commit()
        db.refresh(db_employee)
        return db_employee

    @staticmethod
    def delete(db: Session, id: int):
        employee = db.query(Employee).filter(Employee.id == id).first()
        if not employee:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Employee not found."
            )
        db.delete(employee)
        db.commit()
        return True
