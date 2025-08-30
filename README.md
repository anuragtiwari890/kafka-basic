# Kafka Learning Project

A comprehensive Apache Kafka learning project with modern Next.js producer and TypeScript consumer services. This project demonstrates real-world Kafka usage patterns including message production, consumption, topic management, and monitoring.

## 🚀 Project Overview

This project consists of three main components that work together to demonstrate a complete Kafka messaging system:

- **🐳 Docker Infrastructure** - Kafka cluster with KRaft mode and web UI
- **🌐 Next.js Producer** - Modern web application for sending messages
- **⚡ Consumer Services** - TypeScript services for processing messages

## 📊 System Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Next.js App   │    │  Kafka Cluster  │    │   Consumers     │
│   (Producer)    │───▶│     Topics      │───▶│   Services      │
│                 │    │                 │    │                 │
│ • Orders Form   │    │ • orders        │    │ • Orders        │
│ • Payments Form │    │ • payments      │    │ • Payments      │
│ • Notifications │    │ • notifications │    │ • Notifications │
└─────────────────┘    └─────────────────┘    └─────────────────┘
        │                       │                       │
        │                       │                       │
        ▼                       ▼                       ▼
  http://localhost:3000   http://localhost:8090   Console Output
      Web Interface          Kafka UI              Log Messages
```

## 🎯 Message Flow

1. **Message Creation**: Users create messages through the Next.js web interface
2. **Message Production**: Messages are sent to appropriate Kafka topics with schema validation
3. **Message Distribution**: Kafka distributes messages across partitions
4. **Message Consumption**: Consumer services process messages from their subscribed topics
5. **Monitoring**: Kafka UI provides real-time monitoring and management

## 🛠️ Quick Start Guide

### Prerequisites

- **Docker Desktop** 4.0+ (with Docker Compose)
- **Node.js** 18+
- **npm** or **yarn**
- **4GB+ RAM** available
- **Ports**: 3000, 8090, 9092 available

### 1. Start Kafka Infrastructure

```bash
# Navigate to docker directory
cd docker

# Start Kafka cluster and UI
docker-compose up -d

# Verify services are running
docker-compose ps
```

**Expected Output**:
```
NAME       COMMAND                  SERVICE    STATUS    PORTS
kafka      /opt/bitnami/scripts/... kafka      Up        0.0.0.0:9092->9092/tcp
kafka-ui   java -jar kafka-ui-api... kafka-ui   Up        0.0.0.0:8090->8080/tcp
```

### 2. Set Up Producer Application

```bash
# Navigate to Next.js app
cd ../kafka-nextjs

# Install dependencies
npm install

# Initialize Kafka topics
npm run topics:init

# Start the producer application
npm run dev
```

**Access Points**:
- **Producer Web UI**: http://localhost:3000
- **Kafka Management UI**: http://localhost:8090

### 3. Start Consumer Services

```bash
# Navigate to consumer directory (new terminal)
cd ../kafka-consumer

# Install dependencies
npm install

# Start individual consumers in separate terminals

# Terminal 1 - Orders Consumer
npm run dev:orders

# Terminal 2 - Payments Consumer  
npm run dev:payments

# Terminal 3 - Notifications Consumer A
npm run dev:notifications-a

# Terminal 4 - Notifications Consumer B
npm run dev:notifications-b
```

### 4. Send Test Messages

1. **Open Producer UI**: Navigate to http://localhost:3000
2. **Create Order**: Fill out the order form and submit
3. **Process Payment**: Fill out the payment form with transaction support
4. **Send Notification**: Create a notification message
5. **Monitor Logs**: Check consumer terminal outputs for message processing

## 📝 Creating and Managing Topics

### Automatic Topic Creation

Topics are automatically created when:
- First message is sent to a topic
- `npm run topics:init` is executed in kafka-nextjs
- Kafka has `KAFKA_CFG_AUTO_CREATE_TOPICS_ENABLE: "true"`

### Manual Topic Creation

#### Using Kafka UI (Recommended)

1. **Access Kafka UI**: http://localhost:8090
2. **Navigate to Topics**: Click "Topics" in the sidebar
3. **Create New Topic**: 
   - Click "Create Topic"
   - Set topic name (e.g., "my-custom-topic")
   - Set partitions (recommended: 3)
   - Set replication factor (default: 1)
   - Click "Create"

#### Using Command Line

```bash
# Enter Kafka container
docker exec -it kafka bash

# Create a new topic
kafka-topics.sh --create \
  --topic my-custom-topic \
  --bootstrap-server localhost:9092 \
  --partitions 3 \
  --replication-factor 1

# List all topics
kafka-topics.sh --list --bootstrap-server localhost:9092

# Describe topic details
kafka-topics.sh --describe \
  --topic my-custom-topic \
  --bootstrap-server localhost:9092
```

#### Using Scripts

```bash
# Add custom topic to init-topics.ts
cd kafka-nextjs/src/app/backend/scripts

# Edit init-topics.ts to include your topic
# Then run:
npm run topics:init
```

### Default Topics

The system creates these topics by default:

| Topic | Partitions | Replication | Purpose |
|-------|------------|-------------|---------|
| `orders` | 3 | 1 | Order processing and management |
| `payments` | 3 | 1 | Payment transactions and confirmations |
| `notifications` | 3 | 1 | User notifications and alerts |

## 📊 Monitoring Consumer Logs

### Real-time Log Monitoring

**Consumer Terminal Output Example**:
```bash
# Orders Consumer
[BOOT][orders] brokers=localhost:9092 groupId=orders-consumer-group topic=orders fromBeginning=false
[ORDERS] partition=0 offset=123 key=order-456 value={"orderId":"order-456","customerId":"cust-123",...}

# Payments Consumer  
[BOOT][payments] brokers=localhost:9092 groupId=payments-consumer-group topic=payments fromBeginning=false
[PAYMENTS] partition=1 offset=456 key=payment-789 value={"paymentId":"payment-789","amount":99.99,...}

# Notifications Consumer
[NOTIF-A] p=2 off=789 key=notif-101 value={"notificationId":"notif-101","type":"ORDER_CREATED",...}
```

### Log Information

Each log entry contains:
- **Service Identifier**: [ORDERS], [PAYMENTS], [NOTIF-A], [NOTIF-B]
- **Partition**: Which partition the message came from
- **Offset**: Message position in the partition
- **Key**: Message key (used for partitioning)
- **Value**: Complete message payload (JSON format)

### Using Kafka UI for Monitoring

1. **Access Messages**: http://localhost:8090 → Select Topic → "Messages"
2. **View Consumer Groups**: "Consumer Groups" → Select group → View lag and status
3. **Real-time Monitoring**: Auto-refresh to see new messages
4. **Message Details**: Click any message to see full payload and headers

### Docker Container Logs

```bash
# View Kafka container logs
docker-compose logs -f kafka

# View Kafka UI logs
docker-compose logs -f kafka-ui

# View all container logs
docker-compose logs -f
```

### Performance Monitoring

```bash
# Monitor container resource usage
docker stats kafka kafka-ui

# Check consumer lag via Kafka UI
# Navigate to Consumer Groups → View Lag metrics

# Command line lag check
docker exec -it kafka kafka-consumer-groups.sh \
  --bootstrap-server localhost:9092 \
  --describe --all-groups
```

## 🔧 Troubleshooting

### Common Issues

**1. Port Conflicts**
```bash
# Check if ports are in use
lsof -i :9092  # Kafka
lsof -i :8090  # Kafka UI  
lsof -i :3000  # Next.js app

# Kill conflicting processes
kill -9 <PID>
```

**2. Docker Services Won't Start**
```bash
# Check container status
docker-compose ps

# View detailed logs
docker-compose logs kafka

# Restart services
docker-compose restart

# Clean restart (removes data)
docker-compose down -v
docker-compose up -d
```

**3. Consumers Can't Connect**
```bash
# Test Kafka connectivity
telnet localhost 9092

# Verify broker is accessible
docker exec kafka kafka-broker-api-versions.sh --bootstrap-server localhost:9092

# Check consumer group status
docker exec kafka kafka-consumer-groups.sh --bootstrap-server localhost:9092 --list
```

**4. Messages Not Appearing**
```bash
# Check topic exists
docker exec kafka kafka-topics.sh --list --bootstrap-server localhost:9092

# Verify topic has messages
docker exec kafka kafka-console-consumer.sh \
  --topic orders \
  --bootstrap-server localhost:9092 \
  --from-beginning \
  --max-messages 5
```

## 📁 Project Structure

```
kafka-learning/
├── docker/                    # Kafka infrastructure setup
│   ├── docker-compose.yml     # Kafka + UI services
│   └── README.md              # Docker setup guide
├── kafka-nextjs/              # Producer web application  
│   ├── src/app/
│   │   ├── backend/           # API endpoints & Kafka integration
│   │   └── ui/                # React components & forms
│   ├── package.json           # Next.js dependencies & scripts
│   └── README.md              # Producer setup guide
├── kafka-consumer/            # Consumer services
│   ├── src/
│   │   ├── orders-consumer.ts        # Orders processing
│   │   ├── payments-consumer.ts      # Payments processing  
│   │   ├── notifications-consumer-service-a.ts # Notifications A
│   │   └── notifications-consumer-service-b.ts # Notifications B
│   ├── package.json           # Consumer dependencies & scripts
│   └── README.md              # Consumer setup guide
└── README.md                  # This file - main project guide
```

## 📚 Detailed Documentation

### Component-Specific Guides

- **[Docker Infrastructure Setup](docker/README.md)** - Kafka cluster configuration, networking, and management
- **[Next.js Producer Application](kafka-nextjs/README.md)** - Web interface, API endpoints, and message schemas  
- **[Backend API Documentation](kafka-nextjs/src/app/backend/README.md)** - Kafka integration, schemas, and scripts
- **[Consumer Services Guide](kafka-consumer/README.md)** - Consumer setup, processing logic, and scaling

### Key Learning Topics

1. **Kafka Basics**
   - Topics, partitions, and replication
   - Producers and consumers
   - Consumer groups and load balancing

2. **Modern Development**
   - Next.js 15 with TypeScript
   - Schema validation with Zod
   - Modern ES modules and React 19

3. **Production Patterns**
   - Transactional message sending
   - Error handling and retries
   - Monitoring and observability

4. **Containerization**
   - Docker Compose for local development
   - Service orchestration
   - Volume persistence

## 🚀 Advanced Usage

### Scaling Consumers

```bash
# Run multiple instances of the same consumer group
# Terminal 1
KAFKA_GROUP_ORDERS=orders-group npm run dev:orders

# Terminal 2  
KAFKA_GROUP_ORDERS=orders-group npm run dev:orders

# Kafka will automatically distribute partitions
```

### Custom Message Processing

Extend consumer logic in the respective service files:
- `kafka-consumer/src/orders-consumer.ts`
- `kafka-consumer/src/payments-consumer.ts`
- `kafka-consumer/src/notifications-consumer-service-a.ts`

### Environment Configuration

Create `.env` files in each component directory:

**docker/.env**:
```env
KAFKA_PORT=9092
KAFKA_UI_PORT=8090
```

**kafka-nextjs/.env.local**:
```env
KAFKA_BROKERS=localhost:9092
KAFKA_CLIENT_ID=nextjs-kafka-app
```

**kafka-consumer/.env**:
```env
KAFKA_BROKERS=localhost:9092
KAFKA_CLIENT_ID=kafka-consumer-ts
```

## 🤝 Contributing

1. **Fork the repository**
2. **Create feature branch**: `git checkout -b feature/amazing-feature`
3. **Commit changes**: `git commit -m 'Add amazing feature'`
4. **Push to branch**: `git push origin feature/amazing-feature`
5. **Open Pull Request**

## 📄 License

This project is intended for educational purposes and learning Apache Kafka concepts.

## 🔗 Additional Resources

- [Apache Kafka Documentation](https://kafka.apache.org/documentation/)
- [KafkaJS Library](https://kafka.js.org/)
- [Next.js Documentation](https://nextjs.org/docs)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Docker Compose Reference](https://docs.docker.com/compose/)

---

**Happy Learning!** 🎉 Start with the Quick Start Guide above and explore each component's detailed README for in-depth information.
