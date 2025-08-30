# Backend API & Kafka Integration

This directory contains the backend implementation for the Kafka Next.js application, including API endpoints, Kafka integration, message schemas, and utility scripts.

## 📁 Directory Structure

```
backend/
├── api/                  # REST API route handlers
│   ├── notifications/    # Notification endpoint
│   ├── orders/          # Orders endpoint  
│   └── payments/        # Payments endpoint
├── kafka/               # Kafka client configuration
│   ├── admin.ts         # Topic management
│   ├── client.ts        # Kafka client setup
│   ├── producer.ts      # Standard producer
│   └── tx-producer.ts   # Transactional producer
├── schema/              # Zod validation schemas
│   ├── notifications.ts # Notification message schema
│   ├── orders.ts        # Order message schema
│   └── payments.ts      # Payment message schema
└── scripts/             # Utility scripts
    └── init-topics.ts   # Topic initialization
```

## 🛠️ API Endpoints

### Orders API (`/backend/api/orders`)

**POST** - Create a new order

- **Purpose**: Sends order data to the Kafka `orders` topic
- **Schema Validation**: Uses `OrderSchema` for input validation
- **Topic**: `KAFKA_TOPIC_ORDERS` (default: "orders")
- **Producer Type**: Standard producer

**Request Format**:
```json
{
  "key": "optional-partition-key",
  "value": {
    "orderId": "order-123",
    "customerId": "customer-456", 
    "items": [
      {
        "productId": "prod-1",
        "quantity": 2,
        "price": 29.99
      }
    ],
    "totalAmount": 59.98,
    "status": "pending",
    "createdAt": "2024-01-01T12:00:00Z"
  }
}
```

### Payments API (`/backend/api/payments`)

**POST** - Process a payment transaction

- **Purpose**: Sends payment data to the Kafka `payments` topic using transactions
- **Schema Validation**: Uses `PaymentSchema` for input validation  
- **Topic**: `KAFKA_TOPIC_PAYMENTS` (default: "payments")
- **Producer Type**: Transactional producer (ensures atomicity)

**Request Format**:
```json
{
  "key": "optional-partition-key",
  "value": {
    "paymentId": "payment-789",
    "orderId": "order-123",
    "amount": 59.98,
    "currency": "USD",
    "method": "credit_card",
    "status": "completed", 
    "createdAt": "2024-01-01T12:05:00Z"
  }
}
```

**Transaction Behavior**:
- Creates a Kafka transaction before sending
- Commits on success, aborts on failure
- Returns transaction status in response

### Notifications API (`/backend/api/notifications`)

**POST** - Send a notification

- **Purpose**: Sends notification data to the Kafka `notifications` topic
- **Schema Validation**: Uses `NotificationSchema` for input validation
- **Topic**: `KAFKA_TOPIC_NOTIFICATIONS` (default: "notifications") 
- **Producer Type**: Standard producer

**Request Format**:
```json
{
  "key": "optional-partition-key", 
  "value": {
    "notificationId": "notif-101",
    "userId": "customer-456",
    "type": "ORDER_CREATED",
    "message": "Your order has been created successfully!",
    "createdAt": "2024-01-01T12:00:30Z"
  }
}
```

## ⚙️ Kafka Integration

### Client Configuration (`kafka/client.ts`)

- **Brokers**: Configurable via `KAFKA_BROKERS` environment variable
- **Client ID**: Configurable via `KAFKA_CLIENT_ID` environment variable  
- **Retry Logic**: 8 retries with exponential backoff
- **Log Level**: INFO level logging

### Standard Producer (`kafka/producer.ts`)

- **Connection Management**: Singleton pattern with connection caching
- **Message Format**: Supports key-value pairs with optional headers
- **Buffer Handling**: Automatically converts strings to buffers

### Transactional Producer (`kafka/tx-producer.ts`)

- **Transaction Support**: Full ACID transaction capabilities
- **Isolation**: Ensures atomic message delivery
- **Error Recovery**: Automatic transaction abort on failures

### Topic Administration (`kafka/admin.ts`)

- **Topic Creation**: Automated topic creation with custom partitions
- **Replication**: Configurable replication factor (default: 1)
- **Leader Election**: Waits for partition leaders before completing

## 📋 Message Schemas

### Order Schema (`schema/orders.ts`)

```typescript
{
  orderId: string (min: 1),
  customerId: string (min: 1),
  items: Array<{
    productId: string (min: 1),
    quantity: number (min: 1), 
    price: number (min: 0)
  }> (min: 1 item),
  totalAmount: number (min: 0),
  status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled",
  createdAt: string (min: 1) // ISO timestamp recommended
}
```

### Payment Schema (`schema/payments.ts`)

```typescript
{
  paymentId: string (min: 1),
  orderId: string (min: 1),
  amount: number (min: 0),
  currency: string (min: 1),
  method: "credit_card" | "debit_card" | "paypal" | "bank_transfer",
  status: "pending" | "completed" | "failed" | "refunded", 
  createdAt: string (min: 1) // ISO timestamp recommended
}
```

### Notification Schema (`schema/notifications.ts`)

```typescript
{
  notificationId: string (min: 1),
  userId: string (min: 1),
  type: "ORDER_CREATED" | "PAYMENT_SUCCESS" | "PAYMENT_FAILED",
  message: string (min: 1),
  createdAt: string (min: 1) // ISO timestamp recommended
}
```

## 🔧 Scripts

### Topic Initialization (`scripts/init-topics.ts`)

**Purpose**: Creates required Kafka topics with proper configuration

**Usage**:
```bash
npm run topics:init
```

**Topics Created**:
- `orders` - 3 partitions, 1 replica
- `payments` - 3 partitions, 1 replica  

**Environment Variables**:
- `KAFKA_TOPIC_ORDERS` - Orders topic name
- `KAFKA_TOPIC_PAYMENTS` - Payments topic name

## 🔒 Error Handling

### Validation Errors

- **Schema Validation**: Zod provides detailed validation error messages
- **HTTP Status**: 400 Bad Request for validation failures
- **Error Format**: Flattened error structure for easy parsing

### Kafka Errors

- **Connection Failures**: Automatic retry with exponential backoff
- **Transaction Failures**: Automatic rollback and error reporting
- **Topic Errors**: Graceful handling of missing topics

### Example Error Responses

**Validation Error**:
```json
{
  "error": {
    "fieldErrors": {
      "orderId": ["String must contain at least 1 character(s)"]
    }
  }
}
```

**Transaction Error**:
```json
{
  "status": "aborted",
  "error": "Transaction timed out"
}
```

## 🚀 Performance Considerations

### Connection Pooling
- Producers use singleton pattern to avoid connection overhead
- Connections are cached and reused across requests

### Message Batching
- KafkaJS automatically batches messages for better throughput
- Configurable batch size and linger time

### Partitioning Strategy
- Optional message keys for custom partitioning
- Even distribution across 3 partitions by default

## 🔧 Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `KAFKA_BROKERS` | `localhost:9092` | Comma-separated broker list |
| `KAFKA_CLIENT_ID` | `nextjs-kafka-app` | Kafka client identifier |
| `KAFKA_TOPIC_ORDERS` | `orders` | Orders topic name |
| `KAFKA_TOPIC_PAYMENTS` | `payments` | Payments topic name |
| `KAFKA_TOPIC_NOTIFICATIONS` | `notifications` | Notifications topic name |

## 🧪 Testing the API

### Using curl

```bash
# Test orders endpoint
curl -X POST http://localhost:3000/backend/api/orders \
  -H "Content-Type: application/json" \
  -d '{"value": {"orderId": "test-123", "customerId": "cust-456", "items": [{"productId": "prod-1", "quantity": 1, "price": 10.00}], "totalAmount": 10.00, "status": "pending", "createdAt": "2024-01-01T12:00:00Z"}}'

# Test payments endpoint  
curl -X POST http://localhost:3000/backend/api/payments \
  -H "Content-Type: application/json" \
  -d '{"value": {"paymentId": "pay-789", "orderId": "test-123", "amount": 10.00, "currency": "USD", "method": "credit_card", "status": "completed", "createdAt": "2024-01-01T12:05:00Z"}}'

# Test notifications endpoint
curl -X POST http://localhost:3000/backend/api/notifications \
  -H "Content-Type: application/json" \
  -d '{"value": {"notificationId": "notif-101", "userId": "cust-456", "type": "ORDER_CREATED", "message": "Test notification", "createdAt": "2024-01-01T12:00:30Z"}}'
```

### Expected Responses

**Success Response**:
```json
{
  "status": "ok",
  "resp": [
    {
      "topicName": "orders",
      "partition": 0,
      "errorCode": 0,
      "offset": "12345"
    }
  ]
}
```

**Transaction Success**:
```json
{
  "status": "committed"
}
```

## 🔗 Integration with Consumers

This backend is designed to work with the [kafka-consumer](../../../kafka-consumer/) project which provides:

- Order processing services
- Payment verification services  
- Notification delivery services
- Event sourcing capabilities

The messages produced by this backend follow standardized schemas that the consumers expect, ensuring seamless integration across the system.
