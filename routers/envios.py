from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from typing import List

from database import get_session
from models import Envio, Cliente
from schemas import EnvioCreate, EnvioRead, EnvioUpdate

router = APIRouter(
    prefix="/envios",
    tags=["Envíos"]
)

@router.post("/", response_model=EnvioRead, status_code=status.HTTP_201_CREATED)
def crear_envio(payload: EnvioCreate, db: Session = Depends(get_session)):
    # Validar que el cliente exista en la base de datos
    cliente = db.get(Cliente, payload.cliente_id)
    if not cliente:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"El cliente con ID {payload.cliente_id} no existe."
        )
    
    nuevo_envio = Envio.model_validate(payload)
    db.add(nuevo_envio)
    db.commit()
    db.refresh(nuevo_envio)
    return nuevo_envio

@router.get("/", response_model=List[EnvioRead])
def listar_envios(db: Session = Depends(get_session)):
    return db.exec(select(Envio)).all()

@router.put("/{envio_id}", response_model=EnvioRead)
def actualizar_envio(envio_id: int, payload: EnvioUpdate, db: Session = Depends(get_session)):
    db_envio = db.get(Envio, envio_id)
    if not db_envio:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Envio no encontrado.")
    
    # exclude_unset=True ignora los campos que el usuario no mandó en el JSON
    data_actualizar = payload.model_dump(exclude_unset=True)
    for key, value in data_actualizar.items():
        setattr(db_envio, key, value)
        
    db.add(db_envio)
    db.commit()
    db.refresh(db_envio)
    return db_envio