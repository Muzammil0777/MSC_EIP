import random
import os
import sys
from datetime import datetime, timedelta, date
from pathlib import Path

# Add backend directory to path
sys.path.append(str(Path(__file__).resolve().parent))

from app.core.config import settings
from app.core.database import engine, SessionLocal, Base
from app.models.domain import Customer, Product, Sale, PurchaseOrder, Employee, DocumentMetadata

def drop_and_recreate_db():
    db_file = settings.SQLITE_DB_PATH
    if os.path.exists(db_file):
        print(f"Removing existing database file: {db_file}")
        try:
            os.remove(db_file)
        except Exception as e:
            print(f"Error removing file: {e}")
            
    print("Creating database tables and indices...")
    Base.metadata.create_all(bind=engine)

def seed_data():
    db = SessionLocal()
    random.seed(42) # Ensure deterministic trends
    
    # 1. Seed Customers (Realistic Names)
    print("Seeding 100 realistic customers...")
    cities = ["Mumbai", "Bangalore", "Delhi", "Chennai", "Hyderabad"]
    industries = ["Finance", "Technology", "Healthcare", "Manufacturing", "Retail", "Energy"]
    
    company_prefixes = ["Quantum", "Apex", "Delta", "Summit", "Vertex", "Core", "Prime", "Matrix", "Horizon", "Infinity", "NextGen", "Nova", "Stellar", "Titan", "Vanguard", "BlueSky", "Integra", "Synapse", "Aegis", "Centaur"]
    company_suffixes = ["Solutions", "Corp", "Industries", "Logistics", "SaaS", "Systems", "Technologies", "Group", "Enterprises", "International", "Partners", "Ventures", "Networks", "Labs", "Dynamics", "Holdings"]
    
    # Pre-define VIP target accounts to guarantee connection with frontend queries
    vip_accounts = [
        {"name": "TechCorp", "city": "Mumbai", "industry": "Technology"},
        {"name": "GlobalIndustries", "city": "Bangalore", "industry": "Manufacturing"},
        {"name": "AlphaLogistics", "city": "Delhi", "industry": "Finance"},
        {"name": "OmniCorporation", "city": "Chennai", "industry": "Retail"},
        {"name": "ApexSaaS Solutions", "city": "Hyderabad", "industry": "Technology"}
    ]
    
    customers = []
    start_date = datetime(2025, 1, 1)
    
    # Insert VIP Accounts first
    for vip in vip_accounts:
        cust = Customer(
            customer_name=vip["name"],
            city=vip["city"],
            industry=vip["industry"],
            created_at=start_date.date()
        )
        db.add(cust)
        customers.append(cust)
        
    # Generate remaining company names dynamically
    generated_names = set()
    while len(customers) < 100:
        name = f"{random.choice(company_prefixes)} {random.choice(company_suffixes)}"
        if name not in generated_names and name not in [v["name"] for v in vip_accounts]:
            generated_names.add(name)
            cust = Customer(
                customer_name=name,
                city=random.choice(cities),
                industry=random.choice(industries),
                created_at=(start_date + timedelta(days=random.randint(0, 365))).date()
            )
            db.add(cust)
            customers.append(cust)
            
    # 2. Seed Products
    print("Seeding 50 products...")
    categories = ["Enterprise SaaS", "Hardware Systems", "Cloud Compute", "Consulting Services"]
    product_prefixes = {
        "Enterprise SaaS": ["CRM Core", "HR Portal", "Billing API", "Marketing Suite", "Analytics Engine"],
        "Hardware Systems": ["Compute Node X", "VPC Router", "Storage Bay 12", "Edge Hub", "Fiber Switch"],
        "Cloud Compute": ["Compute Instance (Large)", "Storage Block v4", "K8s Container Hub", "CDN Edge", "DNS Gateway"],
        "Consulting Services": ["Migration Advisory", "Integration Architecture", "Security Audit Phase I", "SOC-2 Readiness", "Staff Training"]
    }
    
    products = []
    for category in categories:
        prefixes = product_prefixes[category]
        for idx, prefix in enumerate(prefixes):
            for i in range(1, 4):  # Variations
                price = 0.0
                if category == "Enterprise SaaS":
                    price = round(random.uniform(5000, 25000), 2)
                elif category == "Hardware Systems":
                    price = round(random.uniform(15000, 75000), 2)
                elif category == "Cloud Compute":
                    price = round(random.uniform(1000, 8000), 2)
                else:
                    price = round(random.uniform(10000, 50000), 2)
                
                prod = Product(
                    product_name=f"{prefix} {i:02d}",
                    category=category,
                    price=price
                )
                db.add(prod)
                products.append(prod)
                
    db.flush() # Flush to get IDs
    
    # 3. Seed Sales with Seasonality & Regional Preferences (Jan 1, 2025 - Jun 18, 2026)
    print("Seeding 10,000 sales transactions with business seasonality...")
    sales_start = datetime(2025, 1, 1)
    sales_end = datetime(2026, 6, 18)
    delta_days = (sales_end - sales_start).days
    
    for i in range(10000):
        cust = random.choice(customers)
        prod = random.choice(products)
        order_date = sales_start + timedelta(days=random.randint(0, delta_days))
        
        # --- Seasonality Spikes ---
        # Q4 peak (Nov/Dec) and Q2 end (June) see increased volume
        quantity_multiplier = 1.0
        if order_date.month in [11, 12]:
            quantity_multiplier = 1.8  # Q4 holiday/billing rush
        elif order_date.month == 6:
            quantity_multiplier = 1.4  # Q2 closeout sales
            
        # --- VIP Account Spikes ---
        if cust.customer_name in ["TechCorp", "GlobalIndustries"]:
            quantity_multiplier *= 2.5
            
        quantity = max(1, int(random.randint(1, 4) * quantity_multiplier))
        
        # --- Regional Preferences ---
        # Bangalore buys more Cloud Compute, Mumbai buys more SaaS, Delhi buys more Hardware
        if cust.city == "Bangalore" and prod.category == "Cloud Compute":
            quantity = int(quantity * 1.5)
        elif cust.city == "Mumbai" and prod.category == "Enterprise SaaS":
            quantity = int(quantity * 1.5)
        elif cust.city == "Delhi" and prod.category == "Hardware Systems":
            quantity = int(quantity * 1.3)
            
        revenue = round(quantity * prod.price, 2)
        
        sale = Sale(
            customer_id=cust.id,
            product_id=prod.id,
            city=cust.city,
            quantity=quantity,
            revenue=revenue,
            order_date=order_date.date()
        )
        db.add(sale)

    # 4. Seed Purchase Orders
    print("Seeding 1,000 purchase orders...")
    vendors = ["Logitech Corp", "Oracle Data Inc", "Intel Labs", "Microsoft OEM", "Google Cloud", "RedHat Dist"]
    statuses = ["delivered", "approved", "pending"]
    for i in range(1000):
        po_date = sales_start + timedelta(days=random.randint(0, delta_days))
        po = PurchaseOrder(
            vendor=random.choice(vendors),
            amount=round(random.uniform(10000, 250000), 2),
            status=random.choices(statuses, weights=[0.7, 0.2, 0.1])[0],
            created_at=po_date.date()
        )
        db.add(po)

    # 5. Seed Employees
    print("Seeding 200 employees...")
    departments = ["Engineering", "HR", "Sales", "Legal", "Operations", "Finance"]
    locations = ["Mumbai Hub", "Bangalore Tech Park", "Delhi Office", "Chennai Center", "Hyderabad lab"]
    first_names = ["Sarah", "Rohan", "Amit", "Priya", "Vikram", "Deepa", "Sanjay", "Anjali", "Karan", "Sneha", "Muzamil"]
    last_names = ["Jenkins", "Sharma", "Patel", "Nair", "Joshi", "Verma", "Rao", "Reddy", "Mehta", "Sen"]
    
    for i in range(200):
        emp_name = f"{random.choice(first_names)} {random.choice(last_names)}"
        emp = Employee(
            employee_name=emp_name,
            department=random.choice(departments),
            location=random.choice(locations)
        )
        db.add(emp)

    # 6. Seed Documents (Sync with frontend list)
    print("Seeding 2 document metadata records...")
    doc1 = DocumentMetadata(
        filename="SOP_v2_Leave_Guidelines.pdf",
        size="1.4 MB",
        uploaded_at=date(2026, 6, 17),
        status="indexed",
        chunks=24
    )
    doc2 = DocumentMetadata(
        filename="Corporate_Operations_Handbook.pdf",
        size="2.8 MB",
        uploaded_at=date(2026, 6, 18),
        status="indexed",
        chunks=48
    )
    db.add(doc1)
    db.add(doc2)
    
    print("Committing all data changes...")
    db.commit()
    print("Database seeding and indexing completed successfully!")
    db.close()

if __name__ == "__main__":
    drop_and_recreate_db()
    seed_data()
