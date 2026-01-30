"use client";
import React, { useState } from 'react';

const PUBLICO_GENERAL = {
  rfc: 'XAXX010101000',
  razonSocial: 'PUBLICO EN GENERAL',
  regimenFiscal: '616 - Sin obligaciones fiscales',
  cp: '50000', // Ajusta este CP al de tu localidad
  usoCFDI: 'S01 - Sin efectos fiscales'
};

export default function ClientManager() {
  const [isPublicoGeneral, setIsPublicoGeneral] = useState(false);

  const handleTogglePublico = (e: React.ChangeEvent<HTMLInputElement>) => {
    setIsPublicoGeneral(e.target.checked);
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-md max-w-4xl mx-auto mt-10">
      <h2 className="text-2xl font-bold mb-6 text-slate-800 border-b pb-2">Registro de Cliente</h2>
      
      <div className="mb-6 flex items-center gap-2 bg-blue-50 p-3 rounded border border-blue-200">
        <input 
          type="checkbox" 
          id="publico" 
          className="w-5 h-5 cursor-pointer"
          onChange={handleTogglePublico}
        />
        <label htmlFor="publico" className="font-semibold text-blue-900 cursor-pointer">
          ¿Es Público en General? (Llenado automático)
        </label>
      </div>

      <form className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Campos obligatorios según requerimiento */}
        <div>
          <label className="block text-sm font-medium text-gray-700">RFC {!isPublicoGeneral && '(Opcional)'}</label>
          <input 
            type="text" 
            disabled={isPublicoGeneral}
            value={isPublicoGeneral ? PUBLICO_GENERAL.rfc : undefined}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Razón Social / Nombre (Obligatorio)</label>
          <input 
            type="text" 
            required
            disabled={isPublicoGeneral}
            value={isPublicoGeneral ? PUBLICO_GENERAL.razonSocial : undefined}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border"
          />
        </div>

        {/* Estos campos se bloquean si es Público en General */}
        {!isPublicoGeneral && (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700">Contacto (Persona)</label>
              <input type="text" required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">WhatsApp / Celular</label>
              <input type="text" required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Email</label>
              <input type="email" required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border" />
            </div>
          </>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700">Código Postal</label>
          <input 
            type="text" 
            required
            disabled={isPublicoGeneral}
            value={isPublicoGeneral ? PUBLICO_GENERAL.cp : undefined}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border"
          />
        </div>

        <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4 border-t pt-4 mt-2">
          <div>
            <label className="block text-sm font-medium text-gray-700">Régimen Fiscal</label>
            <input 
              type="text" 
              disabled={isPublicoGeneral}
              value={isPublicoGeneral ? PUBLICO_GENERAL.regimenFiscal : undefined}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Uso de CFDI</label>
            <input 
              type="text" 
              disabled={isPublicoGeneral}
              value={isPublicoGeneral ? PUBLICO_GENERAL.usoCFDI : undefined}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border"
            />
          </div>
        </div>

        <button 
          type="submit" 
          className="md:col-span-2 bg-blue-600 text-white font-bold py-3 rounded-md hover:bg-blue-700 transition-colors mt-4"
        >
          Guardar Cliente
        </button>
      </form>
    </div>
  );
}