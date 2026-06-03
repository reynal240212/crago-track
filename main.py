from fastapi import FastAPI, Request, HTTPException, status
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware  # Se agrega para conectar con React
from sqlalchemy.exc import IntegrityError
from database import create_db_and_tables

from routers.clientes import router as clientes_router
from routers.envios import router as envios_router
from routers.conductores import router as conductores_router
from routers.auth import router as auth_router

app = FastAPI(title="Cargo Track API")

# Levantar tablas si no existen en SQLite
create_db_and_tables()

# Configuración de CORS para que React (puerto 5173) pueda consumir los endpoints
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- MANEJO DE ERRORES ---

@app.exception_handler(HTTPException)
def http_exception_handler(request: Request, exc: HTTPException):
    # Captura errores normales (ej. 404, 401)
    return JSONResponse(
        status_code=exc.status_code,
        content={"status": "error", "message": exc.detail}
    )

@app.exception_handler(IntegrityError)
def integrity_error_handler(request: Request, exc: IntegrityError):
    # Por si intentan meter un email repetido o un ID de cliente que no existe
    return JSONResponse(
        status_code=status.HTTP_400_BAD_REQUEST,
        content={
            "status": "error", 
            "message": "Error de integridad: Datos duplicados o referencia de llave foranea incorrecta."
        }
    )

@app.exception_handler(Exception)
def global_exception_handler(request: Request, exc: Exception):
    # Error 500 para fallos inesperados del codigo
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"status": "error", "message": "Fallo interno en el servidor."}
    )

# Importación de los módulos de la API
app.include_router(auth_router)
app.include_router(clientes_router)
app.include_router(envios_router)
app.include_router(conductores_router)

@app.get("/")
def index():
    return {"status": "ok", "project": "Cargo Track"}