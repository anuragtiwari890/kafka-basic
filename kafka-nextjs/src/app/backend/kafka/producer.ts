import { kafkaProducer } from '@/backend/kafka/client';

let connected = false;

export async function getProducer() {
  if (!connected) {
    await kafkaProducer.connect();
    connected = true;
  }
  return kafkaProducer;
}

export async function produce({
  topic,
  key,
  value,
  headers
}: {
  topic: string;
  key?: string;
  value: string | Buffer;
  headers?: Record<string, string>;
}) {
  const producer = await getProducer();
  return producer.send({
    topic,
    messages: [{ key, value: typeof value === 'string' ? Buffer.from(value) : value, headers }]
  });
}
