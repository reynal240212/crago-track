from fastapi import FastAPI
from database import create_db_and_tables

app = FastAPI()

# Esto ejecutará la creación de tablas al importar el archivo
create_db_and_tables()

@app.get("/")
def read_root():
    return {"message": "¡API de Cargo Track funcionando!"}