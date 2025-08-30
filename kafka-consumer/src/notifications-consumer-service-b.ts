
import 'dotenv/config';
import { Kafka, logLevel } from 'kafkajs';

const brokers = (process.env.KAFKA_BROKERS || 'localhost:9094').split(',');
const clientId = process.env.KAFKA_CLIENT_ID || 'kafka-consumer-ts';
const topic = process.env.KAFKA_TOPIC_NOTIFICATIONS || 'notifications';
const groupId = process.env.KAFKA_GROUP_NOTIFICATIONS_B || 'notifications-b-consumer-group';
const fromBeginning = (process.env.KAFKA_FROM_BEGINNING || 'false').toLowerCase() === 'true';

const kafka = new Kafka({ clientId, brokers, logLevel: logLevel.INFO });
const consumer = kafka.consumer({ groupId });

async function main() {
  await consumer.connect();
  await consumer.subscribe({ topic, fromBeginning });
  await consumer.run({
    eachMessage: async ({ partition, message }) => {
      const key = message.key?.toString();
      const valueStr = message.value?.toString() || '';
      console.log(`[NOTIF-A] p=${partition} off=${message.offset} key=${key} value=${valueStr}`);
    }
  });
}
main().catch(console.error);
