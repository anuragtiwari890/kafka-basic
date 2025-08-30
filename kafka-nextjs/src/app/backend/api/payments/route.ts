import { NextRequest, NextResponse } from 'next/server';
import { PaymentSchema } from '@/backend/schema/payments';
import { getTxProducer } from '@/backend/kafka/tx-producer';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = PaymentSchema.safeParse(body?.value);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const producer = getTxProducer();
  await producer.connect();
  const tx = await producer.transaction();
  try {
    const topic = process.env.KAFKA_TOPIC_PAYMENTS ?? 'payments';
    const key = body?.key as string | undefined;
    const value = JSON.stringify(parsed.data);

    await tx.send({ topic, messages: [{ key, value }] });
    await tx.commit();
    return NextResponse.json({ status: 'committed' });
  } catch (e: any) {
    await tx.abort();
    return NextResponse.json({ status: 'aborted', error: e?.message || 'tx error' }, { status: 500 });
  }
}
