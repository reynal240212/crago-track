import React, { useState, useEffect } from 'react';

export default function Envios() {
  const [activeTab, setActiveTab] = useState('listar');
  const [envios, setEnvios] = useState([]);
  const [loading, setLoading] = useState(false);

  // Estado para el filtro de rastreo de guías
  const [buscar, setBuscar] = useState('');

  // Estados del formulario
  const [clienteId, setClienteId] = useState('');
  const [origen, setOrigen] = useState('');
  const [destino, setDestino] = useState('');
  const [peso, setPeso] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });

  const API_URL = 'http://127.0.0.1:8005';

  const cargarEnvios = async () => {
    setLoading(true);
    try {
      // Usamos el token del localStorage para listar de forma segura si el backend lo pide
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/envios/`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setEnvios(data);
      }
    } catch (error) {
      console.error("Error cargando envíos:", error);
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    if (activeTab === 'listar') cargarEnvios();
  }, [activeTab]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMsg({ type: '', text: '' });

    if (!clienteId || !origen || !destino || !peso) {
      setStatusMsg({ type: 'error', text: '⚠️ Los campos obligatorios están incompletos.' });
      return;
    }

    // EXTRAEMOS EL TOKEN REAL QUE GUARDÓ EL LOGIN
    const token = localStorage.getItem('token');

    if (!token) {
      setStatusMsg({ type: 'error', text: '🔴 Sesión inválida o expirada. Por favor, inicia sesión nuevamente.' });
      return;
    }

    try {
      const payload = {
        cliente_id: parseInt(clienteId),
        origen,
        destino,
        peso: parseFloat(peso),
        descripcion: descripcion || null
      };

      // Enviamos la petición usando el token almacenado legítimamente
      const res = await fetch(`${API_URL}/envios/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (res.status === 201) {
        setStatusMsg({ type: 'success', text: '🎉 ¡Guía de transporte generada con éxito!' });
        setClienteId(''); setOrigen(''); setDestino(''); setPeso(''); setDescripcion('');
      } else if (res.status === 401 || res.status === 403) {
        setStatusMsg({ type: 'error', text: '❌ No tienes permisos o el token expiró.' });
      } else {
        const errData = await res.json();
        setStatusMsg({ type: 'error', text: `❌ Fallo en registro: ${errData.message || 'Verifica los datos'}` });
      }
    } catch (error) {
      setStatusMsg({ type: 'error', text: '🔴 Error al conectar con el backend.' });
    }
  };

  // Función de filtrado en tiempo real (Rastreo)
  const datosFiltrados = envios.filter((item) => {
    const texto = buscar.toLowerCase().trim();
    if (!texto) return true;

    return (
      item.id.toString().includes(texto) ||
      item.destino.toLowerCase().includes(texto) ||
      `trk-${item.id}`.includes(texto)
    );
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Control de Carga</h2>
          <p className="text-slate-400 text-sm mt-0.5">Monitoreo de guías de despacho y asignación de rutas.</p>
        </div>
        <div className="flex bg-[#172033] p-1 rounded-xl border border-slate-800">
          <button onClick={() => setActiveTab('listar')} className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${activeTab === 'listar' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}>
            Monitoreo Activo
          </button>
          <button onClick={() => setActiveTab('crear')} className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${activeTab === 'crear' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}>
            + Crear Orden
          </button>
        </div>
      </div>

      {activeTab === 'listar' ? (
        <div className="space-y-4">
          
          {/* Barra de Rastreo */}
          <div className="bg-[#111827] border border-slate-800/60 p-4 rounded-xl flex items-center gap-3">
            <div className="text-slate-500 pl-1">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input 
              type="text"
              value={buscar}
              onChange={(e) => setBuscar(e.target.value)}
              placeholder="Rastrear envío... Coloca el No. de Guía o Destino (Ej: TRK-1 o Barranquilla)"
              className="w-full bg-transparent text-sm text-white focus:outline-none placeholder-slate-500"
            />
            {buscar && (
              <button 
                onClick={() => setBuscar('')}
                className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded-lg transition-all"
              >
                Limpiar
              </button>
            )}
          </div>

          <div className="bg-[#111827] border border-slate-800/60 rounded-2xl overflow-hidden shadow-xl">
            {loading ? (
              <div className="p-8 text-center text-slate-400 font-medium">Consultando tráfico...</div>
            ) : datosFiltrados.length === 0 ? (
              <div className="p-12 text-center text-slate-500">
                {buscar ? 'No se encontraron guías que coincidan con el rastreo.' : 'No se registran órdenes logísticas activas.'}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 bg-[#161f30]/40 text-xs font-semibold uppercase text-slate-400 tracking-wider">
                      <th className="px-6 py-4">No. Guía</th>
                      <th className="px-6 py-4">Cliente</th>
                      <th className="px-6 py-4">Ruta (Origen ➔ Destino)</th>
                      <th className="px-6 py-4">Masa (Kg)</th>
                      <th className="px-6 py-4">Estado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-850 text-sm">
                    {datosFiltrados.map((e) => (
                      <tr key={e.id} className="hover:bg-slate-800/30 transition-colors">
                        <td className="px-6 py-4 font-mono font-bold text-indigo-400">#TRK-{e.id}</td>
                        <td className="px-6 py-4 font-medium text-slate-400">ID: {e.cliente_id}</td>
                        <td className="px-6 py-4 text-white">
                          <span className="text-slate-400 text-xs">{e.origen}</span>
                          <span className="mx-2 text-indigo-500">➔</span>
                          <span className="font-semibold">{e.destino}</span>
                        </td>
                        <td className="px-6 py-4 font-mono text-slate-300">{e.peso} Kg</td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide uppercase ${
                            e.estado === 'Pendiente' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                          }`}>
                            {e.estado}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-[#111827] border border-slate-800/60 rounded-2xl p-8 max-w-2xl shadow-xl">
          <h3 className="text-lg font-bold text-white mb-6">Generar Manifiesto de Carga</h3>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">ID del Cliente Asociado</label>
                <input type="number" min="1" value={clienteId} onChange={e => setClienteId(e.target.value)} className="w-full bg-[#161f30] border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500" placeholder="Ej: 1" />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Peso de la Carga (Kg)</label>
                <input type="number" step="0.1" min="0.1" value={peso} onChange={e => setPeso(e.target.value)} className="w-full bg-[#161f30] border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500" placeholder="0.0" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Punto de Despacho (Origen)</label>
                <input type="text" value={origen} onChange={e => setOrigen(e.target.value)} className="w-full bg-[#161f30] border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500" placeholder="Dirección o Ciudad" />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Punto de Entrega (Destino)</label>
                <input type="text" value={destino} onChange={e => setDestino(e.target.value)} className="w-full bg-[#161f30] border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500" placeholder="Dirección o Ciudad" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Descripción del Contenido (Opcional)</label>
              <input type="text" value={descripcion} onChange={e => setDescripcion(e.target.value)} className="w-full bg-[#161f30] border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500" placeholder="Ej: Mercancía delicada, estibas de madera..." />
            </div>

            {statusMsg.text && (
              <div className={`p-4 rounded-xl text-xs font-medium border ${statusMsg.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-rose-500/10 border-rose-500/20 text-rose-400'}`}>
                {statusMsg.text}
              </div>
            )}

            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm py-3 rounded-xl transition-all shadow-lg shadow-blue-600/10">
              Emitir Guía y Despachar Ruta
            </button>
          </form>
        </div>
      )}
    </div>
  );
}