import { useState, useEffect } from 'react';

const ICONOS_ESTADO = {
  'Pendiente': '🕐',
  'Enviado': '🚛',
  'Entregado': '✅',
  'Cancelado': '❌',
};

const COLORES_ESTADO = {
  'Pendiente': 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  'Enviado': 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  'Entregado': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  'Cancelado': 'bg-rose-500/10 text-rose-400 border-rose-500/20',
};

export default function Rastreo() {
  const [envioId, setEnvioId] = useState(() => sessionStorage.getItem('rastreoId') || '');
  const [envio, setEnvio] = useState(null);
  const [historial, setHistorial] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const API = 'http://127.0.0.1:8005';

  useEffect(() => {
    sessionStorage.setItem('rastreoId', envioId);
  }, [envioId]);

  const consultar = async () => {
    const id = parseInt(envioId);
    if (!id) return;

    setLoading(true);
    setError('');
    setEnvio(null);
    setHistorial([]);

    try {
      const token = localStorage.getItem('token');
      const headers = token ? { 'Authorization': `Bearer ${token}` } : {};

      const [envioRes, historialRes] = await Promise.all([
        fetch(`${API}/envios/${id}`, { headers }),
        fetch(`${API}/envios/${id}/historial`, { headers }),
      ]);

      if (!envioRes.ok) {
        const err = await envioRes.json();
        setError(err.message || err.detail || `Envío #${id} no encontrado`);
        return;
      }

      setEnvio(await envioRes.json());
      if (historialRes.ok) {
        setHistorial(await historialRes.json());
      }
    } catch {
      setError('Error de conexión con el backend.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') consultar();
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="border-b border-slate-800 pb-4">
        <h2 className="text-2xl font-bold text-white tracking-tight">Rastreo de Envíos</h2>
        <p className="text-slate-400 text-sm mt-0.5">Ingresa el número de guía para ver su estado actual e historial.</p>
      </div>

      <div className="bg-[#111827] border border-slate-800/60 p-4 rounded-xl flex items-center gap-3">
        <div className="text-slate-500 pl-1">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <input
          type="number"
          min="1"
          value={envioId}
          onChange={(e) => setEnvioId(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="No. de Guía (Ej: 1)"
          className="w-full bg-transparent text-sm text-white focus:outline-none placeholder-slate-500"
        />
        <button
          onClick={consultar}
          disabled={loading || !envioId}
          className="text-xs bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 disabled:cursor-not-allowed text-white px-4 py-1.5 rounded-lg transition-all font-semibold"
        >
          {loading ? 'Consultando...' : 'Rastrear'}
        </button>
      </div>

      {error && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs font-medium">
          {error}
        </div>
      )}

      {envio && (
        <>
          <div className="bg-[#111827] border border-slate-800/60 rounded-2xl p-6 shadow-xl">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-bold text-white mb-4">Envío #{envio.id}</h3>
                <div className="grid grid-cols-2 gap-x-8 gap-y-3">
                  <div>
                    <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Origen</span>
                    <p className="text-white font-medium">{envio.origen}</p>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Destino</span>
                    <p className="text-white font-medium">{envio.destino}</p>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Peso</span>
                    <p className="text-white font-mono">{envio.peso} kg</p>
                  </div>
                  {envio.descripcion && (
                    <div>
                      <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Descripción</span>
                      <p className="text-slate-300">{envio.descripcion}</p>
                    </div>
                  )}
                </div>
              </div>
              <div className="text-right">
                <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Estado actual</span>
                <p className={`mt-1 px-3 py-1.5 rounded-full text-sm font-bold inline-block ${COLORES_ESTADO[envio.estado] || 'bg-slate-500/10 text-slate-400'}`}>
                  {ICONOS_ESTADO[envio.estado] || '📦'} {envio.estado}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-[#111827] border border-slate-800/60 rounded-2xl p-6 shadow-xl">
            <h3 className="text-lg font-bold text-white mb-4">Historial de estados</h3>
            {historial.length === 0 ? (
              <p className="text-slate-500 text-sm">Este envío aún no tiene actualizaciones de estado registradas.</p>
            ) : (
              <div className="space-y-0">
                {historial.map((h, i) => (
                  <div key={h.id || i} className="flex items-start gap-4 pb-4 relative">
                    {i < historial.length - 1 && (
                      <div className="absolute left-[11px] top-7 bottom-0 w-0.5 bg-slate-700" />
                    )}
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs border-2 flex-shrink-0 mt-0.5 ${
                      h.estado === 'Entregado' ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400' :
                      h.estado === 'Cancelado' ? 'bg-rose-500/20 border-rose-500 text-rose-400' :
                      'bg-blue-500/20 border-blue-500 text-blue-400'
                    }`}>
                      {ICONOS_ESTADO[h.estado] || '📦'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-white">{h.estado}</p>
                      <p className="text-xs text-slate-500 font-mono">
                        {h.fecha ? h.fecha.slice(0, 19).replace('T', ' ') : ''}
                      </p>
                      {h.nota && (
                        <p className="text-xs text-slate-400 mt-0.5">{h.nota}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
