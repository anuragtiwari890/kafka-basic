import { z } from 'zod';

export const OrderSchema = z.object({
  orderId: z.string().min(1),
  userId: z.string().min(1),
  amount: z.number().finite(),
  status: z.enum(['NEW', 'PAID', 'CANCELLED']),
  createdAt: z.string().min(1) // ISO 8601 recommended
});
export type Order = z.infer<typeof OrderSchema>;
