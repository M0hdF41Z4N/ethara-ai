from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from typing import List

from ..database import get_db
from ..schemas import EmployeeCreate, EmployeeResponse, APIResponse
from ..services.employee_service import EmployeeService

router = APIRouter(prefix="/api/employees", tags=["employees"])

@router.post("", response_model=APIResponse, status_code=status.HTTP_201_CREATED)
def create_employee(employee: EmployeeCreate, db: Session = Depends(get_db)):
    result = EmployeeService.create(db, employee)
    return APIResponse(
        success=True,
        message="Employee created successfully.",
        data=EmployeeResponse.model_validate(result)
    )

@router.get("", response_model=APIResponse)
def get_all_employees(db: Session = Depends(get_db)):
    employees = EmployeeService.get_all(db)
    data = [EmployeeResponse.model_validate(e) for e in employees]
    return APIResponse(
        success=True,
        message=f"Retrieved {len(data)} employees.",
        data=data
    )

@router.delete("/{id}", response_model=APIResponse)
def delete_employee(id: int, db: Session = Depends(get_db)):
    EmployeeService.delete(db, id)
    return APIResponse(
        success=True,
        message="Employee deleted successfully."
    )
