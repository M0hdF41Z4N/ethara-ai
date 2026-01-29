# HRMS Lite

A professional-grade Human Resource Management System designed for efficiency, scalability, and high-quality user experience. The application provides tools for managing employee records and tracking attendance with a modern, visual interface.

## 🚀 Project Overview

HRMS Lite is built to handle the core administrative needs of a modern workspace. Key features include:

- **Employee Management**: Full CRUD operations for employee digital records.
- **Attendance Tracking**: A robust system to mark and monitor employee presence.
- **Visual Insights**: A Google Calendar-inspired view for intuitive attendance history analysis.
- **Production-Ready Architecture**: Implements the Service Layer pattern in the backend to ensure business logic is decoupled from API routes.
- **Responsive UX**: A fluid, relative-unit based frontend that scales perfectly from mobile to ultra-wide displays.

## �️ Tech Stack

### Backend
- **FastAPI**: High-performance Python web framework for building APIs.
- **SQLAlchemy**: Powerful ORM for database management.
- **PostgreSQL**: Industry-standard relational database.
- **Pydantic**: Data validation and settings management using Python type annotations.
- **Uvicorn**: Lightning-fast ASGI server.

### Frontend
- **React**: Declarative, component-based UI library.
- **Vite**: Modern, blazing-fast frontend build tool.
- **Axios**: Promised-based HTTP client for data fetching.
- **Relative CSS**: Custom vanilla CSS using `rem` units and modern layout patterns (Flexbox/Grid).

---

## � Local Setup Instructions

### 1. Backend Setup
```bash
cd backend
python3.12 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

**Database Configuration:**
Ensure you have a PostgreSQL database running and update the `DATABASE_URL` in your environment or `app/database.py`.

**Seed Data:**
```bash
python -m app.seed
```

**Start the Server:**
```bash
uvicorn app.main:app --reload --port 8000
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
The application will be accessible at `http://localhost:5173`.

---

## � Assumptions & Limitations

- **Pagination**: The current version assumes a manageable number of employees and attendance records per fetch. API-level pagination is prioritized for the next scaling phase.
- **Logging**: The application currently uses standard console logging. Production-ready structured logging (e.g., Loguru or ELK integration) is considered a future enhancement.
- **Authentication**: External security layers (like OAuth2 or JWT) are assumed to be handled at the gateway level or as a separate module in this version.
- **Data Integrity**: Attendance is restricted to one record per employee per day through database-level unique constraints.
- **UX Validation**: Both backend and frontend implement strict regex validation to ensure data quality and prevent special character injection in critical fields.
