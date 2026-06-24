from datetime import date
from app.models.domain import Customer, Product, Sale, Employee, PurchaseOrder

def test_database_insert_customers(db_session):
    """Verify customer ORM inserts data successfully."""
    new_customer = Customer(
        customer_name="Test Enterprise Inc",
        city="Mumbai",
        industry="Technology",
        created_at=date(2026, 6, 18)
    )
    db_session.add(new_customer)
    db_session.commit()
    
    saved_customer = db_session.query(Customer).filter_by(customer_name="Test Enterprise Inc").first()
    assert saved_customer is not None
    assert saved_customer.city == "Mumbai"
    assert saved_customer.industry == "Technology"

def test_database_sales_relationships(db_session):
    """Verify sales FK references link correctly to customers and products."""
    cust = Customer(customer_name="Big Corp", city="Delhi", industry="Finance", created_at=date(2026, 1, 1))
    prod = Product(product_name="Database license", category="Enterprise SaaS", price=12000.0)
    db_session.add(cust)
    db_session.add(prod)
    db_session.flush()
    
    new_sale = Sale(
        customer_id=cust.id,
        product_id=prod.id,
        city=cust.city,
        quantity=2,
        revenue=24000.0,
        order_date=date(2026, 6, 1)
    )
    db_session.add(new_sale)
    db_session.commit()
    
    query_sale = db_session.query(Sale).filter_by(revenue=24000.0).first()
    assert query_sale is not None
    assert query_sale.customer.customer_name == "Big Corp"
    assert query_sale.product.product_name == "Database license"
