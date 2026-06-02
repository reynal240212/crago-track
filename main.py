from fastapi import FastAPI
from database import create_db_and_tables
from routers.clientes import router as clientes_router

app = FastAPI(title="Cargo Track API")

# Generar tablas si no existen
create_db_and_tables()

# Registrar rutas
app.include_router(clientes_router)

@app.get("/")
def index():
    return {"status": "ok", "project": "Cargo Track"}