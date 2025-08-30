'use client';

import { useState } from 'react';
import { NotificationSchema, type Notification } from '@/backend/schema/notifications';

interface NotificationFormProps {
  onSubmit: (data: Notification, key?: string) => Promise<void>;
  isLoading: boolean;
}

export default function NotificationForm({ onSubmit, isLoading }: NotificationFormProps) {
  const [formData, setFormData] = useState<Partial<Notification>>({
    notificationId: '',
    userId: '',
    type: 'ORDER_CREATED',
    message: '',
    createdAt: new Date().toISOString()
  });
  const [key, setKey] = useState('');
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const handleInputChange = (field: keyof Notification, value: string) => {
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
    const result = NotificationSchema.safeParse(formData);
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
        notificationId: '',
        userId: '',
        type: 'ORDER_CREATED',
        message: '',
        createdAt: new Date().toISOString()
      });
      setKey('');
    } catch (error) {
      // Error handling is done in parent component
    }
  };

  const generateNotificationId = () => {
    const id = `notification-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    handleInputChange('notificationId', id);
  };

  const notificationTypes = [
    { value: 'ORDER_CREATED', label: '📦 Order Created', icon: '📦' },
    { value: 'PAYMENT_SUCCESS', label: '✅ Payment Success', icon: '✅' },
    { value: 'PAYMENT_FAILED', label: '❌ Payment Failed', icon: '❌' }
  ];

  const getMessagePlaceholder = () => {
    switch (formData.type) {
      case 'ORDER_CREATED':
        return 'Your order has been successfully created and is being processed.';
      case 'PAYMENT_SUCCESS':
        return 'Your payment has been processed successfully.';
      case 'PAYMENT_FAILED':
        return 'Your payment could not be processed. Please try again.';
      default:
        return 'Enter notification message...';
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-8">
      <div className="flex items-center mb-6">
        <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center mr-3">
          <span className="text-purple-600 text-xl">🔔</span>
        </div>
        <h2 className="text-2xl font-bold text-black">Send Notification</h2>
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
            placeholder="e.g., user-42, customer-123"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
          />
        </div>

        {/* Notification ID */}
        <div>
          <label className="block text-sm font-semibold text-black mb-2">
            Notification ID *
          </label>
          <div className="flex gap-2">
            <input 
              type="text"
              value={formData.notificationId || ''} 
              onChange={(e) => handleInputChange('notificationId', e.target.value)} 
              placeholder="notification-12345"
              className={`flex-1 px-3 py-2 border rounded-md focus:ring-2 focus:ring-purple-500 focus:border-purple-500 ${
                validationErrors.notificationId ? 'border-red-500' : 'border-gray-300'
              }`}
              required
            />
            <button 
              type="button"
              onClick={generateNotificationId}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors"
            >
              Generate
            </button>
          </div>
          {validationErrors.notificationId && (
            <p className="text-red-500 text-xs mt-1">{validationErrors.notificationId}</p>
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
            className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-purple-500 focus:border-purple-500 ${
              validationErrors.userId ? 'border-red-500' : 'border-gray-300'
            }`}
            required
          />
          {validationErrors.userId && (
            <p className="text-red-500 text-xs mt-1">{validationErrors.userId}</p>
          )}
        </div>

        {/* Notification Type */}
        <div>
          <label className="block text-sm font-semibold text-black mb-2">
            Notification Type *
          </label>
          <select 
            value={formData.type || 'ORDER_CREATED'} 
            onChange={(e) => handleInputChange('type', e.target.value)}
            className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-purple-500 focus:border-purple-500 ${
              validationErrors.type ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            {notificationTypes.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
          {validationErrors.type && (
            <p className="text-red-500 text-xs mt-1">{validationErrors.type}</p>
          )}
        </div>

        {/* Message */}
        <div>
          <label className="block text-sm font-semibold text-black mb-2">
            Message *
          </label>
          <textarea 
            value={formData.message || ''} 
            onChange={(e) => handleInputChange('message', e.target.value)} 
            placeholder={getMessagePlaceholder()}
            rows={4}
            className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-purple-500 focus:border-purple-500 resize-none ${
              validationErrors.message ? 'border-red-500' : 'border-gray-300'
            }`}
            required
          />
          {validationErrors.message && (
            <p className="text-red-500 text-xs mt-1">{validationErrors.message}</p>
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
            className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-purple-500 focus:border-purple-500 ${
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
            className="px-8 py-3 bg-purple-600 text-white font-semibold rounded-lg hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-200 min-w-[160px]"
          >
            {isLoading ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Sending...
              </div>
            ) : (
              '🔔 Send Notification'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
