import { useState, useEffect } from 'react';

const API = 'http://127.0.0.1:8005';

export default function Clientes() {
  const [tab, setTab] = useState('listar');
  const [clientes, setClientes] = useState([]);
  const [cargando, setCargando] = useState(false);

  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [telefono, setTelefono] = useState('');
  const [msg, setMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    if (tab !== 'listar') return;
    const timer = setTimeout(() => {
      setCargando(true);
      fetch(`${API}/clientes/`)
        .then(r => r.ok ? r.json() : [])
        .then(setClientes)
        .catch(() => {})
        .finally(() => setCargando(false));
    });
    return () => clearTimeout(timer);
  }, [tab]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg({ type: '', text: '' });

    if (!nombre || !email || !telefono) {
      setMsg({ type: 'error', text: 'Faltan campos obligatorios.' });
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
      setMsg({ type: 'error', text: 'Sesión expirada. Inicia sesión de nuevo.' });
      return;
    }

    try {
      const res = await fetch(`${API}/clientes/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ nombre, email, telefono })
      });

      if (res.status === 201) {
        setMsg({ type: 'success', text: `Cliente '${nombre}' registrado.` });
        setNombre(''); setEmail(''); setTelefono('');
      } else {
        const err = await res.json();
        setMsg({ type: 'error', text: err.detail || err.message || 'Error al crear cliente' });
      }
    } catch {
      setMsg({ type: 'error', text: 'No se pudo conectar con el servidor.' });
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Directorio de Clientes</h2>
          <p className="text-slate-400 text-sm mt-0.5">Administración y alta de cuentas corporativas.</p>
        </div>
        <div className="flex bg-[#172033] p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => setTab('listar')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${tab === 'listar' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Ver Directorio
          </button>
          <button
            onClick={() => setTab('crear')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${tab === 'crear' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
          >
            + Nuevo Cliente
          </button>
        </div>
      </div>

      {tab === 'listar' ? (
        <div className="bg-[#111827] border border-slate-800/60 rounded-2xl overflow-hidden shadow-xl">
          {cargando ? (
            <div className="p-8 text-center text-slate-400">Cargando...</div>
          ) : clientes.length === 0 ? (
            <div className="p-12 text-center text-slate-500">No hay clientes registrados.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 bg-[#161f30]/40 text-xs font-semibold uppercase text-slate-400 tracking-wider">
                    <th className="px-6 py-4">ID</th>
                    <th className="px-6 py-4">Razón Social / Nombre</th>
                    <th className="px-6 py-4">Email Corporativo</th>
                    <th className="px-6 py-4">Teléfono</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850 text-sm">
                  {clientes.map(c => (
                    <tr key={c.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-6 py-4 font-mono font-bold text-blue-500">#{c.id}</td>
                      <td className="px-6 py-4 text-white font-medium">{c.nombre}</td>
                      <td className="px-6 py-4 text-slate-300">{c.email}</td>
                      <td className="px-6 py-4 font-mono text-slate-400">{c.telefono}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-[#111827] border border-slate-800/60 rounded-2xl p-8 max-w-xl shadow-xl">
          <h3 className="text-lg font-bold text-white mb-6">Formulario de Registro</h3>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Nombre o Razón Social</label>
              <input type="text" value={nombre} onChange={e => setNombre(e.target.value)} className="w-full bg-[#161f30] border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all" placeholder="Ej: Aceros de Colombia S.A." />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Email</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full bg-[#161f30] border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all" placeholder="contacto@empresa.com" />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Teléfono de Contacto</label>
                <input type="text" value={telefono} onChange={e => setTelefono(e.target.value)} className="w-full bg-[#161f30] border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all" placeholder="+57 300..." />
              </div>
            </div>

            {msg.text && (
              <div className={`p-4 rounded-xl text-xs font-medium border ${msg.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-rose-500/10 border-rose-500/20 text-rose-400'}`}>
                {msg.text}
              </div>
            )}

            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm py-3 rounded-xl transition-all shadow-lg shadow-blue-600/10">
              Guardar Cliente
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
