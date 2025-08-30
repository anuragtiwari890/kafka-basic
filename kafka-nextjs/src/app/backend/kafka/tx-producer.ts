import { kafka } from './client';

let txProducer: ReturnType<typeof kafka.producer> | null = null;

export function getTxProducer() {
  if (!txProducer) {
    txProducer = kafka.producer({
      transactionalId: 'payments-tx-producer', // can append instance id if running multiple producers
      maxInFlightRequests: 1,
      idempotent: true
    });
  }
  return txProducer!;
}
