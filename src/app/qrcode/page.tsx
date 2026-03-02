'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { QRCodeSVG } from 'qrcode.react';
import { Suspense } from 'react';
import { useState, useEffect } from 'react';

function QRCodeDisplay() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const payload = searchParams.get('payload');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (copied) {
      const timer = setTimeout(() => {
        setCopied(false);
      }, 2500);

      return () => clearTimeout(timer);
    }
  }, [copied]);


  if (!payload) {
    return (
      <div className="text-center">
        <p className="text-red-500 mb-4">Código Pix não encontrado.</p>
        <button onClick={() => router.push('/')} className="text-blue-600 underline">Voltar</button>
      </div>
    );
  }

  return (
    <>
      {copied && (
        <div className="fixed top-6 right-6 bg-green-400 text-white px-5 py-3 rounded-lg shadow-lg">
          Copiado com sucesso!
        </div>
      )}    
      <div className="flex flex-col items-center gap-6">
        <h1 className="text-xl font-bold text-gray-800">Escaneie para Pagar</h1>
        
        <div className="p-4 bg-white border-4 border-gray-100 rounded-xl shadow-inner">
          <QRCodeSVG value={payload} size={256} />
        </div>

        <div className="w-full space-y-2">
          <p className="text-xs font-semibold text-gray-500 uppercase">Pix Copia e Cola</p>
          <textarea 
            readOnly 
            value={payload}
            className=" text-gray-800 w-full p-3 text-[10px] font-mono bg-gray-50 border rounded-lg h-24 resize-none focus:outline-none"
          />
          <button 
            onClick={() => {
              navigator.clipboard.writeText(payload);
              setCopied(true);
            }}
            className="w-full bg-gray-800 text-white py-3 rounded-lg font-medium hover:bg-black transition-all"
          >
            Copiar Código
          </button>
        </div>
      </div>
    </>
  );
}

export default function QRCodePage() {
  return (
    <main className="min-h-screen bg-[#D1D5DB] flex items-center justify-center p-4">
      <div className="w-full max-w-[400px] bg-white rounded-lg shadow-xl p-8">
        <Suspense fallback={<p>Carregando...</p>}>
          <QRCodeDisplay />
        </Suspense>
      </div>
    </main>
  );
}