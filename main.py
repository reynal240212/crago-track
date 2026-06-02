from fastapi import FastAPI
from database import create_db_and_tables

from routers.clientes import router as clientes_router
from routers.envios import router as envios_router
from routers.conductores import router as conductores_router  # <-- Nuevo

app = FastAPI(title="Cargo Track API")

create_db_and_tables()

app.include_router(clientes_router)
app.include_router(envios_router)
app.include_router(conductores_router)  # <-- Nuevo

@app.get("/")
def index():
    return {"status": "ok", "project": "Cargo Track"}