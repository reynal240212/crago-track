from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from typing import List

from database import get_session
from models import Conductor
from schemas import ConductorCreate, ConductorResponse

router = APIRouter(
    prefix="/conductores",
    tags=["Conductores"]
)

@router.post("/", response_model=ConductorResponse, status_code=status.HTTP_201_CREATED)
def crear_conductor(payload: ConductorCreate, db: Session = Depends(get_session)):
    # Validar duplicados de licencia o email
    existe = db.exec(
        select(Conductor).where(
            (Conductor.email == payload.email) | (Conductor.licencia == payload.licencia)
        )
    ).first()
    
    if existe:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El email o la licencia ya se encuentran registrados."
        )
        
    nuevo_conductor = Conductor(**payload.model_dump())
    db.add(nuevo_conductor)
    db.commit()
    db.refresh(nuevo_conductor)
    return nuevo_conductor

@router.get("/", response_model=List[ConductorResponse])
def listar_conductores(db: Session = Depends(get_session)):
    return db.exec(select(Conductor)).all()