from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from typing import List
from database import get_session 
from models import Envio, HistorialEstado, EstadoEnvio 

router = APIRouter(prefix="/envios", tags=["envios"])



# Diccionario de transiciones válidas para cuidar la lógica de negocio
TRANSICIONES_VALIDAS = {
    EstadoEnvio.PENDIENTE: [EstadoEnvio.ENVIADO, EstadoEnvio.CANCELADO],
    EstadoEnvio.ENVIADO: [EstadoEnvio.ENTREGADO, EstadoEnvio.CANCELADO],
    EstadoEnvio.ENTREGADO: [], # Estado final, no se puede mover de aquí
    EstadoEnvio.CANCELADO: []  # Estado final
}

# 1. ENDPOINT PARA CREAR ENVÍO (E inserta su estado inicial)
@router.post("/", response_model=Envio, status_code=status.HTTP_201_CREATED)
def crear_envio(envio_data: Envio, session: Session = Depends(get_session)):
    # Guardamos el envío
    session.add(envio_data)
    session.commit()
    session.refresh(envio_data)
    
    # Creamos de una vez el registro inicial en el historial
    historial_inicial = HistorialEstado(
        envio_id=envio_data.id,
        estado=envio_data.estado,
        nota="Guía de transporte generada e iniciada en sistema."
    )
    session.add(historial_inicial)
    session.commit()
    
    return envio_data

# 2. ENDPOINT PARA LISTAR TODOS LOS ENVÍOS
@router.get("/", response_model=List[Envio])
def listar_envios(session: Session = Depends(get_session)):
    return session.exec(select(Envio)).all()

# 3. ENDPOINT PARA OBTENER UN ENVÍO POR ID (Lo necesita el rastreador)
@router.get("/{envio_id}", response_model=Envio)
def obtener_envio(envio_id: int, session: Session = Depends(get_session)):
    envio = session.get(Envio, envio_id)
    if not envio:
        raise HTTPException(status_code=404, detail="Envío no encontrado")
    return envio

# 4. ENDPOINT PARA CAMBIAR EL ESTADO (Y guardar la trazabilidad)
@router.patch("/{envio_id}/estado", response_model=Envio)
def cambiar_estado(envio_id: int, nuevo_estado: EstadoEnvio, nota: str = None, session: Session = Depends(get_session)):
    envio = session.get(Envio, envio_id)
    if not envio:
        raise HTTPException(status_code=404, detail="Envío no encontrado")
    
    # Validar si el cambio de estado es permitido según el flujo lógico
    if nuevo_estado not in TRANSICIONES_VALIDAS[envio.estado]:
        raise HTTPException(
            status_code=422,
            detail=f"Transición no permitida: No se puede cambiar de {envio.estado.value} a {nuevo_estado.value}"
        )
    
    # Actualizamos el estado del envío principal
    envio.estado = nuevo_estado
    session.add(envio)
    
    # Creamos el nuevo renglón en la bitácora/historial
    historial = HistorialEstado(
        envio_id=envio.id,
        estado=nuevo_estado,
        nota=nota or f"El envío cambió a estado: {nuevo_estado.value}"
    )
    session.add(historial)
    
    session.commit()
    session.refresh(envio)
    return envio

# 5. NUEVO ENDPOINT: CONSULTAR EL HISTORIAL CRONOLÓGICO
@router.get("/{envio_id}/historial", summary="Historial de estados de un envío")
def historial_envio(envio_id: int, session: Session = Depends(get_session)):
    envio = session.get(Envio, envio_id)
    if not envio:
        raise HTTPException(status_code=404, detail="Envío no encontrado")
        
    # Buscamos el historial ordenado desde el más viejo hasta el más reciente
    historial = session.exec(
        select(HistorialEstado)
        .where(HistorialEstado.envio_id == envio_id)
        .order_by(HistorialEstado.fecha)
    ).all()
    
    return historial

# 6. ENDPOINT PARA ELIMINAR UN ENVÍO (CRUD Completo)
@router.delete("/{envio_id}", status_code=status.HTTP_200_OK)
def eliminar_envio(envio_id: int, session: Session = Depends(get_session)):
    envio = session.get(Envio, envio_id)
    if not envio:
        raise HTTPException(status_code=404, detail="Envío no encontrado")
    
    # Primero borramos su historial para que no cause errores de llave foránea (restricción de integridad)
    session.exec(select(HistorialEstado).where(HistorialEstado.envio_id == envio_id)).delete()
    
    # Ahora sí borramos el envío principal
    session.delete(envio)
    session.commit()
    
    return {"status": "success", "message": f"Envio {envio_id} eliminado correctamente junto a su historial."}