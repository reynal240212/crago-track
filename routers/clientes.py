from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from typing import List

from database import get_session
from models import Cliente
from schemas import ClienteCreate, ClienteResponse

router = APIRouter(
    prefix="/clientes",
    tags=["Clientes"]
)

# C (Create) - Crear un nuevo cliente
@router.post("/", response_model=ClienteResponse, status_code=status.HTTP_201_CREATED)
def crear_cliente(payload: ClienteCreate, db: Session = Depends(get_session)):
    # Validar que el correo no esté repetido
    email_existe = db.exec(select(Cliente).where(Cliente.email == payload.email)).first()
    if email_existe:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, 
            detail="Este correo ya está registrado."
        )
    
    nuevo_cliente = Cliente(**payload.model_dump())
    db.add(nuevo_cliente)
    db.commit()
    db.refresh(nuevo_cliente)
    return nuevo_cliente

# R (Read) - Obtener todos los clientes
@router.get("/", response_model=List[ClienteResponse])
def listar_clientes(db: Session = Depends(get_session)):
    return db.exec(select(Cliente)).all()

# R (Read) - Obtener un cliente específico por ID
@router.get("/{cliente_id}", response_model=ClienteResponse)
def obtener_cliente(cliente_id: int, db: Session = Depends(get_session)):
    cliente = db.get(Cliente, cliente_id)
    if not cliente:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, 
            detail="Cliente no encontrado."
        )
    return cliente