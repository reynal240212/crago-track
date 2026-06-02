from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from typing import List

from database import get_session
from models import Cliente
from schemas import ClienteCreate, ClienteRead
from auth import get_current_user  # <-- Importamos la seguridad

router = APIRouter(
    prefix="/clientes",
    tags=["Clientes"]
)

# PROTEGIDO
@router.post("/", response_model=ClienteRead, status_code=status.HTTP_201_CREATED)
def crear_cliente(
    payload: ClienteCreate, 
    db: Session = Depends(get_session),
    _: dict = Depends(get_current_user)  # <-- Bloqueado
):
    existe = db.exec(select(Cliente).where(Cliente.email == payload.email)).first()
    if existe:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Este correo ya está registrado.")
    
    nuevo_cliente = Cliente.model_validate(payload)
    db.add(nuevo_cliente)
    db.commit()
    db.refresh(nuevo_cliente)
    return nuevo_cliente

# PÚBLICO
@router.get("/", response_model=List[ClienteRead])
def listar_clientes(db: Session = Depends(get_session)):
    return db.exec(select(Cliente)).all()