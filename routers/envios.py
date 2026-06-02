from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from typing import List, Optional

from database import get_session
from models import Envio, Cliente, EstadoEnvio  # <-- Agregamos EstadoEnvio aquí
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

# --- GET MODIFICADO CON PAGINACIÓN Y FILTRADO ---
@router.get("/", response_model=List[EnvioRead])
def listar_envios(
    skip: int = 0, 
    limit: int = 10, 
    estado: Optional[EstadoEnvio] = None, 
    db: Session = Depends(get_session)
):
    query = select(Envio)
    
    # Aplicar filtro si viene en los Query Parameters
    if estado:
        query = query.where(Envio.estado == estado)
        
    # Aplicar límites de paginación
    query = query.offset(skip).limit(limit)
    
    return db.exec(query).all()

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