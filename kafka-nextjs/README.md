# Kafka Next.js Producer Application

A modern Next.js application that demonstrates Kafka integration with a beautiful UI for sending messages to different Kafka topics. This application serves as a Kafka producer with support for orders, payments, and notifications.

## 🚀 Features

- **Modern UI**: Clean and responsive interface built with Next.js 15 and Tailwind CSS
- **Multiple Form Types**: Support for Orders, Payments, and Notifications
- **Kafka Integration**: Built with KafkaJS for reliable message production
- **Transaction Support**: Transactional message sending for critical operations
- **Schema Validation**: Type-safe message validation using Zod
- **Topic Management**: Automated topic creation and management

## 📋 Prerequisites

- Node.js 18+ 
- Kafka cluster running (default: localhost:9092)
- npm or yarn package manager

## 🛠️ Installation

1. **Clone and navigate to the project**:
   ```bash
   cd kafka-nextjs
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables** (optional):
   Create a `.env.local` file in the root directory:
   ```env
   KAFKA_BROKERS=localhost:9092
   KAFKA_CLIENT_ID=nextjs-kafka-app
   KAFKA_TOPIC_ORDERS=orders
   KAFKA_TOPIC_PAYMENTS=payments
   KAFKA_TOPIC_NOTIFICATIONS=notifications
   ```

4. **Initialize Kafka topics**:
   ```bash
   npm run topics:init
   ```

5. **Start the development server**:
   ```bash
   npm run dev
   ```

6. **Open your browser** and navigate to `http://localhost:3000`

## 🎯 Usage

### Web Interface

The application provides an intuitive web interface with three main sections:

1. **Order Form** 📦
   - Create new orders with customer and product details
   - Messages sent to the `orders` topic

2. **Payment Form** 💳
   - Process payments with transaction support
   - Uses Kafka transactions for reliability
   - Messages sent to the `payments` topic

3. **Notification Form** 🔔
   - Send notifications and alerts
   - Messages sent to the `notifications` topic

### API Endpoints

The application exposes REST API endpoints for programmatic access:

- `POST /backend/api/orders` - Create new orders
- `POST /backend/api/payments` - Process payments (transactional)
- `POST /backend/api/notifications` - Send notifications

### Example API Usage

```bash
# Send an order
curl -X POST http://localhost:3000/backend/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "key": "order-123",
    "value": {
      "orderId": "order-123",
      "customerId": "customer-456",
      "items": [{"productId": "prod-1", "quantity": 2, "price": 29.99}],
      "totalAmount": 59.98,
      "status": "pending",
      "createdAt": "2024-01-01T12:00:00Z"
    }
  }'

# Send a payment
curl -X POST http://localhost:3000/backend/api/payments \
  -H "Content-Type: application/json" \
  -d '{
    "key": "payment-789",
    "value": {
      "paymentId": "payment-789",
      "orderId": "order-123",
      "amount": 59.98,
      "currency": "USD",
      "method": "credit_card",
      "status": "completed",
      "createdAt": "2024-01-01T12:05:00Z"
    }
  }'

# Send a notification
curl -X POST http://localhost:3000/backend/api/notifications \
  -H "Content-Type: application/json" \
  -d '{
    "key": "notif-101",
    "value": {
      "notificationId": "notif-101",
      "userId": "customer-456",
      "type": "ORDER_CREATED",
      "message": "Your order has been created successfully!",
      "createdAt": "2024-01-01T12:00:30Z"
    }
  }'
```

## 🏗️ Project Structure

```
kafka-nextjs/
├── src/app/
│   ├── backend/           # Backend API and Kafka integration
│   │   ├── api/          # REST API endpoints
│   │   ├── kafka/        # Kafka clients and producers
│   │   ├── schema/       # Zod validation schemas
│   │   └── scripts/      # Utility scripts
│   ├── ui/               # Frontend components
│   └── globals.css       # Global styles
├── package.json
└── README.md
```

## 🔧 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run topics:init` - Initialize Kafka topics

## 🛡️ Message Schemas

### Order Schema
```typescript
{
  orderId: string,
  customerId: string,
  items: Array<{
    productId: string,
    quantity: number,
    price: number
  }>,
  totalAmount: number,
  status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled",
  createdAt: string
}
```

### Payment Schema
```typescript
{
  paymentId: string,
  orderId: string,
  amount: number,
  currency: string,
  method: "credit_card" | "debit_card" | "paypal" | "bank_transfer",
  status: "pending" | "completed" | "failed" | "refunded",
  createdAt: string
}
```

### Notification Schema
```typescript
{
  notificationId: string,
  userId: string,
  type: "ORDER_CREATED" | "PAYMENT_SUCCESS" | "PAYMENT_FAILED",
  message: string,
  createdAt: string
}
```

## 🔌 Kafka Configuration

Default configuration connects to `localhost:9092`. The application automatically creates topics with 3 partitions each:

- `orders` - Order-related messages
- `payments` - Payment transactions
- `notifications` - User notifications

## 🚨 Error Handling

- Input validation using Zod schemas
- Kafka connection retry logic (8 retries)
- Transaction rollback for payment failures
- Graceful error responses with detailed messages

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is part of a Kafka learning repository and is intended for educational purposes.

## 🔗 Related Projects

- [kafka-consumer](../kafka-consumer/) - Consumer services for processing messages
- [docker](../docker/) - Docker setup for Kafka and Zookeeper