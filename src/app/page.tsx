'use client'

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Input } from "./components/Input";

export default function HomePage() {
  const [loading, setLoading] = useState(false);
  const [valor, setValor] = useState("");
  const router = useRouter();

  const formatCurrency = () => {
    if (!valor) return;
    
    let num = parseFloat(valor.replace(",", "."));
    if (isNaN(num)) return;

    setValor(num.toFixed(2).replace(".", ","));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    
    const valorFinal = valor.replace(",", ".");

    const payload = {
      valor: valorFinal,
      expiracao: formData.get('expiracao'),
      chavePix: formData.get('chavePix'),
    };

    try {
      const response = await fetch('/api/pix', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (data.qrcode) {
        router.push(`/qrcode?payload=${encodeURIComponent(data.qrcode)}`);
      } else {
        alert("Erro ao gerar: " + (data.error || "Resposta inválida"));
      }
    } catch (error) {
      alert("Erro na comunicação com o servidor.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#D1D5DB] p-4">
      <div className="w-full max-w-[400px] bg-white rounded-lg shadow-md p-10">
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <Input 
            label="Valor" 
            name="valor" 
            type="text" 
            required 
            value={valor}
            onChange={(e) => setValor(e.target.value)}
            onBlur={formatCurrency}
            placeholder="R$ 0,00"
          />

          <div className="flex flex-col gap-2 w-full">
            <label className="text-sm font-medium text-gray-700">Expiração (Horas)</label>
            <select 
              name="expiracao"
              defaultValue="1"
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-gray-400 focus:border-gray-400 text-gray-900 bg-white appearance-none"
            >
              {Array.from({ length: 24 }, (_, i) => i + 1).map((hora) => (
                <option key={hora} value={hora}>
                  {hora} {hora === 1 ? 'hora' : 'horas'}
                </option>
              ))}
            </select>
          </div>

          <Input 
            label="Chave Pix" 
            name="chavePix" 
            type="text" 
            required 
            placeholder="Insira sua chave Pix" 
          />

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-[#333333] hover:bg-[#222222] text-white font-normal py-3 rounded-md transition-colors disabled:bg-gray-400 mt-4"
          >
            {loading ? 'Gerando...' : 'GERAR QRCODE'}
          </button>
        </form>
      </div>
    </main>
  );
}