import { z } from 'zod';

export const NotificationSchema = z.object({
  notificationId: z.string().min(1),
  userId: z.string().min(1),
  type: z.enum(['ORDER_CREATED', 'PAYMENT_SUCCESS', 'PAYMENT_FAILED']),
  message: z.string().min(1),
  createdAt: z.string().min(1) // ISO timestamp recommended
});
export type Notification = z.infer<typeof NotificationSchema>;
