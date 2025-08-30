import { Kafka, logLevel } from 'kafkajs';

const brokers = (process.env.KAFKA_BROKERS || 'localhost:9092').split(',');
const clientId = process.env.KAFKA_CLIENT_ID || 'nextjs-kafka-app';

export const kafka = new Kafka({
  clientId,
  brokers,
  logLevel: logLevel.INFO,
  retry: { retries: 8 }
});

export const kafkaAdmin = kafka.admin();
export const kafkaProducer = kafka.producer();
