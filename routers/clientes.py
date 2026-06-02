from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from typing import List

from database import get_session
from models import Cliente
from schemas import ClienteCreate, ClienteRead  # <-- Importamos los nuevos esquemas

router = APIRouter(
    prefix="/clientes",
    tags=["Clientes"]
)

@router.post("/", response_model=ClienteRead, status_code=status.HTTP_201_CREATED)
def crear_cliente(payload: ClienteCreate, db: Session = Depends(get_session)):
    # Validar si el correo ya existe
    existe = db.exec(select(Cliente).where(Cliente.email == payload.email)).first()
    if existe:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Este correo ya está registrado."
        )
    
    # Mapeamos los datos de Pydantic al modelo de SQLModel usando model_validate
    nuevo_cliente = Cliente.model_validate(payload)
    db.add(nuevo_cliente)
    db.commit()
    db.refresh(nuevo_cliente)
    return nuevo_cliente

@router.get("/", response_model=List[ClienteRead])
def listar_clientes(db: Session = Depends(get_session)):
    return db.exec(select(Cliente)).all()