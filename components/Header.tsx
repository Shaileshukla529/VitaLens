import React from 'react';
import { User } from 'lucide-react';

interface HeaderProps {
  onProfileClick: () => void;
  showProfileButton: boolean;
}

const VitaLensLogo = () => (
  <svg width="42" height="42" viewBox="0 0 42 42" fill="none" xmlns="http://www.w3.org/2000/svg" className="drop-shadow-sm transition-transform duration-700 ease-in-out hover:rotate-[360deg]">
    <defs>
      <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#10B981" />
        <stop offset="100%" stopColor="#06B6D4" />
      </linearGradient>
      <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="2" result="blur"/>
        <feComposite in="SourceGraphic" in2="blur" operator="over"/>
      </filter>
    </defs>
    <path 
      d="M21 3C11 3 6 8 6 15C6 26 11 34 21 40C31 34 36 26 36 15C36 8 31 3 21 3Z" 
      fill="url(#logoGradient)" 
      fillOpacity="0.1"
      stroke="url(#logoGradient)"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path 
      d="M21 12C16.5 12 13 15.5 13 20C13 24.5 16.5 28 21 28C25.5 28 29 24.5 29 20C29 15.5 25.5 12 21 12Z" 
      stroke="url(#logoGradient)" 
      strokeWidth="2"
      strokeLinecap="round"
    />
    <circle cx="21" cy="20" r="3" fill="url(#logoGradient)" />
    <path d="M7 20H13" stroke="url(#logoGradient)" strokeWidth="1.5" strokeOpacity="0.5" strokeLinecap="round"/>
    <path d="M29 20H35" stroke="url(#logoGradient)" strokeWidth="1.5" strokeOpacity="0.5" strokeLinecap="round"/>
  </svg>
);

const Header: React.FC<HeaderProps> = ({ onProfileClick, showProfileButton }) => {
  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100 shadow-sm transition-all duration-300">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        
        {/* Brand Section */}
        <div className="flex items-center gap-3 group cursor-default select-none">
          <div className="relative">
            <VitaLensLogo />
            <div className="absolute inset-0 bg-emerald-400 rounded-full blur-xl opacity-0 group-hover:opacity-20 transition-opacity duration-500"></div>
          </div>
          
          <div className="flex flex-col justify-center">
            <h1 className="font-heading font-bold text-2xl leading-none tracking-tight">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-teal-500">
                VitaLens
              </span>
            </h1>
            <p className="text-[10px] uppercase tracking-widest text-gray-500 font-semibold opacity-80 group-hover:text-emerald-600 transition-colors duration-300 mt-1">
              AI Health Guardian
            </p>
          </div>
        </div>
        
        {/* Actions Section */}
        {showProfileButton && (
          <button 
            onClick={onProfileClick}
            className="group p-2.5 rounded-full hover:bg-emerald-50 transition-all duration-300 active:scale-95 border border-transparent hover:border-emerald-100"
            aria-label="Profile Settings"
            title="Profile Settings"
          >
            <User 
              size={24} 
              strokeWidth={2} 
              className="text-gray-500 group-hover:text-emerald-600 transition-colors" 
            />
          </button>
        )}
      </div>
    </header>
  );
};

export default Header;