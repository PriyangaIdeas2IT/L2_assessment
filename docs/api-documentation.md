# E-Commerce Inventory Management - API Documentation

## Overview
This document outlines all the REST APIs for the e-commerce inventory management system across different microservices.

## Base URLs
- **API Gateway**: `http://localhost:8080`
- **Product Service**: `http://localhost:8081`
- **Inventory Service**: `http://localhost:8082`
- **Order Service**: `http://localhost:8083`
- **Warehouse Service**: `http://localhost:8084`
- **Notification Service**: `http://localhost:8085`
- **Reporting Service**: `http://localhost:8086`

---

## 1. Product Service APIs

### 1.1 Category Management

#### GET /api/v1/categories
**Description**: Get all active categories
**Response**: `200 OK`
```json
[
  {
    "id": 1,
    "name": "Electronics",
    "description": "Electronic devices and accessories",
    "isActive": true,
    "parentId": null,
    "sortOrder": 1,
    "createdAt": "2024-01-15T10:30:00",
    "updatedAt": "2024-01-15T10:30:00"
  }
]
```

#### GET /api/v1/categories/{id}
**Description**: Get category by ID
**Response**: `200 OK` or `404 Not Found`

#### POST /api/v1/categories
**Description**: Create new category
**Request Body**:
```json
{
  "name": "Smartphones",
  "description": "Mobile phones and accessories",
  "parentId": 1,
  "sortOrder": 1
}
```

#### PUT /api/v1/categories/{id}
**Description**: Update category
**Request Body**: Same as POST

#### DELETE /api/v1/categories/{id}
**Description**: Delete category (soft delete)
**Response**: `204 No Content`

#### GET /api/v1/categories/root
**Description**: Get root categories only

#### GET /api/v1/categories/{parentId}/subcategories
**Description**: Get subcategories of a parent

#### GET /api/v1/categories/search?keyword={keyword}
**Description**: Search categories by name

### 1.2 Product Management

#### GET /api/v1/products
**Description**: Get all products with pagination
**Query Parameters**:
- `page`: Page number (default: 0)
- `size`: Page size (default: 20)
- `categoryId`: Filter by category
- `keyword`: Search by name/description
- `minPrice`: Minimum price filter
- `maxPrice`: Maximum price filter

#### GET /api/v1/products/{id}
**Description**: Get product by ID

#### POST /api/v1/products
**Description**: Create new product
**Request Body**:
```json
{
  "name": "iPhone 15 Pro",
  "description": "Latest iPhone model",
  "sku": "IPHONE15PRO-128",
  "price": 999.99,
  "costPrice": 750.00,
  "weight": 0.187,
  "dimensions": "146.7 x 71.5 x 7.8 mm",
  "categoryId": 1,
  "specifications": [
    {
      "name": "Storage",
      "value": "128GB",
      "unit": null
    },
    {
      "name": "Color",
      "value": "Natural Titanium",
      "unit": null
    }
  ]
}
```

#### PUT /api/v1/products/{id}
**Description**: Update product

#### DELETE /api/v1/products/{id}
**Description**: Delete product (soft delete)

#### GET /api/v1/products/sku/{sku}
**Description**: Get product by SKU

#### GET /api/v1/products/category/{categoryId}
**Description**: Get products by category

#### GET /api/v1/products/search
**Description**: Search products

---

## 2. Inventory Service APIs

### 2.1 Stock Management

#### GET /api/v1/inventory/stock
**Description**: Get all stock levels
**Query Parameters**:
- `warehouseId`: Filter by warehouse
- `productId`: Filter by product
- `lowStock`: Filter low stock items (true/false)

#### GET /api/v1/inventory/stock/{productId}
**Description**: Get stock level for specific product

#### GET /api/v1/inventory/stock/{productId}/warehouse/{warehouseId}
**Description**: Get stock level for product at specific warehouse

#### POST /api/v1/inventory/stock/adjust
**Description**: Adjust stock level
**Request Body**:
```json
{
  "productId": 1,
  "warehouseId": 1,
  "quantity": 10,
  "adjustmentType": "ADD", // ADD, REMOVE, SET
  "reason": "Purchase order received",
  "reference": "PO-2024-001"
}
```

#### POST /api/v1/inventory/stock/transfer
**Description**: Transfer stock between warehouses
**Request Body**:
```json
{
  "productId": 1,
  "fromWarehouseId": 1,
  "toWarehouseId": 2,
  "quantity": 5,
  "reason": "Stock redistribution"
}
```

### 2.2 Stock Alerts

#### GET /api/v1/inventory/alerts/low-stock
**Description**: Get low stock alerts

#### GET /api/v1/inventory/alerts/out-of-stock
**Description**: Get out of stock alerts

#### POST /api/v1/inventory/alerts/threshold
**Description**: Set stock threshold for product
**Request Body**:
```json
{
  "productId": 1,
  "warehouseId": 1,
  "minThreshold": 10,
  "maxThreshold": 100
}
```

### 2.3 Stock Movements

#### GET /api/v1/inventory/movements
**Description**: Get stock movement history
**Query Parameters**:
- `productId`: Filter by product
- `warehouseId`: Filter by warehouse
- `startDate`: Start date filter
- `endDate`: End date filter
- `movementType`: Type of movement

#### GET /api/v1/inventory/movements/{id}
**Description**: Get specific stock movement

---

## 3. Order Service APIs

### 3.1 Purchase Orders

#### GET /api/v1/orders/purchase
**Description**: Get all purchase orders
**Query Parameters**:
- `status`: Filter by status
- `supplierId`: Filter by supplier
- `startDate`: Start date filter
- `endDate`: End date filter

#### GET /api/v1/orders/purchase/{id}
**Description**: Get purchase order by ID

#### POST /api/v1/orders/purchase
**Description**: Create purchase order
**Request Body**:
```json
{
  "supplierId": 1,
  "warehouseId": 1,
  "expectedDeliveryDate": "2024-02-15",
  "items": [
    {
      "productId": 1,
      "quantity": 50,
      "unitPrice": 800.00
    }
  ],
  "notes": "Urgent order for Q1"
}
```

#### PUT /api/v1/orders/purchase/{id}
**Description**: Update purchase order

#### PUT /api/v1/orders/purchase/{id}/status
**Description**: Update purchase order status
**Request Body**:
```json
{
  "status": "RECEIVED",
  "receivedDate": "2024-02-10",
  "notes": "Partial delivery received"
}
```

### 3.2 Supplier Management

#### GET /api/v1/suppliers
**Description**: Get all suppliers

#### GET /api/v1/suppliers/{id}
**Description**: Get supplier by ID

#### POST /api/v1/suppliers
**Description**: Create supplier
**Request Body**:
```json
{
  "name": "Apple Inc.",
  "contactPerson": "John Doe",
  "email": "john.doe@apple.com",
  "phone": "+1-555-0123",
  "address": "1 Infinite Loop, Cupertino, CA",
  "taxId": "12-3456789"
}
```

#### PUT /api/v1/suppliers/{id}
**Description**: Update supplier

#### DELETE /api/v1/suppliers/{id}
**Description**: Delete supplier

---

## 4. Warehouse Service APIs

### 4.1 Warehouse Management

#### GET /api/v1/warehouses
**Description**: Get all warehouses

#### GET /api/v1/warehouses/{id}
**Description**: Get warehouse by ID

#### POST /api/v1/warehouses
**Description**: Create warehouse
**Request Body**:
```json
{
  "name": "Main Distribution Center",
  "address": "123 Warehouse Blvd, City, State",
  "contactPerson": "Jane Smith",
  "phone": "+1-555-0456",
  "email": "warehouse@company.com",
  "capacity": 10000,
  "isActive": true
}
```

#### PUT /api/v1/warehouses/{id}
**Description**: Update warehouse

#### DELETE /api/v1/warehouses/{id}
**Description**: Delete warehouse

### 4.2 Warehouse Zones

#### GET /api/v1/warehouses/{id}/zones
**Description**: Get zones in warehouse

#### POST /api/v1/warehouses/{id}/zones
**Description**: Create zone in warehouse

---

## 5. Notification Service APIs

### 5.1 Stock Alerts

#### GET /api/v1/notifications/alerts
**Description**: Get all alerts
**Query Parameters**:
- `type`: Alert type (LOW_STOCK, OUT_OF_STOCK, REORDER)
- `status`: Alert status (ACTIVE, ACKNOWLEDGED, RESOLVED)

#### POST /api/v1/notifications/alerts
**Description**: Create alert
**Request Body**:
```json
{
  "type": "LOW_STOCK",
  "productId": 1,
  "warehouseId": 1,
  "message": "Stock level below threshold",
  "severity": "MEDIUM"
}
```

#### PUT /api/v1/notifications/alerts/{id}/acknowledge
**Description**: Acknowledge alert

### 5.2 Email Notifications

#### POST /api/v1/notifications/email
**Description**: Send email notification
**Request Body**:
```json
{
  "to": "admin@company.com",
  "subject": "Low Stock Alert",
  "template": "low-stock-alert",
  "data": {
    "productName": "iPhone 15 Pro",
    "currentStock": 5,
    "threshold": 10
  }
}
```

---

## 6. Reporting Service APIs

### 6.1 Inventory Reports

#### GET /api/v1/reports/inventory/valuation
**Description**: Get inventory valuation report
**Query Parameters**:
- `warehouseId`: Filter by warehouse
- `categoryId`: Filter by category
- `startDate`: Start date
- `endDate`: End date

#### GET /api/v1/reports/inventory/turnover
**Description**: Get inventory turnover report

#### GET /api/v1/reports/inventory/aging
**Description**: Get inventory aging report

### 6.2 Sales Reports

#### GET /api/v1/reports/sales/summary
**Description**: Get sales summary report

#### GET /api/v1/reports/sales/trends
**Description**: Get sales trends report

### 6.3 Dashboard Data

#### GET /api/v1/reports/dashboard/overview
**Description**: Get dashboard overview data
**Response**:
```json
{
  "totalProducts": 1250,
  "totalValue": 1250000.00,
  "lowStockItems": 15,
  "outOfStockItems": 3,
  "pendingOrders": 8,
  "recentMovements": [...],
  "topProducts": [...],
  "warehouseSummary": [...]
}
```

---

## 7. Authentication & Authorization

### 7.1 Authentication

#### POST /api/v1/auth/login
**Description**: User login
**Request Body**:
```json
{
  "username": "admin",
  "password": "password123"
}
```

#### POST /api/v1/auth/refresh
**Description**: Refresh JWT token

#### POST /api/v1/auth/logout
**Description**: User logout

### 7.2 User Management

#### GET /api/v1/users
**Description**: Get all users

#### POST /api/v1/users
**Description**: Create user

#### PUT /api/v1/users/{id}
**Description**: Update user

---

## 8. WebSocket Endpoints

### 8.1 Real-time Updates

#### WebSocket: /ws/inventory
**Description**: Real-time inventory updates
**Events**:
- `stock-update`: Stock level changes
- `low-stock-alert`: Low stock notifications
- `movement-created`: New stock movements

#### WebSocket: /ws/notifications
**Description**: Real-time notifications
**Events**:
- `alert-created`: New alerts
- `order-status-changed`: Order status updates

---

## 9. Error Responses

### Standard Error Format
```json
{
  "timestamp": "2024-01-15T10:30:00",
  "status": 400,
  "error": "Bad Request",
  "message": "Validation failed",
  "path": "/api/v1/products",
  "details": [
    {
      "field": "name",
      "message": "Product name is required"
    }
  ]
}
```

### Common HTTP Status Codes
- `200 OK`: Success
- `201 Created`: Resource created
- `204 No Content`: Success, no content
- `400 Bad Request`: Invalid request
- `401 Unauthorized`: Authentication required
- `403 Forbidden`: Access denied
- `404 Not Found`: Resource not found
- `409 Conflict`: Resource conflict
- `500 Internal Server Error`: Server error

---

## 10. Rate Limiting

All APIs are subject to rate limiting:
- **GET requests**: 1000 requests per minute
- **POST/PUT/DELETE requests**: 100 requests per minute
- **Authentication endpoints**: 10 requests per minute

Rate limit headers:
- `X-RateLimit-Limit`: Request limit
- `X-RateLimit-Remaining`: Remaining requests
- `X-RateLimit-Reset`: Reset time 