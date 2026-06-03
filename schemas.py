from pydantic import BaseModel, EmailStr
from typing import Optional
from models import EstadoEnvio

# Datos que permitimos que entren a la API
class ClienteCreate(BaseModel):
    nombre: str
    email: EmailStr
    telefono: Optional[str] = None

# Datos que la API va a devolver al cliente
class ClienteRead(BaseModel):
    id: int
    nombre: str
    email: str
    telefono: Optional[str] = None

    class Config:
        from_attributes = True

# --- ESQUEMAS PARA ENVÍOS (PASO 09) ---

class EnvioCreate(BaseModel):
    cliente_id: int
    origen: str
    destino: str
    peso: float
    descripcion: Optional[str] = None
    estado: Optional[EstadoEnvio] = EstadoEnvio.PENDIENTE

class EnvioRead(BaseModel):
    id: int
    cliente_id: int
    origen: str
    destino: str
    peso: float
    descripcion: Optional[str] = None
    estado: EstadoEnvio

    class Config:
        from_attributes = True

class ConductorCreate(BaseModel):
    nombre: str
    licencia: str
    email: str

class ConductorRead(BaseModel):
    id: int
    nombre: str
    licencia: str
    email: str

    class Config:
        from_attributes = True

class EnvioUpdate(BaseModel):
    origen: Optional[str] = None
    destino: Optional[str] = None
    peso: Optional[float] = None
    descripcion: Optional[str] = None
    estado: Optional[EstadoEnvio] = None