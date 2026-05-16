import React, { useEffect } from 'react';
import { CheckCircle, AlertCircle, X } from 'lucide-react';

const Toast = ({ message, type = 'success', onClose, duration = 3000 }) => {
  useEffect(() => {
    if (duration) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [duration, onClose]);

  const bgColor = type === 'success' ? 'bg-green-50' : 'bg-red-50';
  const textColor = type === 'success' ? 'text-green-800' : 'text-red-800';
  const Icon = type === 'success' ? CheckCircle : AlertCircle;

  return (
    <div className={`fixed top-4 right-4 z-50 flex items-center p-4 rounded-xl shadow-lg border border-opacity-50 ${bgColor} ${type === 'success' ? 'border-green-200' : 'border-red-200'} transition-all transform translate-y-0 opacity-100`}>
      <Icon className={`w-5 h-5 mr-3 ${type === 'success' ? 'text-green-500' : 'text-red-500'}`} />
      <div className={`text-sm font-medium ${textColor} mr-8`}>
        {message}
      </div>
      <button 
        onClick={onClose}
        className={`p-1 rounded-lg hover:bg-black/5 transition-colors ${textColor}`}
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

export default Toast;
