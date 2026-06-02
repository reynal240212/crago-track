import React, { useState } from 'react';

export default function Conductores() {
  const [activeTab, setActiveTab] = useState('listar');
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });
  
  // Estados del formulario (Sirve para crear y para editar)
  const [nombre, setNombre] = useState('');
  const [licencia, setLicencia] = useState('');
  const [telefono, setTelefono] = useState('');
  
  // Estado para controlar qué conductor estamos editando
  const [editandoId, setEditandoId] = useState(null);

  // Lista de conductores en el estado local
  const [conductores, setConductores] = useState([
    { id: 1, nombre: 'Carlos Mendoza', licencia: 'C2-94820', telefono: '+57 301 4455' },
    { id: 2, nombre: 'Andrés Espinoza', licencia: 'C3-10293', telefono: '+57 312 9900' }
  ]);

  // Función para guardar (tanto para crear uno nuevo como para actualizar uno existente)
  const handleSubmit = (e) => {
    e.preventDefault();
    setStatusMsg({ type: '', text: '' });

    if (!nombre || !licencia || !telefono) {
      setStatusMsg({ type: 'error', text: '⚠️ Todos los campos son obligatorios.' });
      return;
    }

    if (editandoId !== null) {
      // --- LÓGICA DE EDITAR / ACTUALIZAR ---
      const listaActualizada = conductores.map((c) => {
        if (c.id === editandoId) {
          return { ...c, nombre, licencia, telefono };
        }
        return c;
      });
      setConductores(listaActualizada);
      setStatusMsg({ type: 'success', text: `🔄 ¡Información del conductor actualizada con éxito!` });
      setEditandoId(null); // Salir del modo edición
      setActiveTab('listar');
    } else {
      // --- LÓGICA DE CREAR NUEVO ---
      const nuevo = {
        id: conductores.length > 0 ? Math.max(...conductores.map(c => c.id)) + 1 : 1,
        nombre,
        licencia,
        telefono
      };
      setConductores([...conductores, nuevo]);
      setStatusMsg({ type: 'success', text: `🎉 ¡Conductor '${nombre}' registrado en la flota!` });
    }

    // Limpiar campos del formulario
    setNombre(''); setLicencia(''); setTelefono('');
  };

  // Función que se activa al pulsar el botón de editar en la tabla
  const iniciarEdicion = (conductor) => {
    setEditandoId(conductor.id);
    setNombre(conductor.nombre);
    setLicencia(conductor.licencia);
    setTelefono(conductor.telefono);
    setActiveTab('crear'); // Nos mueve al formulario
  };

  // Cancelar la edición actual
  const cancelarEdicion = () => {
    setEditandoId(null);
    setNombre(''); setLicencia(''); setTelefono('');
    setActiveTab('listar');
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Personal de Conducción</h2>
          <p className="text-slate-400 text-sm mt-0.5">Asignación de choferes, licencias de tránsito y contacto vial.</p>
        </div>
        <div className="flex bg-[#172033] p-1 rounded-xl border border-slate-800">
          <button 
            onClick={() => { cancelarEdicion(); setActiveTab('listar'); }} 
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${activeTab === 'listar' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Ver Personal
          </button>
          <button 
            onClick={() => setActiveTab('crear')} 
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${activeTab === 'crear' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
          >
            {editandoId ? '✍️ Editando Chofer' : '+ Nuevo Chofer'}
          </button>
        </div>
      </div>

      {activeTab === 'listar' ? (
        <div className="bg-[#111827] border border-slate-800/60 rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-[#161f30]/40 text-xs font-semibold uppercase text-slate-400 tracking-wider">
                  <th className="px-6 py-4">ID</th>
                  <th className="px-6 py-4">Nombre Completo</th>
                  <th className="px-6 py-4">Categoría Licencia</th>
                  <th className="px-6 py-4">Teléfono Móvil</th>
                  <th className="px-6 py-4 text-center">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850 text-sm">
                {conductores.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-blue-500">#{c.id}</td>
                    <td className="px-6 py-4 text-white font-medium">{c.nombre}</td>
                    <td className="px-6 py-4 text-slate-300 font-mono">{c.licencia}</td>
                    <td className="px-6 py-4 font-mono text-slate-400">{c.telefono}</td>
                    <td className="px-6 py-4 text-center">
                      <button 
                        onClick={() => iniciarEdicion(c)}
                        className="px-3 py-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 text-xs font-semibold rounded-lg border border-amber-500/10 transition-all"
                      >
                        Editar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-[#111827] border border-slate-800/60 rounded-2xl p-8 max-w-xl shadow-xl">
          <h3 className="text-lg font-bold text-white mb-6">
            {editandoId ? `Modificar Datos (ID #{editandoId})` : 'Dar de Alta Conductor'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Nombre Completo</label>
              <input type="text" value={nombre} onChange={e => setNombre(e.target.value)} className="w-full bg-[#161f30] border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500" placeholder="Ej: Carlos Arturo Mendoza" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Pase / Licencia</label>
                <input type="text" value={licencia} onChange={e => setLicencia(e.target.value)} className="w-full bg-[#161f30] border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500" placeholder="C2 o C3" />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Teléfono Móvil</label>
                <input type="text" value={telefono} onChange={e => setTelefono(e.target.value)} className="w-full bg-[#161f30] border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500" placeholder="+57 301..." />
              </div>
            </div>

            {statusMsg.text && (
              <div className={`p-4 rounded-xl text-xs font-medium border ${statusMsg.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-rose-500/10 border-rose-500/20 text-rose-400'}`}>
                {statusMsg.text}
              </div>
            )}

            <div className="flex gap-3 pt-2">
              {editandoId && (
                <button type="button" onClick={cancelarEdicion} className="w-1/3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-sm py-3 rounded-xl transition-all border border-slate-700">
                  Cancelar
                </button>
              )}
              <button type="submit" className={`flex-1 font-semibold text-sm py-3 rounded-xl transition-all shadow-lg ${editandoId ? 'bg-amber-600 hover:bg-amber-500 text-white shadow-amber-600/10' : 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-600/10'}`}>
                {editandoId ? 'Guardar Cambios' : 'Vincular Conductor'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}