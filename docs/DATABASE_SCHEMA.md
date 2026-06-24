# DATABASE_SCHEMA.md

# MSC Copilot - Demo Database

## Objective

The database should simulate a real enterprise environment and support conversational analytics.

---

## Tables

### customers

| Field         | Type    |
| ------------- | ------- |
| id            | INTEGER |
| customer_name | TEXT    |
| city          | TEXT    |
| industry      | TEXT    |
| created_at    | DATE    |

---

### products

| Field        | Type    |
| ------------ | ------- |
| id           | INTEGER |
| product_name | TEXT    |
| category     | TEXT    |
| price        | FLOAT   |

---

### sales

| Field       | Type    |
| ----------- | ------- |
| id          | INTEGER |
| customer_id | INTEGER |
| product_id  | INTEGER |
| city        | TEXT    |
| quantity    | INTEGER |
| revenue     | FLOAT   |
| order_date  | DATE    |

---

### purchase_orders

| Field      | Type    |
| ---------- | ------- |
| id         | INTEGER |
| vendor     | TEXT    |
| amount     | FLOAT   |
| status     | TEXT    |
| created_at | DATE    |

---

### employees

| Field         | Type    |
| ------------- | ------- |
| id            | INTEGER |
| employee_name | TEXT    |
| department    | TEXT    |
| location      | TEXT    |

---

## Demo Data

Customers: 100

Products: 50

Sales Records: 10,000

Purchase Orders: 1,000

Employees: 200

The data should contain realistic trends so charts and analytics appear believable.
