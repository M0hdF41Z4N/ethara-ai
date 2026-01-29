from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from starlette.exceptions import HTTPException as StarletteHTTPException
import os
from dotenv import load_dotenv

from .database import Base, engine
from .routers import employees, attendance
from .schemas import APIResponse

load_dotenv()

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="HRMS Lite API",
    description="Scalable HR Management System API",
    version="1.1.0"
)

CORS_ORIGINS = os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(employees.router)
app.include_router(attendance.router)

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    error_list = []
    for error in exc.errors():
        field = error["loc"][-1]
        msg = error["msg"].replace("Value error, ", "")
        error_list.append({"field": field, "message": msg})
    
    summary = "Multiple fields have errors." if len(error_list) > 1 else error_list[0]["message"]
    
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content=APIResponse(
            success=False,
            message=summary,
            errors=error_list
        ).model_dump()
    )

@app.exception_handler(StarletteHTTPException)
async def http_exception_handler(request: Request, exc: StarletteHTTPException):
    return JSONResponse(
        status_code=exc.status_code,
        content=APIResponse(
            success=False,
            message=str(exc.detail)
        ).model_dump()
    )

@app.exception_handler(Exception)
async def general_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content=APIResponse(
            success=False,
            message="Internal server error. Please try again later."
        ).model_dump()
    )

@app.get("/health", tags=["health"])
def health_check():
    return {"status": "healthy", "service": "HRMS Lite API v1.1"}

@app.get("/", tags=["root"])
def read_root():
    return {
        "message": "Welcome to HRMS Lite API",
        "docs": "/docs",
        "version": "1.1.0"
    }
