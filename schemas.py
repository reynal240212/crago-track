from pydantic import BaseModel, EmailStr
from typing import Optional
from models import EstadoEnvio

class ClienteCreate(BaseModel):
    nombre: str
    email: EmailStr
    telefono: Optional[str] = None

class ClienteResponse(BaseModel):
    id: int
    nombre: str
    email: str
    telefono: Optional[str] = None

    class Config:
        from_attributes = True

    # --- ESQUEMAS PARA ENVIO ---

class EnvioCreate(BaseModel):
    cliente_id: int
    origen: str
    destino: str
    peso: float
    descripcion: Optional[str] = None
    estado: Optional[EstadoEnvio] = EstadoEnvio.PENDIENTE

class EnvioResponse(BaseModel):
    id: int
    cliente_id: int
    origen: str
    destino: str
    peso: float
    descripcion: Optional[str] = None
    estado: EstadoEnvio

    class Config:
        from_attributes = True

        # --- ESQUEMAS PARA CONDUCTOR ---

class ConductorCreate(BaseModel):
    nombre: str
    licencia: str
    email: EmailStr

class ConductorResponse(BaseModel):
    id: int
    nombre: str
    licencia: str
    email: str

    class Config:
        from_attributes = True


# --- ESQUEMAS PARA RUTA ---

class RutaCreate(BaseModel):
    nombre: str
    origen: str
    destino: str

class RutaResponse(BaseModel):
    id: int
    nombre: str
    origen: str
    destino: str

    class Config:
        from_attributes = True