from sqlmodel import SQLModel, create_engine, Session

# 1. Definimos el nombre del archivo de la base de datos SQLite
sqlite_file_name = "database.db"
sqlite_url = f"sqlite:///{sqlite_file_name}"

# 2. Creamos el motor de conexión
# connect_args={"check_same_thread": False} es necesario solo para SQLite en FastAPI
engine = create_engine(sqlite_url, echo=True, connect_args={"check_same_thread": False})

# 3. Función para crear las tablas físicamente
def create_db_and_tables():
    # Es VITAL importar los modelos aquí antes de llamar a create_all
    # para que SQLModel sepa qué tablas existen.
    import models
    SQLModel.metadata.create_all(engine)

# 4. Dependencia que usaremos más adelante en los endpoints (routers)
def get_session():
    with Session(engine) as session:
        yield session