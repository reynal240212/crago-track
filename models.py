from typing import Optional, List
from enum import Enum
from sqlmodel import SQLModel, Field, Relationship
from enum import Enum

# 1. ENUMS
class EstadoEnvio(str, Enum):
    PENDIENTE = "Pendiente"
    ENVIADO = "Enviado"
    ENTREGADO = "Entregado"
    CANCELADO = "Cancelado"

# 2. TABLA INTERMEDIA (Muchos a Muchos)
class ConductorRuta(SQLModel, table=True):
    conductor_id: Optional[int] = Field(default=None, foreign_key="conductor.id", primary_key=True)
    ruta_id: Optional[int] = Field(default=None, foreign_key="ruta.id", primary_key=True)

# 3. MODELO CLIENTE
class Cliente(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    nombre: str
    email: str = Field(unique=True, max_length=150)
    telefono: Optional[str] = None
    
    # Relación: Un cliente tiene muchos envíos
    envios: List["Envio"] = Relationship(back_populates="cliente")

# 4. MODELO ENVÍO (Actualiza solo las relaciones de este modelo)
class Envio(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    cliente_id: int = Field(foreign_key="cliente.id")
    origen: str
    destino: str
    peso: float
    descripcion: Optional[str] = None
    estado: EstadoEnvio = Field(default=EstadoEnvio.PENDIENTE)
    
    # Relaciones existentes
    cliente: Optional[Cliente] = Relationship(back_populates="envios")
    
    # NUEVA RELACIÓN: Un envío acumula muchos registros de historial
    historial: List["HistorialEstado"] = Relationship(back_populates="envio")

# 5. MODELO CONDUCTOR
class Conductor(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    nombre: str
    licencia: str = Field(unique=True)
    email: str = Field(unique=True)
    
    # Relación muchos a muchos con Rutas usando la tabla intermedia
    rutas: List["Ruta"] = Relationship(back_populates="conductores", link_model=ConductorRuta)

# 6. MODELO RUTA
class Ruta(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    nombre: str
    origen: str
    destino: str
    
    # Relación muchos a muchos con Conductores
    conductores: List[Conductor] = Relationship(back_populates="rutas", link_model=ConductorRuta)

# 7. MODELO HISTORIAL DE ESTADOS (Agregar al final del archivo)
class HistorialEstado(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    envio_id: int = Field(foreign_key="envio.id")
    estado: EstadoEnvio = Field(default=EstadoEnvio.PENDIENTE)
    fecha: datetime = Field(default_factory=datetime.utcnow)
    nota: Optional[str] = Field(default=None)
    
    # Relación inversa hacia el envío
    envio: Optional[Envio] = Relationship(back_populates="historial")