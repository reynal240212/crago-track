from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from typing import List
from database import get_session
from models import Conductor
from schemas import ConductorCreate, ConductorRead
from auth import get_current_user

router = APIRouter(prefix="/conductores", tags=["Conductores"])


@router.get("/", response_model=List[ConductorRead])
def listar_conductores(session: Session = Depends(get_session)):
    return session.exec(select(Conductor)).all()


@router.get("/{conductor_id}", response_model=ConductorRead)
def obtener_conductor(conductor_id: int, session: Session = Depends(get_session)):
    conductor = session.get(Conductor, conductor_id)
    if not conductor:
        raise HTTPException(status_code=404, detail="Conductor no encontrado")
    return conductor


@router.post("/", response_model=ConductorRead, status_code=status.HTTP_201_CREATED)
def crear_conductor(
    payload: ConductorCreate,
    session: Session = Depends(get_session),
    _: dict = Depends(get_current_user),
):
    existe = session.exec(
        select(Conductor).where(
            (Conductor.licencia == payload.licencia) | (Conductor.email == payload.email)
        )
    ).first()
    if existe:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ya existe un conductor con esa licencia o email."
        )
    db_conductor = Conductor.model_validate(payload)
    session.add(db_conductor)
    session.commit()
    session.refresh(db_conductor)
    return db_conductor
