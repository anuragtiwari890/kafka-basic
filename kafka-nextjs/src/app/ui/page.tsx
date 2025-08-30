'use client';

import { useState } from 'react';
import FormSelector from './components/FormSelector';
import OrderForm from './components/OrderForm';
import PaymentForm from './components/PaymentForm';
import NotificationForm from './components/NotificationForm';
import type { Order } from '@/backend/schema/orders';
import type { Payment } from '@/backend/schema/payments';
import type { Notification } from '@/backend/schema/notifications';

export default function KafkaProducerPage() {
  const [activeForm, setActiveForm] = useState<'order' | 'payment' | 'notification'>('order');
  const [status, setStatus] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleOrderSubmit = async (orderData: Order, key?: string) => {
    setError(null);
    setStatus(null);
    setIsLoading(true);

    try {
      const resp = await fetch('/backend/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, value: orderData })
      });
      const data = await resp.json();
      if (!resp.ok) {
        setError(data.error || 'Failed to create order');
      } else {
        setStatus(data);
      }
    } catch (err: any) {
      setError(err?.message || 'Network error');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePaymentSubmit = async (paymentData: Payment, key?: string) => {
    setError(null);
    setStatus(null);
    setIsLoading(true);

    try {
      const resp = await fetch('/backend/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, value: paymentData })
      });
      const data = await resp.json();
      if (!resp.ok) {
        setError(data.error || 'Failed to process payment');
      } else {
        setStatus(data);
      }
    } catch (err: any) {
      setError(err?.message || 'Network error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleNotificationSubmit = async (notificationData: Notification, key?: string) => {
    setError(null);
    setStatus(null);
    setIsLoading(true);

    try {
      const resp = await fetch('/backend/api/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, value: notificationData })
      });
      const data = await resp.json();
      if (!resp.ok) {
        setError(data.error || 'Failed to send notification');
      } else {
        setStatus(data);
      }
    } catch (err: any) {
      setError(err?.message || 'Network error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-black mb-4">
            Kafka Message Producer
          </h1>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Create orders and process payments with structured forms. Data is validated and sent to appropriate Kafka topics.
          </p>
        </div>

        {/* Form Selection */}
        <FormSelector 
          activeForm={activeForm} 
          onFormChange={setActiveForm} 
        />

        {/* Active Form */}
        {activeForm === 'order' ? (
          <OrderForm 
            onSubmit={handleOrderSubmit} 
            isLoading={isLoading} 
          />
        ) : activeForm === 'payment' ? (
          <PaymentForm 
            onSubmit={handlePaymentSubmit} 
            isLoading={isLoading} 
          />
        ) : (
          <NotificationForm 
            onSubmit={handleNotificationSubmit} 
            isLoading={isLoading} 
          />
        )}

        {/* Success Response */}
        {status && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-6">
            <div className="flex items-center mb-3">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-3">
                <span className="text-green-600 font-bold">✓</span>
              </div>
              <h3 className="text-lg font-semibold text-green-800">Message Sent Successfully!</h3>
            </div>
            <pre className="bg-white border border-green-200 rounded p-4 text-sm overflow-x-auto text-black font-mono">
{JSON.stringify(status, null, 2)}
            </pre>
          </div>
        )}

        {/* Error Response */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
            <div className="flex items-center mb-3">
              <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center mr-3">
                <span className="text-red-600 font-bold">✗</span>
              </div>
              <h3 className="text-lg font-semibold text-red-800">Error Occurred</h3>
            </div>
            <div className="bg-white border border-red-200 rounded p-4 text-sm text-red-700 font-mono">
              {error}
            </div>
          </div>
        )}

        {/* Info Panel */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mt-8">
          <div className="flex items-center mb-3">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
              <span className="text-blue-600 font-bold">💡</span>
            </div>
            <h3 className="text-lg font-semibold text-blue-800">How It Works</h3>
          </div>
          <ul className="text-blue-700 space-y-2">
            <li className="flex items-start">
              <span className="text-blue-500 mr-2">•</span>
              <strong>Order Form:</strong> Creates structured order data and sends to the orders topic
            </li>
            <li className="flex items-start">
              <span className="text-blue-500 mr-2">•</span>
              <strong>Payment Form:</strong> Processes payment data with transactional guarantees
            </li>
            <li className="flex items-start">
              <span className="text-blue-500 mr-2">•</span>
              <strong>Notification Form:</strong> Sends notifications and alerts to the notifications topic
            </li>
            <li className="flex items-start">
              <span className="text-blue-500 mr-2">•</span>
              <strong>Schema Validation:</strong> All data is validated using Zod schemas before sending
            </li>
            <li className="flex items-start">
              <span className="text-blue-500 mr-2">•</span>
              <strong>Message Keys:</strong> Optional keys ensure consistent partitioning for related messages
            </li>
            <li className="flex items-start">
              <span className="text-blue-500 mr-2">•</span>
              <strong>Auto-generation:</strong> Use the "Generate" buttons to create unique IDs automatically
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
