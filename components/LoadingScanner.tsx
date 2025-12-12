import React from 'react';

interface LoadingScannerProps {
  imageSrc?: string;
}

const LoadingScanner: React.FC<LoadingScannerProps> = ({ imageSrc }) => {
  return (
    <div className="analyzing-overlay">
      <div className="text-center p-8">
        <div className="analyzing-image-frame bg-white flex items-center justify-center">
          {imageSrc && (
            <img 
              src={imageSrc} 
              alt="Analyzing..." 
              className="w-full h-full object-contain"
            />
          )}
          <div className="scan-line-effect"></div>
        </div>
        
        <div className="flex flex-col items-center">
          <div className="analyzing-spinner"></div>
          <p className="text-lg font-bold text-gray-800 mb-1">Analyzing ingredients...</p>
          <p className="text-sm text-gray-500">This may take a few seconds</p>
        </div>
      </div>
    </div>
  );
};

export default LoadingScanner;