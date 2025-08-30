'use client';

interface FormSelectorProps {
  activeForm: 'order' | 'payment' | 'notification';
  onFormChange: (form: 'order' | 'payment' | 'notification') => void;
}

export default function FormSelector({ activeForm, onFormChange }: FormSelectorProps) {
  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-6 mb-8">
      <h2 className="text-xl font-bold text-black mb-4 text-center">Select Form Type</h2>
      
      <div className="flex gap-4 justify-center flex-wrap">
        <button
          onClick={() => onFormChange('order')}
          className={`px-6 py-3 rounded-lg font-semibold transition-all duration-200 flex items-center gap-2 ${
            activeForm === 'order'
              ? 'bg-blue-600 text-white shadow-md'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          <span className="text-xl">📦</span>
          <span>Order Form</span>
        </button>
        
        <button
          onClick={() => onFormChange('payment')}
          className={`px-6 py-3 rounded-lg font-semibold transition-all duration-200 flex items-center gap-2 ${
            activeForm === 'payment'
              ? 'bg-green-600 text-white shadow-md'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          <span className="text-xl">💳</span>
          <span>Payment Form</span>
        </button>
        
        <button
          onClick={() => onFormChange('notification')}
          className={`px-6 py-3 rounded-lg font-semibold transition-all duration-200 flex items-center gap-2 ${
            activeForm === 'notification'
              ? 'bg-purple-600 text-white shadow-md'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          <span className="text-xl">🔔</span>
          <span>Notification Form</span>
        </button>
      </div>
      
      <div className="mt-4 text-center">
        <p className="text-sm text-gray-600">
          {activeForm === 'order' 
            ? 'Create new orders and send them to the orders topic'
            : activeForm === 'payment'
            ? 'Process payments and send them to the payments topic'
            : 'Send notifications and alerts to the notifications topic'
          }
        </p>
      </div>
    </div>
  );
}
