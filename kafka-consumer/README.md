# Kafka Consumer Services

A collection of TypeScript-based Kafka consumer services for processing messages from different topics. This project provides dedicated consumer services for orders, payments, and notifications with support for multiple consumer groups and scalable message processing.

## 🚀 Features

- **Multiple Consumer Services**: Dedicated consumers for orders, payments, and notifications
- **Consumer Groups**: Proper consumer group management for scalable processing
- **TypeScript**: Full TypeScript support with modern ES modules
- **Hot Reload**: Development mode with automatic restart on file changes
- **Configurable**: Environment-based configuration for all settings
- **Graceful Shutdown**: Proper signal handling for clean shutdowns
- **Error Recovery**: Built-in retry logic and error handling

## 📋 Prerequisites

- Node.js 18+
- Kafka cluster running (default: localhost:9092)
- npm or yarn package manager

## 🛠️ Installation

1. **Navigate to the consumer project**:
   ```bash
   cd kafka-consumer
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables** (optional):
   Create a `.env` file in the root directory:
   ```env
   # Kafka Configuration
   KAFKA_BROKERS=localhost:9092
   KAFKA_CLIENT_ID=kafka-consumer-ts
   KAFKA_FROM_BEGINNING=false
   
   # Topic Names
   KAFKA_TOPIC_ORDERS=orders
   KAFKA_TOPIC_PAYMENTS=payments
   KAFKA_TOPIC_NOTIFICATIONS=notifications
   
   # Consumer Groups
   KAFKA_GROUP_ORDERS=orders-consumer-group
   KAFKA_GROUP_PAYMENTS=payments-consumer-group
   KAFKA_GROUP_NOTIFICATIONS_A=notifications-a-consumer-group
   KAFKA_GROUP_NOTIFICATIONS_B=notifications-b-consumer-group
   ```

## 🎯 Usage

### Development Mode (Hot Reload)

Start individual consumer services in development mode:

```bash
# Orders consumer
npm run dev:orders

# Payments consumer  
npm run dev:payments

# Notifications consumer (Service A)
npm run dev:notifications-a

# Notifications consumer (Service B)
npm run dev:notifications-b
```

### Production Mode

1. **Build the project**:
   ```bash
   npm run build
   ```

2. **Start individual services**:
   ```bash
   # Orders consumer
   npm run start:orders

   # Payments consumer
   npm run start:payments
   
   # For notifications, run directly:
   node dist/notifications-consumer-service-a.js
   node dist/notifications-consumer-service-b.js
   ```

### Running Multiple Consumers

You can run multiple consumer instances simultaneously in different terminals to demonstrate load balancing:

```bash
# Terminal 1
npm run dev:orders

# Terminal 2  
npm run dev:payments

# Terminal 3
npm run dev:notifications-a

# Terminal 4
npm run dev:notifications-b
```

## 📊 Consumer Services

### 1. Orders Consumer (`orders-consumer.ts`)

**Purpose**: Processes order-related messages from the orders topic

- **Topic**: `KAFKA_TOPIC_ORDERS` (default: "orders")
- **Consumer Group**: `KAFKA_GROUP_ORDERS` (default: "orders-consumer-group")
- **Processing**: Logs order details and can be extended for order processing logic

**Example Output**:
```
[BOOT][orders] brokers=localhost:9092 groupId=orders-consumer-group topic=orders fromBeginning=false
[ORDERS] partition=0 offset=123 key=order-456 value={"orderId":"order-456","customerId":"cust-123",...}
```

**Use Cases**:
- Order validation and processing
- Inventory management
- Order status updates
- Integration with fulfillment systems

### 2. Payments Consumer (`payments-consumer.ts`)

**Purpose**: Processes payment transactions from the payments topic

- **Topic**: `KAFKA_TOPIC_PAYMENTS` (default: "payments")
- **Consumer Group**: `KAFKA_GROUP_PAYMENTS` (default: "payments-consumer-group")
- **Processing**: Handles payment confirmations and can trigger downstream processes

**Example Output**:
```
[BOOT][payments] brokers=localhost:9092 groupId=payments-consumer-group topic=payments fromBeginning=false
[PAYMENTS] partition=1 offset=456 key=payment-789 value={"paymentId":"payment-789","amount":99.99,...}
```

**Use Cases**:
- Payment verification
- Financial reconciliation
- Fraud detection
- Payment status notifications

### 3. Notifications Consumer Service A (`notifications-consumer-service-a.ts`)

**Purpose**: Processes notifications with Service A configuration

- **Topic**: `KAFKA_TOPIC_NOTIFICATIONS` (default: "notifications")
- **Consumer Group**: `KAFKA_GROUP_NOTIFICATIONS_A` (default: "notifications-a-consumer-group")
- **Default Brokers**: `localhost:9094` (configurable)

**Example Output**:
```
[NOTIF-A] p=2 off=789 key=notif-101 value={"notificationId":"notif-101","type":"ORDER_CREATED",...}
```

### 4. Notifications Consumer Service B (`notifications-consumer-service-b.ts`)

**Purpose**: Processes notifications with Service B configuration for load balancing

- **Topic**: `KAFKA_TOPIC_NOTIFICATIONS` (default: "notifications")
- **Consumer Group**: `KAFKA_GROUP_NOTIFICATIONS_B` (default: "notifications-b-consumer-group")
- **Default Brokers**: `localhost:9094` (configurable)

**Example Output**:
```
[NOTIF-B] p=1 off=790 key=notif-102 value={"notificationId":"notif-102","type":"PAYMENT_SUCCESS",...}
```

**Use Cases**:
- Email notifications
- SMS alerts
- Push notifications
- User activity tracking

## 🏗️ Project Structure

```
kafka-consumer/
├── src/
│   ├── config.ts                          # Shared configuration
│   ├── orders-consumer.ts                 # Orders processing service
│   ├── payments-consumer.ts               # Payments processing service
│   ├── notifications-consumer-service-a.ts # Notifications service A
│   └── notifications-consumer-service-b.ts # Notifications service B
├── dist/                                  # Compiled JavaScript output
├── package.json                           # Dependencies and scripts
├── tsconfig.json                          # TypeScript configuration
└── README.md                              # This file
```

## ⚙️ Configuration

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `KAFKA_BROKERS` | `localhost:9092` | Comma-separated Kafka broker addresses |
| `KAFKA_CLIENT_ID` | `kafka-consumer-ts` | Kafka client identifier |
| `KAFKA_FROM_BEGINNING` | `false` | Whether to consume from beginning of topic |
| `KAFKA_TOPIC_ORDERS` | `orders` | Orders topic name |
| `KAFKA_TOPIC_PAYMENTS` | `payments` | Payments topic name |
| `KAFKA_TOPIC_NOTIFICATIONS` | `notifications` | Notifications topic name |
| `KAFKA_GROUP_ORDERS` | `orders-consumer-group` | Orders consumer group ID |
| `KAFKA_GROUP_PAYMENTS` | `payments-consumer-group` | Payments consumer group ID |
| `KAFKA_GROUP_NOTIFICATIONS_A` | `notifications-a-consumer-group` | Notifications A consumer group ID |
| `KAFKA_GROUP_NOTIFICATIONS_B` | `notifications-b-consumer-group` | Notifications B consumer group ID |

### Shared Configuration (`config.ts`)

The shared configuration module provides common settings used across all consumer services:

```typescript
export const brokers = (process.env.KAFKA_BROKERS || 'localhost:9092').split(',');
export const clientId = process.env.KAFKA_CLIENT_ID || 'kafka-consumer-ts';
export const fromBeginning = (process.env.KAFKA_FROM_BEGINNING || 'false').toLowerCase() === 'true';
```

## 🔧 Consumer Group Strategy

### Load Balancing

Each consumer service uses its own consumer group, enabling:

- **Parallel Processing**: Multiple consumers can process different partitions simultaneously
- **Fault Tolerance**: If one consumer fails, others continue processing
- **Scalability**: Add more consumer instances to handle increased load

### Multiple Notification Services

The project includes two notification consumer services (`service-a` and `service-b`) to demonstrate:

- **Different Consumer Groups**: Each service can process all messages independently
- **Load Distribution**: Same topic, different consumer groups for different processing logic
- **Service Isolation**: Independent processing and failure handling

## 🛡️ Error Handling & Resilience

### Connection Retry

All consumers include retry logic with exponential backoff:
- **Retry Count**: 8 retries for connection failures
- **Automatic Reconnection**: Handles temporary network issues
- **Graceful Degradation**: Continues processing after recovery

### Graceful Shutdown

Proper signal handling ensures clean shutdowns:

```typescript
process.on('SIGINT', async () => { 
  await consumer.disconnect(); 
  process.exit(0); 
});

process.on('SIGTERM', async () => { 
  await consumer.disconnect(); 
  process.exit(0); 
});
```

### Error Recovery

Each consumer includes comprehensive error handling:
- **Fatal Error Logging**: Detailed error information
- **Clean Disconnection**: Ensures proper resource cleanup
- **Process Exit**: Prevents zombie processes

## 📊 Message Processing

### Message Format

All consumers expect messages in the following format:

```typescript
{
  topic: string,
  partition: number,
  message: {
    key: Buffer | null,
    value: Buffer | null,
    offset: string,
    timestamp: string
  }
}
```

### Processing Logic

Each consumer logs the following information:
- **Partition**: Which partition the message came from
- **Offset**: Message position in the partition
- **Key**: Message key (for partitioning)
- **Value**: Message content (typically JSON)

## 🚀 Scaling and Performance

### Horizontal Scaling

Add more consumer instances to scale processing:

```bash
# Run multiple instances of the same consumer
# Terminal 1
KAFKA_GROUP_ORDERS=orders-group-1 npm run dev:orders

# Terminal 2
KAFKA_GROUP_ORDERS=orders-group-1 npm run dev:orders
```

### Partition Strategy

- **Multiple Partitions**: Topics are configured with 3 partitions for parallel processing
- **Key-based Partitioning**: Messages with the same key go to the same partition
- **Load Distribution**: Partitions are distributed across available consumers

### Performance Monitoring

Monitor consumer performance by watching:
- **Lag**: Difference between latest offset and consumer offset
- **Throughput**: Messages processed per second
- **Error Rate**: Failed message processing attempts

## 🧪 Testing Consumer Services

### 1. Start Kafka (using docker)

```bash
cd ../docker
docker-compose up -d
```

### 2. Start Consumer Services

```bash
# Start all consumers in separate terminals
npm run dev:orders
npm run dev:payments  
npm run dev:notifications-a
npm run dev:notifications-b
```

### 3. Send Test Messages

Use the [kafka-nextjs](../kafka-nextjs/) producer to send test messages:

```bash
cd ../kafka-nextjs
npm run dev

# Navigate to http://localhost:3000
# Send test orders, payments, and notifications
```

### 4. Verify Message Processing

Check the consumer terminal outputs to verify messages are being processed correctly.

## 🔗 Integration with Producer

This consumer project is designed to work with:

- **[kafka-nextjs](../kafka-nextjs/)**: Producer application that sends messages
- **[docker](../docker/)**: Kafka infrastructure setup

### Message Compatibility

Consumers expect messages in the formats defined by the producer schemas:

- **Orders**: Order creation and updates
- **Payments**: Payment processing and confirmations  
- **Notifications**: User notifications and alerts

## 📈 Extending Consumer Logic

### Adding Business Logic

Extend each consumer with specific business logic:

```typescript
// Example: Extended order processing
eachMessage: async ({ topic, partition, message }) => {
  const key = message.key?.toString();
  const value = message.value?.toString();
  
  try {
    const order = JSON.parse(value || '{}');
    
    // Add your business logic here:
    await validateOrder(order);
    await updateInventory(order);
    await sendConfirmationEmail(order);
    
    console.log(`[ORDERS] Processed order: ${order.orderId}`);
  } catch (error) {
    console.error(`[ORDERS] Processing failed:`, error);
    // Implement error handling (dead letter queue, retry, etc.)
  }
}
```

### Adding New Consumer Services

Create new consumer services by:

1. **Copy existing consumer**: Use `orders-consumer.ts` as template
2. **Update configuration**: Change topic and consumer group
3. **Add script**: Add npm script in `package.json`
4. **Implement logic**: Add specific message processing logic

## 🐳 Docker Integration

The consumers work seamlessly with the Docker Kafka setup:

```bash
# Start Kafka infrastructure
cd ../docker && docker-compose up -d

# Start consumers
npm run dev:orders
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-consumer`)
3. Commit your changes (`git commit -m 'Add amazing consumer feature'`)
4. Push to the branch (`git push origin feature/amazing-consumer`)
5. Open a Pull Request

## 📄 License

This project is part of a Kafka learning repository and is intended for educational purposes.
