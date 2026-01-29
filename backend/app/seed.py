import sys
from datetime import date, timedelta
import random

from sqlalchemy.orm import Session
from app.database import SessionLocal, engine, Base
from app.models import Employee, Attendance

def clear_database(db: Session):
    print("Clearing existing data...")
    db.query(Attendance).delete()
    db.query(Employee).delete()
    db.commit()
    print("✓ Database cleared")

def create_sample_employees(db: Session):
    print("\nCreating sample employees...")
    
    employees_data = [
        {"employee_id": "EMP001", "full_name": "Sarah Johnson", "email": "sarah.johnson@company.com", "department": "Engineering"},
        {"employee_id": "EMP002", "full_name": "Michael Chen", "email": "michael.chen@company.com", "department": "Engineering"},
        {"employee_id": "EMP003", "full_name": "Emily Davis", "email": "emily.davis@company.com", "department": "Human Resources"},
        {"employee_id": "EMP004", "full_name": "James Wilson", "email": "james.wilson@company.com", "department": "Sales"},
        {"employee_id": "EMP005", "full_name": "Priya Sharma", "email": "priya.sharma@company.com", "department": "Marketing"},
        {"employee_id": "EMP006", "full_name": "David Martinez", "email": "david.martinez@company.com", "department": "Finance"},
        {"employee_id": "EMP007", "full_name": "Lisa Anderson", "email": "lisa.anderson@company.com", "department": "Engineering"},
        {"employee_id": "EMP008", "full_name": "Robert Kim", "email": "robert.kim@company.com", "department": "Sales"},
    ]
    
    employees = []
    for emp_data in employees_data:
        employee = Employee(**emp_data)
        db.add(employee)
        employees.append(employee)
    
    db.commit()
    return employees

def create_attendance_records(db: Session, employees: list):
    print("\nCreating attendance records...")
    today = date.today()
    for employee in employees:
        for days_ago in range(30):
            attendance_date = today - timedelta(days=days_ago)
            if attendance_date.weekday() >= 5:
                continue
            is_present = random.random() < 0.85
            attendance = Attendance(employee_id=employee.id, date=attendance_date, is_present=is_present)
            db.add(attendance)
    db.commit()

def seed_database():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        clear_database(db)
        employees = create_sample_employees(db)
        create_attendance_records(db, employees)
        print("\n✓ Database seeding completed successfully!")
    except Exception as e:
        print(f"\n✗ Error during seeding: {str(e)}")
        db.rollback()
        sys.exit(1)
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
