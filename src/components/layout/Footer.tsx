import React from 'react';

const Footer = () => {
  return (
    <footer className="w-full bg-slate-100 border-t py-6 mt-auto">
      <div className="container mx-auto px-4 text-center">
        <p className="text-slate-700 font-bold">
          Copyright 2026. Tecnología Inteligente para tu Negocio
        </p>
        <p className="text-slate-600 text-sm italic mb-2">
          "Conecta, protege y optimiza: lo hacemos fácil, lo hacemos bien"
        </p>
        <div className="flex justify-center items-center gap-2">
          <span className="text-green-600 font-semibold">Contacto WhatsApp:</span>
          <a 
            href="https://wa.me/527225468979" 
            target="_blank" 
            className="text-slate-800 hover:text-green-600 underline transition-colors"
          >
            7225468979
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;