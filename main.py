from fastapi import FastAPI, Request, HTTPException, status
from fastapi.responses import JSONResponse
from sqlalchemy.exc import IntegrityError
from database import create_db_and_tables

from routers.clientes import router as clientes_router
from routers.envios import router as envios_router
from routers.auth import router as auth_router

app = FastAPI(title="Cargo Track API")

# Inicialización de la base de datos
create_db_and_tables()

# --- MANEJADORES DE EXCEPCIONES GLOBALES ---

@app.exception_handler(HTTPException)
def http_exception_handler(request: Request, exc: HTTPException):
    """Captura los errores controlados por HTTPException"""
    return JSONResponse(
        status_code=exc.status_code,
        content={"status": "error", "message": exc.detail}
    )

@app.exception_handler(IntegrityError)
def integrity_error_handler(request: Request, exc: IntegrityError):
    """Captura errores de restricciones en la BD (campos únicos o llaves foráneas)"""
    return JSONResponse(
        status_code=status.HTTP_400_BAD_REQUEST,
        content={
            "status": "error", 
            "message": "Error de integridad en los datos. Posible registro duplicado o llave foránea inválida."
        }
    )

@app.exception_handler(Exception)
def global_exception_handler(request: Request, exc: Exception):
    """Captura cualquier otro error inesperado del sistema (Error 500)"""
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"status": "error", "message": "Ocurrió un error interno en el servidor."}
    )

# --- REGISTRO DE ROUTERS ---
app.include_router(auth_router)
app.include_router(clientes_router)
app.include_router(envios_router)

@app.get("/")
def index():
    return {"status": "ok", "project": "Cargo Track"}