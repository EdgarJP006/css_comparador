from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.pdf import router as pdf_router


app = FastAPI(
    title="Comparador de Pensiones Panama API",
    version="0.1.0",
    description="API temporal para extraer datos basicos de PDFs de aportaciones CSS.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

app.include_router(pdf_router)


@app.get("/api/health")
def health_check() -> dict[str, str]:
    return {"status": "ok"}
