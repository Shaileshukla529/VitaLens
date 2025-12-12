import React from 'react';
import { Heart } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="py-6 mt-12 bg-white border-t border-gray-100">
      <div className="container mx-auto px-4 text-center">
        <p className="text-xs text-gray-400 mb-2">
          Disclaimer: VitaLens provides guidance only. Always consult a healthcare professional.
        </p>
       
      </div>
    </footer>
  );
};

export default Footer;