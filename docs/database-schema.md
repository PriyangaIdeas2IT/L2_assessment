# E-Commerce Inventory Management - Database Schema Design

## Overview
This document outlines the complete database schema for the e-commerce inventory management system using MySQL 8.0. The schema is designed to support multiple warehouses, real-time inventory tracking, and comprehensive reporting.

## Database Architecture

### Multi-Database Approach
- **ecommerce_product**: Product and category data
- **ecommerce_inventory**: Stock levels and movements
- **ecommerce_order**: Purchase orders and suppliers
- **ecommerce_warehouse**: Warehouse and location data
- **ecommerce_notification**: Alerts and notifications
- **ecommerce_reporting**: Analytics and reporting data

---

## 1. Product Database Schema

### 1.1 Categories Table
```sql
CREATE TABLE categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    parent_id BIGINT,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_parent_id (parent_id),
    INDEX idx_is_active (is_active),
    INDEX idx_sort_order (sort_order),
    FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE SET NULL
);
```

### 1.2 Products Table
```sql
CREATE TABLE products (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    sku VARCHAR(50) NOT NULL UNIQUE,
    price DECIMAL(10,2) NOT NULL,
    cost_price DECIMAL(10,2),
    weight DECIMAL(8,3),
    dimensions VARCHAR(100),
    is_active BOOLEAN DEFAULT TRUE,
    category_id BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_category_id (category_id),
    INDEX idx_sku (sku),
    INDEX idx_is_active (is_active),
    INDEX idx_price (price),
    INDEX idx_created_at (created_at),
    FOREIGN KEY (category_id) REFERENCES categories(id)
);
```

### 1.3 Product Specifications Table
```sql
CREATE TABLE product_specifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    value VARCHAR(500),
    unit VARCHAR(50),
    sort_order INT DEFAULT 0,
    product_id BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_product_id (product_id),
    INDEX idx_sort_order (sort_order),
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);
```

---

## 2. Inventory Database Schema

### 2.1 Stock Levels Table
```sql
CREATE TABLE stock_levels (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    product_id BIGINT NOT NULL,
    warehouse_id BIGINT NOT NULL,
    quantity INT NOT NULL DEFAULT 0,
    reserved_quantity INT NOT NULL DEFAULT 0,
    available_quantity INT NOT NULL DEFAULT 0,
    min_threshold INT DEFAULT 0,
    max_threshold INT DEFAULT 0,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    UNIQUE KEY uk_product_warehouse (product_id, warehouse_id),
    INDEX idx_warehouse_id (warehouse_id),
    INDEX idx_quantity (quantity),
    INDEX idx_available_quantity (available_quantity),
    INDEX idx_last_updated (last_updated)
);
```

### 2.2 Stock Movements Table
```sql
CREATE TABLE stock_movements (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    product_id BIGINT NOT NULL,
    warehouse_id BIGINT NOT NULL,
    movement_type ENUM('IN', 'OUT', 'TRANSFER_IN', 'TRANSFER_OUT', 'ADJUSTMENT') NOT NULL,
    quantity INT NOT NULL,
    previous_quantity INT NOT NULL,
    new_quantity INT NOT NULL,
    reference_type VARCHAR(50),
    reference_id VARCHAR(100),
    reason TEXT,
    notes TEXT,
    created_by BIGINT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_product_id (product_id),
    INDEX idx_warehouse_id (warehouse_id),
    INDEX idx_movement_type (movement_type),
    INDEX idx_created_at (created_at),
    INDEX idx_reference (reference_type, reference_id)
);
```

### 2.3 Stock Transfers Table
```sql
CREATE TABLE stock_transfers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    product_id BIGINT NOT NULL,
    from_warehouse_id BIGINT NOT NULL,
    to_warehouse_id BIGINT NOT NULL,
    quantity INT NOT NULL,
    status ENUM('PENDING', 'IN_TRANSIT', 'COMPLETED', 'CANCELLED') DEFAULT 'PENDING',
    reason TEXT,
    notes TEXT,
    created_by BIGINT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP NULL,
    
    INDEX idx_product_id (product_id),
    INDEX idx_from_warehouse (from_warehouse_id),
    INDEX idx_to_warehouse (to_warehouse_id),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
);
```

---

## 3. Order Database Schema

### 3.1 Suppliers Table
```sql
CREATE TABLE suppliers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    contact_person VARCHAR(100),
    email VARCHAR(100),
    phone VARCHAR(20),
    address TEXT,
    tax_id VARCHAR(50),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_name (name),
    INDEX idx_is_active (is_active),
    INDEX idx_email (email)
);
```

### 3.2 Purchase Orders Table
```sql
CREATE TABLE purchase_orders (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    po_number VARCHAR(50) NOT NULL UNIQUE,
    supplier_id BIGINT NOT NULL,
    warehouse_id BIGINT NOT NULL,
    status ENUM('DRAFT', 'SUBMITTED', 'APPROVED', 'ORDERED', 'PARTIALLY_RECEIVED', 'RECEIVED', 'CANCELLED') DEFAULT 'DRAFT',
    total_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
    expected_delivery_date DATE,
    actual_delivery_date DATE,
    notes TEXT,
    created_by BIGINT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_supplier_id (supplier_id),
    INDEX idx_warehouse_id (warehouse_id),
    INDEX idx_status (status),
    INDEX idx_po_number (po_number),
    INDEX idx_expected_delivery_date (expected_delivery_date),
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id),
    FOREIGN KEY (warehouse_id) REFERENCES warehouses(id)
);
```

### 3.3 Purchase Order Items Table
```sql
CREATE TABLE purchase_order_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    purchase_order_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(12,2) NOT NULL,
    received_quantity INT DEFAULT 0,
    notes TEXT,
    
    INDEX idx_purchase_order_id (purchase_order_id),
    INDEX idx_product_id (product_id),
    FOREIGN KEY (purchase_order_id) REFERENCES purchase_orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id)
);
```

---

## 4. Warehouse Database Schema

### 4.1 Warehouses Table
```sql
CREATE TABLE warehouses (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    address TEXT NOT NULL,
    contact_person VARCHAR(100),
    phone VARCHAR(20),
    email VARCHAR(100),
    capacity INT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_name (name),
    INDEX idx_is_active (is_active)
);
```

### 4.2 Warehouse Zones Table
```sql
CREATE TABLE warehouse_zones (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    warehouse_id BIGINT NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    capacity INT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_warehouse_id (warehouse_id),
    INDEX idx_is_active (is_active),
    FOREIGN KEY (warehouse_id) REFERENCES warehouses(id) ON DELETE CASCADE
);
```

### 4.3 Warehouse Locations Table
```sql
CREATE TABLE warehouse_locations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    warehouse_id BIGINT NOT NULL,
    zone_id BIGINT,
    location_code VARCHAR(50) NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE KEY uk_warehouse_location (warehouse_id, location_code),
    INDEX idx_warehouse_id (warehouse_id),
    INDEX idx_zone_id (zone_id),
    FOREIGN KEY (warehouse_id) REFERENCES warehouses(id) ON DELETE CASCADE,
    FOREIGN KEY (zone_id) REFERENCES warehouse_zones(id) ON DELETE SET NULL
);
```

---

## 5. Notification Database Schema

### 5.1 Alerts Table
```sql
CREATE TABLE alerts (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    type ENUM('LOW_STOCK', 'OUT_OF_STOCK', 'REORDER', 'SYSTEM') NOT NULL,
    severity ENUM('LOW', 'MEDIUM', 'HIGH', 'CRITICAL') DEFAULT 'MEDIUM',
    product_id BIGINT,
    warehouse_id BIGINT,
    message TEXT NOT NULL,
    status ENUM('ACTIVE', 'ACKNOWLEDGED', 'RESOLVED') DEFAULT 'ACTIVE',
    acknowledged_by BIGINT,
    acknowledged_at TIMESTAMP NULL,
    resolved_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_type (type),
    INDEX idx_severity (severity),
    INDEX idx_status (status),
    INDEX idx_product_id (product_id),
    INDEX idx_warehouse_id (warehouse_id),
    INDEX idx_created_at (created_at)
);
```

### 5.2 Notification Templates Table
```sql
CREATE TABLE notification_templates (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    type ENUM('EMAIL', 'SMS', 'WEBHOOK') NOT NULL,
    subject VARCHAR(200),
    body TEXT NOT NULL,
    variables JSON,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_name (name),
    INDEX idx_type (type),
    INDEX idx_is_active (is_active)
);
```

### 5.3 Notification Logs Table
```sql
CREATE TABLE notification_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    template_id BIGINT,
    recipient VARCHAR(200) NOT NULL,
    subject VARCHAR(200),
    body TEXT,
    status ENUM('PENDING', 'SENT', 'FAILED') DEFAULT 'PENDING',
    error_message TEXT,
    sent_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_template_id (template_id),
    INDEX idx_recipient (recipient),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at),
    FOREIGN KEY (template_id) REFERENCES notification_templates(id)
);
```

---

## 6. Reporting Database Schema

### 6.1 Inventory Valuation Table
```sql
CREATE TABLE inventory_valuations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    warehouse_id BIGINT,
    category_id BIGINT,
    total_products INT NOT NULL DEFAULT 0,
    total_quantity INT NOT NULL DEFAULT 0,
    total_value DECIMAL(15,2) NOT NULL DEFAULT 0,
    average_cost DECIMAL(10,2),
    valuation_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE KEY uk_valuation (warehouse_id, category_id, valuation_date),
    INDEX idx_warehouse_id (warehouse_id),
    INDEX idx_category_id (category_id),
    INDEX idx_valuation_date (valuation_date)
);
```

### 6.2 Inventory Turnover Table
```sql
CREATE TABLE inventory_turnover (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    product_id BIGINT NOT NULL,
    warehouse_id BIGINT NOT NULL,
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    beginning_quantity INT NOT NULL DEFAULT 0,
    ending_quantity INT NOT NULL DEFAULT 0,
    total_in INT NOT NULL DEFAULT 0,
    total_out INT NOT NULL DEFAULT 0,
    turnover_rate DECIMAL(5,2),
    days_inventory DECIMAL(8,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE KEY uk_turnover (product_id, warehouse_id, period_start, period_end),
    INDEX idx_product_id (product_id),
    INDEX idx_warehouse_id (warehouse_id),
    INDEX idx_period (period_start, period_end)
);
```

### 6.3 Dashboard Metrics Table
```sql
CREATE TABLE dashboard_metrics (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    metric_name VARCHAR(100) NOT NULL,
    metric_value DECIMAL(15,2) NOT NULL,
    metric_unit VARCHAR(20),
    category VARCHAR(50),
    warehouse_id BIGINT,
    date_recorded DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_metric_name (metric_name),
    INDEX idx_category (category),
    INDEX idx_warehouse_id (warehouse_id),
    INDEX idx_date_recorded (date_recorded)
);
```

---

## 7. User Management Schema

### 7.1 Users Table
```sql
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(50),
    last_name VARCHAR(50),
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_username (username),
    INDEX idx_email (email),
    INDEX idx_is_active (is_active)
);
```

### 7.2 Roles Table
```sql
CREATE TABLE roles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_name (name),
    INDEX idx_is_active (is_active)
);
```

### 7.3 User Roles Table
```sql
CREATE TABLE user_roles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    role_id BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE KEY uk_user_role (user_id, role_id),
    INDEX idx_user_id (user_id),
    INDEX idx_role_id (role_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE
);
```

---

## 8. Audit Trail Schema

### 8.1 Audit Logs Table
```sql
CREATE TABLE audit_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    table_name VARCHAR(100) NOT NULL,
    record_id BIGINT NOT NULL,
    action ENUM('INSERT', 'UPDATE', 'DELETE') NOT NULL,
    old_values JSON,
    new_values JSON,
    changed_by BIGINT,
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_table_name (table_name),
    INDEX idx_record_id (record_id),
    INDEX idx_action (action),
    INDEX idx_changed_at (changed_at),
    INDEX idx_changed_by (changed_by)
);
```

---

## 9. Indexes and Performance Optimization

### 9.1 Composite Indexes
```sql
-- Stock levels for quick lookups
CREATE INDEX idx_stock_product_warehouse ON stock_levels(product_id, warehouse_id);

-- Stock movements for reporting
CREATE INDEX idx_movements_product_date ON stock_movements(product_id, created_at);

-- Purchase orders for filtering
CREATE INDEX idx_po_supplier_status ON purchase_orders(supplier_id, status);

-- Alerts for dashboard
CREATE INDEX idx_alerts_type_status ON alerts(type, status);
```

### 9.2 Full-Text Search Indexes
```sql
-- Product search
ALTER TABLE products ADD FULLTEXT INDEX ft_products_name_desc (name, description);

-- Category search
ALTER TABLE categories ADD FULLTEXT INDEX ft_categories_name_desc (name, description);
```

---

## 10. Database Views

### 10.1 Stock Summary View
```sql
CREATE VIEW v_stock_summary AS
SELECT 
    p.id as product_id,
    p.name as product_name,
    p.sku,
    c.name as category_name,
    w.id as warehouse_id,
    w.name as warehouse_name,
    sl.quantity,
    sl.available_quantity,
    sl.min_threshold,
    sl.max_threshold,
    CASE 
        WHEN sl.available_quantity <= sl.min_threshold THEN 'LOW_STOCK'
        WHEN sl.available_quantity = 0 THEN 'OUT_OF_STOCK'
        ELSE 'NORMAL'
    END as stock_status
FROM products p
JOIN categories c ON p.category_id = c.id
CROSS JOIN warehouses w
LEFT JOIN stock_levels sl ON p.id = sl.product_id AND w.id = sl.warehouse_id
WHERE p.is_active = TRUE AND w.is_active = TRUE;
```

### 10.2 Inventory Valuation View
```sql
CREATE VIEW v_inventory_valuation AS
SELECT 
    w.name as warehouse_name,
    c.name as category_name,
    COUNT(DISTINCT p.id) as product_count,
    SUM(sl.quantity) as total_quantity,
    SUM(sl.quantity * p.cost_price) as total_value,
    AVG(p.cost_price) as average_cost
FROM warehouses w
CROSS JOIN categories c
LEFT JOIN products p ON c.id = p.category_id
LEFT JOIN stock_levels sl ON p.id = sl.product_id AND w.id = sl.warehouse_id
WHERE w.is_active = TRUE AND c.is_active = TRUE AND p.is_active = TRUE
GROUP BY w.id, c.id;
```

---

## 11. Stored Procedures

### 11.1 Update Stock Level Procedure
```sql
DELIMITER //
CREATE PROCEDURE UpdateStockLevel(
    IN p_product_id BIGINT,
    IN p_warehouse_id BIGINT,
    IN p_quantity INT,
    IN p_movement_type VARCHAR(20),
    IN p_reason TEXT,
    IN p_reference_type VARCHAR(50),
    IN p_reference_id VARCHAR(100)
)
BEGIN
    DECLARE current_quantity INT DEFAULT 0;
    DECLARE new_quantity INT DEFAULT 0;
    
    -- Get current stock level
    SELECT quantity INTO current_quantity 
    FROM stock_levels 
    WHERE product_id = p_product_id AND warehouse_id = p_warehouse_id;
    
    -- Calculate new quantity
    CASE p_movement_type
        WHEN 'IN' THEN SET new_quantity = current_quantity + p_quantity;
        WHEN 'OUT' THEN SET new_quantity = current_quantity - p_quantity;
        WHEN 'SET' THEN SET new_quantity = p_quantity;
        ELSE SET new_quantity = current_quantity;
    END CASE;
    
    -- Update stock level
    INSERT INTO stock_levels (product_id, warehouse_id, quantity, available_quantity)
    VALUES (p_product_id, p_warehouse_id, new_quantity, new_quantity)
    ON DUPLICATE KEY UPDATE 
        quantity = new_quantity,
        available_quantity = new_quantity,
        last_updated = CURRENT_TIMESTAMP;
    
    -- Record movement
    INSERT INTO stock_movements (
        product_id, warehouse_id, movement_type, quantity,
        previous_quantity, new_quantity, reason, reference_type, reference_id
    ) VALUES (
        p_product_id, p_warehouse_id, p_movement_type, p_quantity,
        current_quantity, new_quantity, p_reason, p_reference_type, p_reference_id
    );
    
    -- Check for low stock alert
    IF new_quantity <= (SELECT min_threshold FROM stock_levels WHERE product_id = p_product_id AND warehouse_id = p_warehouse_id) THEN
        INSERT INTO alerts (type, product_id, warehouse_id, message, severity)
        VALUES ('LOW_STOCK', p_product_id, p_warehouse_id, 
                CONCAT('Low stock alert for product ID ', p_product_id), 'MEDIUM');
    END IF;
END //
DELIMITER ;
```

---

## 12. Database Maintenance

### 12.1 Partitioning Strategy
```sql
-- Partition stock_movements by date for better performance
ALTER TABLE stock_movements 
PARTITION BY RANGE (YEAR(created_at)) (
    PARTITION p2023 VALUES LESS THAN (2024),
    PARTITION p2024 VALUES LESS THAN (2025),
    PARTITION p2025 VALUES LESS THAN (2026),
    PARTITION p_future VALUES LESS THAN MAXVALUE
);
```

### 12.2 Backup Strategy
- **Full Backup**: Daily at 2 AM
- **Incremental Backup**: Every 4 hours
- **Transaction Log Backup**: Every 15 minutes
- **Retention**: 30 days for full backups, 7 days for incremental

### 12.3 Monitoring Queries
```sql
-- Check table sizes
SELECT 
    table_schema,
    table_name,
    ROUND(((data_length + index_length) / 1024 / 1024), 2) AS 'Size (MB)'
FROM information_schema.tables 
WHERE table_schema IN ('ecommerce_product', 'ecommerce_inventory', 'ecommerce_order', 'ecommerce_warehouse', 'ecommerce_notification', 'ecommerce_reporting')
ORDER BY (data_length + index_length) DESC;

-- Check slow queries
SELECT * FROM mysql.slow_log ORDER BY start_time DESC LIMIT 10;

-- Check index usage
SELECT 
    table_name,
    index_name,
    cardinality
FROM information_schema.statistics 
WHERE table_schema IN ('ecommerce_product', 'ecommerce_inventory', 'ecommerce_order', 'ecommerce_warehouse', 'ecommerce_notification', 'ecommerce_reporting')
ORDER BY cardinality DESC;
``` 