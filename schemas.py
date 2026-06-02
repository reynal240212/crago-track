from pydantic import BaseModel, EmailStr
from typing import Optional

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