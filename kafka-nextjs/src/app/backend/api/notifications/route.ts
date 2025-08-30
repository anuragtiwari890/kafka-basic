import { NextRequest, NextResponse } from 'next/server';
import { NotificationSchema } from '@/backend/schema/notifications';
import { getProducer, produce } from '@/backend/kafka/producer';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = NotificationSchema.safeParse(body?.value);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  await getProducer();
  const topic = process.env.KAFKA_TOPIC_NOTIFICATIONS || 'notifications';
  const key = body?.key as string | undefined;
  const value = JSON.stringify(parsed.data);
  const resp = await produce({ topic, key, value });
  return NextResponse.json({ status: 'ok', resp });
}
