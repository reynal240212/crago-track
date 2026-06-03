import { useState, useEffect } from 'react';

const API = 'http://127.0.0.1:8005';

export default function Conductores() {
  const [tab, setTab] = useState('listar');
  const [lista, setLista] = useState([]);
  const [ocupado, setOcupado] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const [nombre, setNombre] = useState('');
  const [licencia, setLicencia] = useState('');
  const [email, setEmail] = useState('');

  useEffect(() => {
    if (tab !== 'listar') return;
    const timer = setTimeout(() => {
      setOcupado(true);
      const token = localStorage.getItem('token');
      fetch(`${API}/conductores/`, {
        headers: token ? { 'Authorization': `Bearer ${token}` } : {}
      })
        .then(r => r.ok ? r.json() : [])
        .then(d => setLista(d))
        .catch(() => setFeedback({ type: 'error', text: 'Error al cargar conductores' }))
        .finally(() => setOcupado(false));
    });
    return () => clearTimeout(timer);
  }, [tab]);

  const crear = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });

    if (!nombre || !licencia || !email) {
      setFeedback({ type: 'error', text: 'Todos los campos son obligatorios.' });
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
      setFeedback({ type: 'error', text: 'Sesión expirada.' });
      return;
    }

    try {
      const res = await fetch(`${API}/conductores/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ nombre, licencia, email })
      });

      if (res.status === 201) {
        setFeedback({ type: 'success', text: `Conductor '${nombre}' registrado.` });
        setNombre(''); setLicencia(''); setEmail('');
        setTab('listar');
      } else {
        const err = await res.json();
        setFeedback({ type: 'error', text: err.detail || err.message || 'Error' });
      }
    } catch {
      setFeedback({ type: 'error', text: 'Error de conexión.' });
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Personal de Conducción</h2>
          <p className="text-slate-400 text-sm mt-0.5">Registro de conductores habilitados.</p>
        </div>
        <div className="flex bg-[#172033] p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => setTab('listar')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${tab === 'listar' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Ver Personal
          </button>
          <button
            onClick={() => setTab('crear')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${tab === 'crear' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
          >
            + Nuevo Chofer
          </button>
        </div>
      </div>

      {tab === 'listar' ? (
        <div className="bg-[#111827] border border-slate-800/60 rounded-2xl overflow-hidden shadow-xl">
          {ocupado ? (
            <div className="p-8 text-center text-slate-400">Cargando conductores...</div>
          ) : lista.length === 0 ? (
            <div className="p-12 text-center text-slate-500">No hay conductores registrados.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 bg-[#161f30]/40 text-xs font-semibold uppercase text-slate-400 tracking-wider">
                    <th className="px-6 py-4">ID</th>
                    <th className="px-6 py-4">Nombre Completo</th>
                    <th className="px-6 py-4">Licencia</th>
                    <th className="px-6 py-4">Email</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850 text-sm">
                  {lista.map(c => (
                    <tr key={c.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-6 py-4 font-mono font-bold text-blue-500">#{c.id}</td>
                      <td className="px-6 py-4 text-white font-medium">{c.nombre}</td>
                      <td className="px-6 py-4 text-slate-300 font-mono">{c.licencia}</td>
                      <td className="px-6 py-4 text-slate-400">{c.email}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-[#111827] border border-slate-800/60 rounded-2xl p-8 max-w-xl shadow-xl">
          <h3 className="text-lg font-bold text-white mb-6">Dar de Alta Conductor</h3>
          <form onSubmit={crear} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Nombre Completo</label>
              <input type="text" value={nombre} onChange={e => setNombre(e.target.value)} className="w-full bg-[#161f30] border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500" placeholder="Ej: Carlos Arturo Mendoza" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Número de Licencia</label>
                <input type="text" value={licencia} onChange={e => setLicencia(e.target.value)} className="w-full bg-[#161f30] border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500" placeholder="C2-94820" />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Correo Electrónico</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full bg-[#161f30] border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500" placeholder="conductor@empresa.com" />
              </div>
            </div>

            {feedback.text && (
              <div className={`p-4 rounded-xl text-xs font-medium border ${feedback.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-rose-500/10 border-rose-500/20 text-rose-400'}`}>
                {feedback.text}
              </div>
            )}

            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm py-3 rounded-xl transition-all shadow-lg shadow-blue-600/10">
              Vincular Conductor
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
