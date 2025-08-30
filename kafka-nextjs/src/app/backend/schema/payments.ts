import { z } from 'zod';

export const PaymentSchema = z.object({
  paymentId: z.string().min(1),
  orderId: z.string().min(1),
  amount: z.number().finite(),
  method: z.enum(['CARD', 'UPI', 'NETBANKING', 'COD']),
  status: z.enum(['PENDING', 'SUCCESS', 'FAILED']),
  createdAt: z.string().min(1)
});
export type Payment = z.infer<typeof PaymentSchema>;
