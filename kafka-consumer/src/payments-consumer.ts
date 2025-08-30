import 'dotenv/config';
import { Kafka, logLevel } from 'kafkajs';
import { brokers, clientId, fromBeginning } from './config.js';

const topic = process.env.KAFKA_TOPIC_PAYMENTS || 'payments';
const groupId = process.env.KAFKA_GROUP_PAYMENTS || 'payments-consumer-group';

const kafka = new Kafka({ clientId, brokers, logLevel: logLevel.INFO, retry: { retries: 8 } });
const consumer = kafka.consumer({ groupId });

async function main() {
  console.log(`[BOOT][payments] brokers=${brokers.join(',')} groupId=${groupId} topic=${topic} fromBeginning=${fromBeginning}`);
  await consumer.connect();
  await consumer.subscribe({ topic, fromBeginning });
  await consumer.run({
    autoCommit: true,
    eachMessage: async ({ topic, partition, message }) => {
      const key = message.key?.toString();
      const value = message.value?.toString();
      console.log(`[PAYMENTS] partition=${partition} offset=${message.offset} key=${key} value=${value}`);
    }
  });
  process.on('SIGINT', async () => { await consumer.disconnect(); process.exit(0); });
  process.on('SIGTERM', async () => { await consumer.disconnect(); process.exit(0); });
}

main().catch(async (e) => { console.error('[PAYMENTS FATAL]', e); try { await consumer.disconnect(); } catch {} process.exit(1); });
