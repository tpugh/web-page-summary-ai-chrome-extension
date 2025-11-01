
import React from 'react';

interface ErrorDisplayProps {
  message: string;
}

const ErrorDisplay: React.FC<ErrorDisplayProps> = ({ message }) => (
  <div className="flex items-center justify-center h-full p-4">
    <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg relative text-center" role="alert">
      <strong className="font-bold block mb-1">An error occurred</strong>
      <span className="block sm:inline">{message}</span>
    </div>
  </div>
);

export default ErrorDisplay;
