from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from ..database import get_session
from ..models import Cliente

router_clientes = APIRouter(prefix="/clientes", tags=["Clientes"])


@router_clientes.get("/", response_model=list[Cliente])
def listar_clientes(session: Session = Depends(get_session)):
    """Retorna la lista de clientes registrados."""
    return session.exec(select(Cliente)).all()


@router_clientes.get("/{id_cliente}", response_model=Cliente)
def obtener_cliente(id_cliente: int, session: Session = Depends(get_session)):
    """Obtiene un cliente por su identificador."""
    cliente = session.get(Cliente, id_cliente)
    if not cliente:
        raise HTTPException(status_code=404, detail="Cliente no encontrado")
    return cliente
