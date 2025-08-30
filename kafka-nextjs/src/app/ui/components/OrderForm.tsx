'use client';

import { useState } from 'react';
import { OrderSchema, type Order } from '@/backend/schema/orders';

interface OrderFormProps {
  onSubmit: (data: Order, key?: string) => Promise<void>;
  isLoading: boolean;
}

export default function OrderForm({ onSubmit, isLoading }: OrderFormProps) {
  const [formData, setFormData] = useState<Partial<Order>>({
    orderId: '',
    userId: '',
    amount: 0,
    status: 'NEW',
    createdAt: new Date().toISOString()
  });
  const [key, setKey] = useState('');
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const handleInputChange = (field: keyof Order, value: string | number) => {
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
    const result = OrderSchema.safeParse(formData);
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
        orderId: '',
        userId: '',
        amount: 0,
        status: 'NEW',
        createdAt: new Date().toISOString()
      });
      setKey('');
    } catch (error) {
      // Error handling is done in parent component
    }
  };

  const generateOrderId = () => {
    const id = `order-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    handleInputChange('orderId', id);
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-8">
      <div className="flex items-center mb-6">
        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mr-3">
          <span className="text-blue-600 text-xl">📦</span>
        </div>
        <h2 className="text-2xl font-bold text-black">Create New Order</h2>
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
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* Order ID */}
        <div>
          <label className="block text-sm font-semibold text-black mb-2">
            Order ID *
          </label>
          <div className="flex gap-2">
            <input 
              type="text"
              value={formData.orderId || ''} 
              onChange={(e) => handleInputChange('orderId', e.target.value)} 
              placeholder="order-12345"
              className={`flex-1 px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                validationErrors.orderId ? 'border-red-500' : 'border-gray-300'
              }`}
              required
            />
            <button 
              type="button"
              onClick={generateOrderId}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors"
            >
              Generate
            </button>
          </div>
          {validationErrors.orderId && (
            <p className="text-red-500 text-xs mt-1">{validationErrors.orderId}</p>
          )}
        </div>

        {/* User ID */}
        <div>
          <label className="block text-sm font-semibold text-black mb-2">
            User ID *
          </label>
          <input 
            type="text"
            value={formData.userId || ''} 
            onChange={(e) => handleInputChange('userId', e.target.value)} 
            placeholder="user-123"
            className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
              validationErrors.userId ? 'border-red-500' : 'border-gray-300'
            }`}
            required
          />
          {validationErrors.userId && (
            <p className="text-red-500 text-xs mt-1">{validationErrors.userId}</p>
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
            className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
              validationErrors.amount ? 'border-red-500' : 'border-gray-300'
            }`}
            required
          />
          {validationErrors.amount && (
            <p className="text-red-500 text-xs mt-1">{validationErrors.amount}</p>
          )}
        </div>

        {/* Status */}
        <div>
          <label className="block text-sm font-semibold text-black mb-2">
            Status *
          </label>
          <select 
            value={formData.status || 'NEW'} 
            onChange={(e) => handleInputChange('status', e.target.value)}
            className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
              validationErrors.status ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            <option value="NEW">🆕 New</option>
            <option value="PAID">✅ Paid</option>
            <option value="CANCELLED">❌ Cancelled</option>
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
            className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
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
            className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-200 min-w-[160px]"
          >
            {isLoading ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Creating Order...
              </div>
            ) : (
              '📦 Create Order'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
