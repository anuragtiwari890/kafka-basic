import { kafkaAdmin } from '@/backend/kafka/client';

export async function ensureTopics(topics: { topic: string; numPartitions: number; replicationFactor?: number }[]) {
  await kafkaAdmin.connect();
  try {
    await kafkaAdmin.createTopics({
      waitForLeaders: true,
      topics: topics.map(t => ({
        topic: t.topic,
        numPartitions: t.numPartitions,
        replicationFactor: t.replicationFactor ?? 1
      }))
    });
  } finally {
    await kafkaAdmin.disconnect();
  }
}
