from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.api.v1.router import api_router
from app.api.v1.endpoints.health import health_check


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description=(
        "AI-powered railway maintenance and block scheduling "
        "decision-support platform."
    ),
    docs_url="/docs",
    redoc_url="/redoc"
)


# CORS configuration for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Versioned API routes
app.include_router(
    api_router,
    prefix=settings.API_V1_PREFIX
)


# Main health-check endpoint
app.add_api_route(
    "/health",
    health_check,
    methods=["GET"],
    tags=["Health"]
)


@app.get("/", tags=["Root"])
async def root():
    return {
        "message": "Welcome to RailOpt AI API",
        "docs": "/docs",
        "health": "/health"
    }