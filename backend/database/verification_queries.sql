-- =====================================================================
-- DATABASE VERIFICATION QUERIES - MSC AI HUB
-- Use these queries to verify the seeded enterprise data and trends
-- =====================================================================

-- 1. Sales Trend over Time (Verify Q4 Spikes and Q2 June Peaks)
SELECT 
    strftime('%Y-%m', order_date) as month,
    COUNT(id) as total_orders,
    SUM(quantity) as total_quantity,
    ROUND(SUM(revenue), 2) as total_revenue
FROM sales
GROUP BY month
ORDER BY month ASC;

-- 2. Top 5 Customer Accounts by Revenue (Verify VIP Customer Setup)
-- Expected top accounts: TechCorp and GlobalIndustries
SELECT 
    c.customer_name,
    c.city,
    c.industry,
    COUNT(s.id) as order_count,
    ROUND(SUM(s.revenue), 2) as total_revenue
FROM sales s
JOIN customers c ON s.customer_id = c.id
GROUP BY c.customer_name, c.city, c.industry
ORDER BY total_revenue DESC
LIMIT 5;

-- 3. Regional Sales Distribution (Verify City revenue shares)
SELECT 
    city,
    COUNT(id) as transaction_count,
    ROUND(SUM(revenue), 2) as total_revenue,
    ROUND((SUM(revenue) * 100.0 / (SELECT SUM(revenue) FROM sales)), 2) as market_share_percentage
FROM sales
GROUP BY city
ORDER BY total_revenue DESC;

-- 4. Product Category Share by City (Verify Regional Preferences)
-- Bangalore expected bias: Cloud Compute
-- Mumbai expected bias: Enterprise SaaS
-- Delhi expected bias: Hardware Systems
SELECT 
    s.city,
    p.category,
    ROUND(SUM(s.revenue), 2) as category_revenue
FROM sales s
JOIN products p ON s.product_id = p.id
GROUP BY s.city, p.category
ORDER BY s.city, category_revenue DESC;

-- 5. Documents Audit Trail (Verify synchronization with RAG collection)
SELECT 
    filename,
    size,
    uploaded_at,
    chunks,
    status
FROM documents
ORDER BY uploaded_at DESC;

-- 6. Index Optimization Check (Explain execution plan for relational joins)
EXPLAIN QUERY PLAN
SELECT c.customer_name, SUM(s.revenue)
FROM sales s
JOIN customers c ON s.customer_id = c.id
WHERE s.city = 'Mumbai' AND s.order_date >= '2026-01-01'
GROUP BY c.customer_name;
