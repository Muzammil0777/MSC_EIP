from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from app.core.config import settings

# Determine database URL: use postgresql/other if provided, fallback to local SQLite
db_url = settings.DATABASE_URL
if not db_url:
    db_url = f"sqlite:///{settings.SQLITE_DB_PATH}"

# Configure connection arguments (check_same_thread is SQLite specific)
connect_args = {}
if db_url.startswith("sqlite"):
    connect_args = {"check_same_thread": False}

# Setup SQLAlchemy engine
engine = create_engine(
    db_url, 
    connect_args=connect_args,
    pool_pre_ping=True  # Recommended for enterprise servers to recycle stale connections
)

SessionLocal = sessionmaker(
    autocommit=False, 
    autoflush=False, 
    bind=engine
)

Base = declarative_base()

# Dependency injection generator for endpoints
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
