from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from typing import List

from database import get_session
from models import Envio, Cliente
from schemas import EnvioCreate, EnvioResponse

router = APIRouter(
    prefix="/envios",
    tags=["Envíos"]
)

@router.post("/", response_model=EnvioResponse, status_code=status.HTTP_201_CREATED)
def crear_envio(payload: EnvioCreate, db: Session = Depends(get_session)):
    # Verificar si el cliente realmente existe en la BD
    cliente = db.get(Cliente, payload.cliente_id)
    if not cliente:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"El cliente con ID {payload.cliente_id} no existe."
        )
    
    nuevo_envio = Envio(**payload.model_dump())
    db.add(nuevo_envio)
    db.commit()
    db.refresh(nuevo_envio)
    return nuevo_envio

@router.get("/", response_model=List[EnvioResponse])
def listar_envios(db: Session = Depends(get_session)):
    return db.exec(select(Envio)).all()