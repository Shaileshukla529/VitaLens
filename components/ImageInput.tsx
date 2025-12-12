import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Camera, Upload, X, RefreshCw, Zap, Image as ImageIcon } from 'lucide-react';

interface ImageInputProps {
  onImageSelected: (base64: string) => void;
}

const ImageInput: React.FC<ImageInputProps> = ({ onImageSelected }) => {
  const [mode, setMode] = useState<'camera' | 'upload' | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const startCamera = async () => {
    try {
      setError(null);
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      setStream(mediaStream);
      setMode('camera');
    } catch (err) {
      setError("Unable to access camera. Please allow permissions or try uploading a file.");
      console.error(err);
    }
  };

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  }, [stream]);

  useEffect(() => {
    if (mode === 'camera' && videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
    return () => stopCamera();
  }, [mode, stream, stopCamera]);

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        setPreview(dataUrl);
        stopCamera();
        setMode(null);
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setError("File size too large. Max 10MB.");
        return;
      }
      if (!file.type.startsWith('image/')) {
        setError("Invalid file type. Please upload an image.");
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
        setMode(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearSelection = () => {
    setPreview(null);
    setMode(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAnalyze = () => {
    if (preview) {
      onImageSelected(preview);
    }
  };

  const [isDragging, setIsDragging] = useState(false);
  
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };
  
  const handleDragLeave = () => {
    setIsDragging(false);
  };
  
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) {
        const fakeEvent = { target: { files: [file] } } as unknown as React.ChangeEvent<HTMLInputElement>;
        handleFileUpload(fakeEvent);
    }
  };

  if (preview) {
    return (
      <div className="flex flex-col items-center w-full max-w-md mx-auto animate-fade-in">
        <div className="image-preview-container shadow-xl mb-6">
          <img src={preview} alt="Capture" className="image-preview" />
          <button 
            onClick={clearSelection}
            className="absolute top-4 right-4 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition-all backdrop-blur-sm z-10"
          >
            <X size={20} />
          </button>
        </div>
        
        <div className="flex w-full gap-4">
          <button 
            onClick={clearSelection}
            className="flex-1 py-3 px-4 rounded-xl border-2 border-gray-200 font-semibold text-gray-600 hover:bg-gray-50 transition-all flex items-center justify-center gap-2"
          >
            <RefreshCw size={18} /> Retake
          </button>
          <button 
            onClick={handleAnalyze}
            className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-primary to-[#00B894] text-white font-semibold shadow-lg hover:shadow-primary/30 transition-all flex items-center justify-center gap-2"
          >
            <Zap size={18} fill="currentColor" /> Analyze
          </button>
        </div>
      </div>
    );
  }

  if (mode === 'camera') {
    return (
      <div className="relative w-full max-w-md mx-auto bg-black rounded-2xl overflow-hidden shadow-2xl aspect-[3/4]">
        <video 
          ref={videoRef} 
          autoPlay 
          playsInline 
          className="w-full h-full object-cover"
        />
        <canvas ref={canvasRef} className="hidden" />
        
        <div className="absolute bottom-0 left-0 right-0 p-6 flex justify-center items-center gap-8 bg-gradient-to-t from-black/80 to-transparent">
          <button 
            onClick={() => { stopCamera(); setMode(null); }}
            className="text-white opacity-80 hover:opacity-100"
          >
            <X size={24} />
          </button>
          
          <button 
            onClick={capturePhoto}
            className="w-16 h-16 rounded-full border-4 border-white flex items-center justify-center relative group"
          >
            <div className="w-12 h-12 bg-white rounded-full group-active:scale-90 transition-transform" />
            <div className="absolute inset-0 rounded-full border-2 border-primary opacity-0 group-hover:opacity-100 animate-ping" />
          </button>
          
          <div className="w-6" />
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      <div className="text-center mb-4">
        <h2 className="font-heading text-xl font-bold text-gray-800">Scan Your Food</h2>
        <p className="text-gray-500 text-sm">Capture a photo or upload an image of the nutrition label or ingredients.</p>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm text-center border border-red-100">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button 
          onClick={startCamera}
          className="flex flex-col items-center justify-center p-8 bg-white border-2 border-gray-100 rounded-2xl hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5 transition-all group"
        >
          <div className="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <Camera size={32} />
          </div>
          <span className="font-semibold text-gray-800">Take Photo</span>
          <span className="text-xs text-gray-400 mt-1">Use your camera</span>
        </button>

        <div 
          onClick={() => fileInputRef.current?.click()}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center p-8 bg-white border-2 border-dashed rounded-2xl cursor-pointer transition-all group ${
            isDragging ? 'border-secondary bg-secondary/5' : 'border-gray-200 hover:border-secondary/50 hover:shadow-lg hover:shadow-secondary/5'
          }`}
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
            accept="image/*"
            className="hidden" 
          />
          <div className="w-16 h-16 rounded-full bg-secondary/10 text-secondary flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <Upload size={32} />
          </div>
          <span className="font-semibold text-gray-800">Upload Image</span>
          <span className="text-xs text-gray-400 mt-1">Or drag and drop here</span>
        </div>
      </div>
      
      <div className="flex items-center justify-center gap-2 text-xs text-gray-400 mt-4">
        <ImageIcon size={14} />
        <span>Supports JPG, PNG, WEBP up to 10MB</span>
      </div>

      <div className="mt-12 pt-8 border-t border-gray-100">
        <h3 className="text-center font-heading font-semibold text-gray-700 mb-6">How VitaLens Works</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center p-4 bg-white rounded-xl shadow-sm border border-gray-50">
            <div className="text-4xl mb-3">📸</div>
            <h4 className="font-bold text-gray-800 mb-1">1. Capture</h4>
            <p className="text-sm text-gray-500">Take a photo of any food label or ingredient list.</p>
          </div>
          <div className="text-center p-4 bg-white rounded-xl shadow-sm border border-gray-50">
            <div className="text-4xl mb-3">🔍</div>
            <h4 className="font-bold text-gray-800 mb-1">2. Analyze</h4>
            <p className="text-sm text-gray-500">Our AI scans for nutrition facts and hidden additives.</p>
          </div>
          <div className="text-center p-4 bg-white rounded-xl shadow-sm border border-gray-50">
            <div className="text-4xl mb-3">✅</div>
            <h4 className="font-bold text-gray-800 mb-1">3. Know</h4>
            <p className="text-sm text-gray-500">Get a clear Safe/Caution/Avoid verdict for your health.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageInput;