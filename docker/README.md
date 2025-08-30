# Kafka Docker Infrastructure

A complete Docker Compose setup for running Apache Kafka with KRaft mode (no Zookeeper) and a web-based management UI. This setup provides a local Kafka development environment that's compatible with both Intel/AMD and Apple Silicon (M1/M2) architectures.

## 🚀 Features

- **KRaft Mode**: Modern Kafka setup without Zookeeper dependency
- **Cross-Platform**: Compatible with Intel/AMD and Apple Silicon (M1/M2) chips
- **Web UI**: Kafka UI for easy topic and message management
- **Persistent Storage**: Data persistence across container restarts
- **Production Ready**: Configuration suitable for local development and testing
- **Auto Topic Creation**: Automatically creates topics when first message is sent

## 📋 Prerequisites

- Docker Desktop 4.0+ or Docker Engine 20.10+
- Docker Compose 2.0+
- At least 4GB of available RAM
- Ports 9092 and 8090 available on your system

## 🛠️ Quick Start

### 1. Start Kafka Infrastructure

```bash
# Navigate to docker directory
cd docker

# Start all services in detached mode
docker-compose up -d

# View logs (optional)
docker-compose logs -f
```

### 2. Verify Setup

```bash
# Check running containers
docker-compose ps

# Expected output:
# NAME       COMMAND                  SERVICE    STATUS    PORTS
# kafka      /opt/bitnami/scripts/...  kafka      Up        0.0.0.0:9092->9092/tcp
# kafka-ui   java -jar kafka-ui-api...  kafka-ui   Up        0.0.0.0:8090->8080/tcp
```

### 3. Access Kafka UI

Open your browser and navigate to: **http://localhost:8090**

The Kafka UI provides:
- Topic management and creation
- Message browsing and searching
- Consumer group monitoring
- Cluster health monitoring
- Schema registry (if configured)

## ⚙️ Service Configuration

### Kafka Service

**Container Details**:
- **Image**: `bitnami/kafka:latest`
- **Container Name**: `kafka`
- **Platform**: `linux/amd64` (M1/M2 compatible)
- **Client Port**: `9092` (localhost:9092)
- **Internal Port**: `29092` (inter-container communication)

**KRaft Configuration**:
- **Mode**: Controller + Broker (single node)
- **Node ID**: 1
- **Controller Port**: 9093
- **No Zookeeper**: Uses KRaft consensus algorithm

**Key Features**:
- Auto topic creation enabled
- Persistent data storage
- Plaintext authentication (development mode)
- Optimized for local development

### Kafka UI Service

**Container Details**:
- **Image**: `provectuslabs/kafka-ui:latest`
- **Container Name**: `kafka-ui`
- **Web Port**: `8090` (http://localhost:8090)
- **Cluster Name**: `local`

**Features**:
- Topic management interface
- Message producer and consumer
- Real-time monitoring
- Consumer group visualization
- Configuration management

## 🔧 Environment Configuration

### Default Settings

| Component | Setting | Value | Description |
|-----------|---------|-------|-------------|
| Kafka | Client Port | 9092 | External client connections |
| Kafka | Inter-broker Port | 29092 | Container-to-container communication |
| Kafka | Controller Port | 9093 | KRaft controller communication |
| Kafka UI | Web Port | 8090 | Web interface access |
| Kafka | Auto Create Topics | true | Automatically create topics |
| Kafka | Replication Factor | 1 | Single node setup |

### Network Configuration

```yaml
networks:
  kafka-net:
    driver: bridge
```

**Listener Configuration**:
- **PLAINTEXT_HOST**: External clients (localhost:9092)
- **PLAINTEXT**: Internal container communication (kafka:29092)
- **CONTROLLER**: KRaft controller communication (kafka:9093)

### Volume Persistence

```yaml
volumes:
  kafka_data:
    driver: local
```

- **Purpose**: Persists Kafka logs and metadata
- **Location**: `/bitnami/kafka/data` (inside container)
- **Persistence**: Data survives container restarts and updates

## 🎯 Usage Examples

### Basic Operations

```bash
# Start infrastructure
docker-compose up -d

# Check service health
docker-compose ps

# View Kafka logs
docker-compose logs kafka

# View UI logs  
docker-compose logs kafka-ui

# Stop all services
docker-compose down

# Stop and remove volumes (deletes all data)
docker-compose down -v
```

### Topic Management via UI

1. **Access Kafka UI**: http://localhost:8090
2. **Create Topic**: 
   - Click "Topics" → "Create Topic"
   - Set name, partitions, and replication factor
3. **Produce Messages**:
   - Select topic → "Produce Message"
   - Add key/value content
4. **Browse Messages**:
   - Select topic → "Messages"
   - View message details and offsets

### Command Line Topic Operations

```bash
# Enter Kafka container
docker exec -it kafka bash

# List topics
kafka-topics.sh --list --bootstrap-server localhost:9092

# Create topic
kafka-topics.sh --create \
  --topic test-topic \
  --bootstrap-server localhost:9092 \
  --partitions 3 \
  --replication-factor 1

# Describe topic
kafka-topics.sh --describe \
  --topic test-topic \
  --bootstrap-server localhost:9092

# Produce messages
kafka-console-producer.sh \
  --topic test-topic \
  --bootstrap-server localhost:9092

# Consume messages
kafka-console-consumer.sh \
  --topic test-topic \
  --bootstrap-server localhost:9092 \
  --from-beginning
```

## 🔌 Client Connection

### Connection String

```
localhost:9092
```

### Application Configuration Examples

**Node.js (KafkaJS)**:
```javascript
const kafka = new Kafka({
  clientId: 'my-app',
  brokers: ['localhost:9092'],
  logLevel: logLevel.INFO
});
```

**Python (kafka-python)**:
```python
from kafka import KafkaProducer, KafkaConsumer

producer = KafkaProducer(
    bootstrap_servers=['localhost:9092'],
    value_serializer=lambda x: json.dumps(x).encode('utf-8')
)

consumer = KafkaConsumer(
    'my-topic',
    bootstrap_servers=['localhost:9092'],
    value_deserializer=lambda m: json.loads(m.decode('utf-8'))
)
```

**Java (Spring Kafka)**:
```properties
spring.kafka.bootstrap-servers=localhost:9092
spring.kafka.consumer.group-id=my-consumer-group
spring.kafka.consumer.auto-offset-reset=earliest
```

## 🐳 Docker Compose Commands

### Service Management

```bash
# Start all services
docker-compose up -d

# Start specific service
docker-compose up -d kafka

# Restart services
docker-compose restart

# Scale services (if needed)
docker-compose up -d --scale kafka=1

# View service logs
docker-compose logs -f kafka
docker-compose logs -f kafka-ui

# Stop services
docker-compose stop

# Remove services and networks
docker-compose down

# Remove everything including volumes
docker-compose down -v
```

### Maintenance Commands

```bash
# Check disk usage
docker system df

# Clean up unused resources
docker system prune

# Update images
docker-compose pull
docker-compose up -d

# Backup kafka data (if needed)
docker run --rm -v docker_kafka_data:/source -v $(pwd):/backup alpine tar czf /backup/kafka-backup.tar.gz -C /source .

# Restore kafka data
docker run --rm -v docker_kafka_data:/target -v $(pwd):/backup alpine tar xzf /backup/kafka-backup.tar.gz -C /target
```

## 🛡️ Troubleshooting

### Common Issues

**1. Port Already in Use**
```bash
# Check what's using port 9092
lsof -i :9092

# Kill process if needed
kill -9 <PID>
```

**2. Container Won't Start**
```bash
# Check detailed logs
docker-compose logs kafka

# Remove and recreate
docker-compose down -v
docker-compose up -d
```

**3. Can't Connect from Application**
```bash
# Test connection
telnet localhost 9092

# Check container network
docker network ls
docker network inspect docker_kafka-net
```

**4. Permission Issues (Linux)**
```bash
# Fix volume permissions
sudo chown -R 1001:1001 $(docker volume inspect docker_kafka_data --format '{{ .Mountpoint }}')
```

### Health Checks

```bash
# Check if Kafka is ready
docker exec kafka kafka-broker-api-versions.sh --bootstrap-server localhost:9092

# Check UI connectivity
curl -f http://localhost:8090 || echo "UI not accessible"

# Test producer/consumer
docker exec kafka kafka-console-producer.sh --topic test --bootstrap-server localhost:9092 --timeout-ms 5000
```

## 📊 Monitoring and Performance

### Resource Usage

```bash
# Monitor container resources
docker stats kafka kafka-ui

# Check container health
docker-compose ps
```

### Performance Tuning

For production-like testing, consider these optimizations:

```yaml
# Add to kafka service environment
KAFKA_CFG_NUM_NETWORK_THREADS: 8
KAFKA_CFG_NUM_IO_THREADS: 8
KAFKA_CFG_SOCKET_SEND_BUFFER_BYTES: 102400
KAFKA_CFG_SOCKET_RECEIVE_BUFFER_BYTES: 102400
KAFKA_CFG_SOCKET_REQUEST_MAX_BYTES: 104857600
```

### Log Configuration

```yaml
# Add to kafka service environment
KAFKA_CFG_LOG_RETENTION_HOURS: 168  # 7 days
KAFKA_CFG_LOG_SEGMENT_BYTES: 1073741824  # 1GB
KAFKA_CFG_LOG_RETENTION_CHECK_INTERVAL_MS: 300000  # 5 minutes
```

## 🔧 Configuration Customization

### Custom Environment Variables

Create a `.env` file in the docker directory:

```env
# Custom Kafka configuration
KAFKA_PORT=9092
KAFKA_UI_PORT=8090
KAFKA_LOG_RETENTION_HOURS=168
KAFKA_AUTO_CREATE_TOPICS=true

# Resource limits
KAFKA_HEAP_SIZE=1G
```

### Multiple Kafka Instances

For multi-broker setup, modify `docker-compose.yml`:

```yaml
services:
  kafka-1:
    # ... kafka configuration
    environment:
      KAFKA_CFG_NODE_ID: 1
      # ... other settings
  
  kafka-2:
    # ... kafka configuration  
    environment:
      KAFKA_CFG_NODE_ID: 2
      # ... other settings
```

## 🔗 Integration with Applications

### With kafka-nextjs Producer

```bash
# Start Kafka infrastructure
cd docker && docker-compose up -d

# Start Next.js producer
cd ../kafka-nextjs && npm run dev

# Access producer UI: http://localhost:3000
# Access Kafka UI: http://localhost:8090
```

### With kafka-consumer Services

```bash
# Start Kafka infrastructure
cd docker && docker-compose up -d

# Start consumer services
cd ../kafka-consumer
npm run dev:orders     # Terminal 1
npm run dev:payments   # Terminal 2
npm run dev:notifications-a  # Terminal 3
```

## 📋 Default Topics

The setup automatically creates these topics when first messages are sent:

| Topic | Partitions | Replication | Purpose |
|-------|------------|-------------|---------|
| `orders` | 3 | 1 | Order processing messages |
| `payments` | 3 | 1 | Payment transaction messages |
| `notifications` | 3 | 1 | User notification messages |

## 🚀 Production Considerations

**Security**:
- Enable SASL authentication
- Configure SSL/TLS encryption
- Set up proper network isolation

**Scalability**:
- Use multiple broker instances
- Configure appropriate replication factors
- Optimize partition counts based on load

**Monitoring**:
- Set up JMX metrics collection
- Configure log aggregation
- Implement health checks

**Backup**:
- Regular data backups
- Configuration management
- Disaster recovery procedures

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/docker-improvement`)
3. Commit your changes (`git commit -m 'Improve Docker setup'`)
4. Push to the branch (`git push origin feature/docker-improvement`)
5. Open a Pull Request

## 📄 License

This project is part of a Kafka learning repository and is intended for educational purposes.

## 🔗 Related Documentation

- [Apache Kafka Documentation](https://kafka.apache.org/documentation/)
- [Bitnami Kafka Docker Image](https://hub.docker.com/r/bitnami/kafka)
- [Kafka UI Documentation](https://github.com/provectus/kafka-ui)
- [KRaft Mode Guide](https://kafka.apache.org/documentation/#kraft)
