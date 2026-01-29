from pydantic import BaseModel, EmailStr, Field, field_validator
from datetime import date as DateType
from typing import Literal, Optional, Any, List
import re


class APIResponse(BaseModel):
    success: bool
    message: str
    data: Optional[Any] = None
    errors: Optional[List[dict]] = None


class EmployeeCreate(BaseModel):
    employee_id: str = Field(..., min_length=1, max_length=50)
    full_name: str = Field(..., min_length=1, max_length=100)
    email: str = Field(..., min_length=5, max_length=100)
    department: str = Field(..., min_length=1, max_length=50)

    @field_validator('employee_id')
    @classmethod
    def validate_employee_id(cls, v: str) -> str:
        if not re.match(r"^[a-zA-Z0-9_-]+$", v):
            raise ValueError('Use only letters, numbers, underscores, or hyphens.')
        return v.strip()

    @field_validator('full_name')
    @classmethod
    def validate_full_name(cls, v: str) -> str:
        if not re.match(r"^[a-zA-Z\s'.]+$", v):
            raise ValueError('Name contains invalid characters.')
        return v.strip()

    @field_validator('email')
    @classmethod
    def validate_email_strict(cls, v: str) -> str:
        pattern = r"^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$"
        if not re.match(pattern, v):
            raise ValueError('Invalid email format. Special characters are not allowed.')
        return v.strip().lower()

    @field_validator('department')
    @classmethod
    def validate_department(cls, v: str) -> str:
        if not re.match(r"^[a-zA-Z\s-]+$", v):
            raise ValueError('Department can only contain letters, spaces, and hyphens.')
        if not v.strip():
            raise ValueError('Department cannot be empty.')
        return v.strip()


class EmployeeResponse(BaseModel):
    id: int
    employee_id: str
    full_name: str
    email: str
    department: str

    class Config:
        from_attributes = True


class AttendanceCreate(BaseModel):
    employee_id: int
    date: DateType
    is_present: bool

    @field_validator('date')
    @classmethod
    def validate_date_not_future(cls, v: DateType) -> DateType:
        from datetime import date as date_type
        if v > date_type.today():
            raise ValueError('Attendance date cannot be in the future.')
        return v


class AttendanceResponse(BaseModel):
    id: int
    employee_id: int
    date: DateType
    is_present: bool

    class Config:
        from_attributes = True
