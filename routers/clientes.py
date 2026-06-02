from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from typing import List

from database import get_session
from models import Cliente

router = APIRouter(
    prefix="/clientes",
    tags=["Clientes"]
)

# Endpoint para registrar un cliente directamente con el modelo de la BD
@router.post("/", response_model=Cliente, status_code=status.HTTP_201_CREATED)
def crear_cliente(cliente: Cliente, db: Session = Depends(get_session)):
    # Validar si el correo ya existe
    existe = db.exec(select(Cliente).where(Cliente.email == cliente.email)).first()
    if existe:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Este correo ya está registrado."
        )
    
    db.add(cliente)
    db.commit()
    db.refresh(cliente)
    return cliente

# Endpoint para listar todos los clientes
@router.get("/", response_model=List[Cliente])
def listar_clientes(db: Session = Depends(get_session)):
    return db.exec(select(Cliente)).all()