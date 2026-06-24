from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.core.database import get_db
from app.models.domain import Customer, Product, Sale, PurchaseOrder, Employee
from app.api.deps import get_api_key

router = APIRouter()

@router.post("/query")
def get_analytics_metrics(db: Session = Depends(get_db), api_key: str = Depends(get_api_key)):
    """Computes total counts and summation metrics across SQLite tables for BI dashboards."""
    sales_count = db.query(Sale).count()
    customers_count = db.query(Customer).count()
    products_count = db.query(Product).count()
    po_count = db.query(PurchaseOrder).count()
    employees_count = db.query(Employee).count()
    
    # Calculate total revenue sum
    total_rev = db.query(func.sum(Sale.revenue)).scalar() or 0.0
    
    return {
        "sales_records_count": sales_count,
        "customers_count": customers_count,
        "products_count": products_count,
        "purchase_orders_count": po_count,
        "employees_count": employees_count,
        "total_revenue": round(float(total_rev), 2)
    }
