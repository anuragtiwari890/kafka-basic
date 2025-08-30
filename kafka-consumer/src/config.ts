export const brokers = (process.env.KAFKA_BROKERS || 'localhost:9092').split(',');
export const clientId = process.env.KAFKA_CLIENT_ID || 'kafka-consumer-ts';
export const fromBeginning = (process.env.KAFKA_FROM_BEGINNING || 'false').toLowerCase() === 'true';
