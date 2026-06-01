from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from ..database import get_session
from ..models import Envio

router_envios = APIRouter(prefix="/envios", tags=["Envíos"])


@router_envios.get("/", response_model=list[Envio])
def listar_envios(session: Session = Depends(get_session)):
    """Retorna la lista de envíos registrados."""
    return session.exec(select(Envio)).all()


@router_envios.get("/{id_envio}", response_model=Envio)
def obtener_envio(id_envio: int, session: Session = Depends(get_session)):
    """Obtiene un envío por su identificador."""
    envio = session.get(Envio, id_envio)
    if not envio:
        raise HTTPException(status_code=404, detail="Envío no encontrado")
    return envio
