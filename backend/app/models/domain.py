from sqlalchemy import Column, Integer, String, Float, ForeignKey, Date
from sqlalchemy.orm import relationship
from app.core.database import Base

class Customer(Base):
    __tablename__ = "customers"
    
    id = Column(Integer, primary_key=True, index=True)
    customer_name = Column(String, nullable=False)
    city = Column(String, nullable=False, index=True)  # Indexed for regional segmentation
    industry = Column(String, nullable=False)
    created_at = Column(Date, nullable=False)
    
    sales = relationship("Sale", back_populates="customer")

class Product(Base):
    __tablename__ = "products"
    
    id = Column(Integer, primary_key=True, index=True)
    product_name = Column(String, nullable=False)
    category = Column(String, nullable=False, index=True)  # Indexed for product comparison
    price = Column(Float, nullable=False)
    
    sales = relationship("Sale", back_populates="product")

class Sale(Base):
    __tablename__ = "sales"
    
    id = Column(Integer, primary_key=True, index=True)
    customer_id = Column(Integer, ForeignKey("customers.id"), nullable=False, index=True)  # Indexed FK
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False, index=True)   # Indexed FK
    city = Column(String, nullable=False, index=True)                                     # Indexed regional field
    quantity = Column(Integer, nullable=False)
    revenue = Column(Float, nullable=False)
    order_date = Column(Date, nullable=False, index=True)                                 # Indexed date field for trends
    
    customer = relationship("Customer", back_populates="sales")
    product = relationship("Product", back_populates="sales")

class PurchaseOrder(Base):
    __tablename__ = "purchase_orders"
    
    id = Column(Integer, primary_key=True, index=True)
    vendor = Column(String, nullable=False)
    amount = Column(Float, nullable=False)
    status = Column(String, nullable=False)
    created_at = Column(Date, nullable=False, index=True)                                 # Indexed date field

class Employee(Base):
    __tablename__ = "employees"
    
    id = Column(Integer, primary_key=True, index=True)
    employee_name = Column(String, nullable=False)
    department = Column(String, nullable=False)
    location = Column(String, nullable=False)

class DocumentMetadata(Base):
    __tablename__ = "documents"
    
    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String, nullable=False, unique=True)
    size = Column(String, nullable=False)
    uploaded_at = Column(Date, nullable=False)
    status = Column(String, nullable=False)
    chunks = Column(Integer, nullable=False)
