import { ensureTopics } from '@/backend/kafka/admin';

const orders = process.env.KAFKA_TOPIC_ORDERS || 'orders';
const payments = process.env.KAFKA_TOPIC_PAYMENTS || 'payments';

async function main() {
  await ensureTopics([
    { topic: orders, numPartitions: 3 },
    { topic: payments, numPartitions: 3 }
  ]);
  console.log(`Topics ensured: ${orders}, ${payments}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
