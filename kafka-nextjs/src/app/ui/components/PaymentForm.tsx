'use client';

import { useState } from 'react';
import { PaymentSchema, type Payment } from '@/backend/schema/payments';

interface PaymentFormProps {
  onSubmit: (data: Payment, key?: string) => Promise<void>;
  isLoading: boolean;
}

export default function PaymentForm({ onSubmit, isLoading }: PaymentFormProps) {
  const [formData, setFormData] = useState<Partial<Payment>>({
    paymentId: '',
    orderId: '',
    amount: 0,
    method: 'CARD',
    status: 'PENDING',
    createdAt: new Date().toISOString()
  });
  const [key, setKey] = useState('');
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const handleInputChange = (field: keyof Payment, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear validation error for this field
    if (validationErrors[field]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationErrors({});

    // Validate form data
    const result = PaymentSchema.safeParse(formData);
    if (!result.success) {
      const errors: Record<string, string> = {};
      result.error.errors.forEach((error) => {
        const path = error.path.join('.');
        errors[path] = error.message;
      });
      setValidationErrors(errors);
      return;
    }

    try {
      await onSubmit(result.data, key || undefined);
      // Reset form on success
      setFormData({
        paymentId: '',
        orderId: '',
        amount: 0,
        method: 'CARD',
        status: 'PENDING',
        createdAt: new Date().toISOString()
      });
      setKey('');
    } catch (error) {
      // Error handling is done in parent component
    }
  };

  const generatePaymentId = () => {
    const id = `payment-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    handleInputChange('paymentId', id);
  };

  const paymentMethods = [
    { value: 'CARD', label: '💳 Card', icon: '💳' },
    { value: 'UPI', label: '📱 UPI', icon: '📱' },
    { value: 'NETBANKING', label: '🏦 Net Banking', icon: '🏦' },
    { value: 'COD', label: '💵 Cash on Delivery', icon: '💵' }
  ];

  const paymentStatuses = [
    { value: 'PENDING', label: '⏳ Pending', icon: '⏳' },
    { value: 'SUCCESS', label: '✅ Success', icon: '✅' },
    { value: 'FAILED', label: '❌ Failed', icon: '❌' }
  ];

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-8">
      <div className="flex items-center mb-6">
        <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center mr-3">
          <span className="text-green-600 text-xl">💳</span>
        </div>
        <h2 className="text-2xl font-bold text-black">Process Payment</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Message Key */}
        <div>
          <label className="block text-sm font-semibold text-black mb-2">
            Message Key
            <span className="text-gray-500 font-normal ml-2">(optional - for partitioning)</span>
          </label>
          <input 
            type="text"
            value={key} 
            onChange={(e) => setKey(e.target.value)} 
            placeholder="e.g., customer-42, user-123"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-green-500"
          />
        </div>

        {/* Payment ID */}
        <div>
          <label className="block text-sm font-semibold text-black mb-2">
            Payment ID *
          </label>
          <div className="flex gap-2">
            <input 
              type="text"
              value={formData.paymentId || ''} 
              onChange={(e) => handleInputChange('paymentId', e.target.value)} 
              placeholder="payment-12345"
              className={`flex-1 px-3 py-2 border rounded-md focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
                validationErrors.paymentId ? 'border-red-500' : 'border-gray-300'
              }`}
              required
            />
            <button 
              type="button"
              onClick={generatePaymentId}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors"
            >
              Generate
            </button>
          </div>
          {validationErrors.paymentId && (
            <p className="text-red-500 text-xs mt-1">{validationErrors.paymentId}</p>
          )}
        </div>

        {/* Order ID */}
        <div>
          <label className="block text-sm font-semibold text-black mb-2">
            Order ID *
          </label>
          <input 
            type="text"
            value={formData.orderId || ''} 
            onChange={(e) => handleInputChange('orderId', e.target.value)} 
            placeholder="order-12345"
            className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
              validationErrors.orderId ? 'border-red-500' : 'border-gray-300'
            }`}
            required
          />
          {validationErrors.orderId && (
            <p className="text-red-500 text-xs mt-1">{validationErrors.orderId}</p>
          )}
        </div>

        {/* Amount */}
        <div>
          <label className="block text-sm font-semibold text-black mb-2">
            Amount *
          </label>
          <input 
            type="number"
            step="0.01"
            min="0"
            value={formData.amount || ''} 
            onChange={(e) => handleInputChange('amount', parseFloat(e.target.value) || 0)} 
            placeholder="99.99"
            className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
              validationErrors.amount ? 'border-red-500' : 'border-gray-300'
            }`}
            required
          />
          {validationErrors.amount && (
            <p className="text-red-500 text-xs mt-1">{validationErrors.amount}</p>
          )}
        </div>

        {/* Payment Method */}
        <div>
          <label className="block text-sm font-semibold text-black mb-2">
            Payment Method *
          </label>
          <select 
            value={formData.method || 'CARD'} 
            onChange={(e) => handleInputChange('method', e.target.value)}
            className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
              validationErrors.method ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            {paymentMethods.map((method) => (
              <option key={method.value} value={method.value}>
                {method.label}
              </option>
            ))}
          </select>
          {validationErrors.method && (
            <p className="text-red-500 text-xs mt-1">{validationErrors.method}</p>
          )}
        </div>

        {/* Payment Status */}
        <div>
          <label className="block text-sm font-semibold text-black mb-2">
            Payment Status *
          </label>
          <select 
            value={formData.status || 'PENDING'} 
            onChange={(e) => handleInputChange('status', e.target.value)}
            className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
              validationErrors.status ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            {paymentStatuses.map((status) => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </select>
          {validationErrors.status && (
            <p className="text-red-500 text-xs mt-1">{validationErrors.status}</p>
          )}
        </div>

        {/* Created At */}
        <div>
          <label className="block text-sm font-semibold text-black mb-2">
            Created At *
          </label>
          <input 
            type="datetime-local"
            value={formData.createdAt ? new Date(formData.createdAt).toISOString().slice(0, 16) : ''} 
            onChange={(e) => handleInputChange('createdAt', new Date(e.target.value).toISOString())} 
            className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
              validationErrors.createdAt ? 'border-red-500' : 'border-gray-300'
            }`}
            required
          />
          {validationErrors.createdAt && (
            <p className="text-red-500 text-xs mt-1">{validationErrors.createdAt}</p>
          )}
        </div>

        {/* Submit Button */}
        <div className="flex justify-center pt-4">
          <button 
            type="submit" 
            disabled={isLoading}
            className="px-8 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-200 min-w-[160px]"
          >
            {isLoading ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Processing...
              </div>
            ) : (
              '💳 Process Payment'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
