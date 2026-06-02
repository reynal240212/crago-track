from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlmodel import Session
from database import get_session
from auth import crear_access_token
# Aquí importarías tu lógica de validación de usuario contra la BD si el taller la pide

router = APIRouter(
    prefix="/auth",
    tags=["Autenticación"]
)

@router.post("/login")
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_session)):
    # De momento, una validación de prueba estática (revisa qué pide tu guía exacta)
    if form_data.username != "admin" or form_data.password != "cargo123":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Usuario o contraseña incorrectos",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token = crear_access_token(data={"sub": form_data.username})
    return {"access_token": access_token, "token_type": "bearer"}