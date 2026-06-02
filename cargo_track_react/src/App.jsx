import React, { useState, useEffect } from 'react';
import Clientes from './components/Clientes'; 
import Envios from './components/Envios';

export default function App() {
  const [opcion, setOpcion] = useState('Inicio');
  const [apiStatus, setApiStatus] = useState('checking'); // checking, online, offline
  const [stats, setStats] = useState({ clientes: 0, envios: 0, pendientes: 0 });

  // Peticiones en tiempo real a FastAPI (Puerto 8005)
  useEffect(() => {
    const verificarAPI = async () => {
      try {
        const res = await fetch('http://127.0.0.1:8005/');
        if (res.ok) {
          setApiStatus('online');
          
          const [resClientes, resEnvios] = await Promise.all([
            fetch('http://127.0.0.1:8005/clientes/').then(r => r.json()).catch(() => []),
            fetch('http://127.0.0.1:8005/envios/').then(r => r.json()).catch(() => [])
          ]);
          
          const pendientes = resEnvios.filter(e => e.estado === 'Pendiente').length;
          setStats({
            clientes: resClientes.length,
            envios: resEnvios.length,
            pendientes: pendientes
          });
        } else {
          setApiStatus('offline');
        }
      } catch (error) {
        setApiStatus('offline');
      }
    };

    verificarAPI();
    const interval = setInterval(verificarAPI, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex min-h-screen bg-[#0b0f19] text-slate-200 font-sans antialiased">
      
      {/* SIDEBAR DE ALTA FIDELIDAD */}
      <aside className="w-64 bg-[#111827] border-r border-slate-800/60 flex flex-col justify-between">
        <div className="p-6">
          {/* Logo Corporativo */}
          <div className="flex items-center gap-3 px-2 py-1 mb-8">
            <div className="bg-blue-600/10 p-2 rounded-lg border border-blue-500/20 text-blue-500">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h5l3 3v6a1 1 0 01-1 1h-1m-6 0a1 1 0 001-1v-4h3" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-bold text-white tracking-tight leading-none">Cargo Track</h1>
              <span className="text-[10px] text-slate-500 font-mono tracking-wider uppercase">Enterprise v1.0</span>
            </div>
          </div>
          
          {/* Navegación Estilizada */}
          <nav className="space-y-1.5">
            {[
              { id: 'Inicio', label: 'Dashboard', icon: 'M4 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2v-4zM14 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2v-4z' },
              { id: 'Clientes', label: 'Clientes', icon: 'M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2m8-10a4 4 0 100-8 4 4 0 000 8zm8-3a3 3 0 100-6M3 21v-2a4 4 0 01.48-1.92' },
              { id: 'Envíos', label: 'Gestión de Envíos', icon: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4' },
              { id: 'Conductores', label: 'Conductores', icon: 'M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14' },
            ].map((item) => {
              const active = opcion === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setOpcion(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-200 ${
                    active 
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/10 border-t border-blue-400/20' 
                      : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                  }`}
                >
                  <svg className={`w-5 h-5 ${active ? 'text-white' : 'text-slate-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={item.icon} />
                  </svg>
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Perfil de Usuario Abajo */}
        <div className="p-4 border-t border-slate-800/40 bg-[#0d121f]">
          <div className="flex items-center gap-3 px-2 py-1">
            <div className="w-8 h-8 rounded-full bg-blue-500/20 border border-blue-500/30 flex items-center justify-center font-bold text-xs text-blue-400">
              AD
            </div>
            <div>
              <p className="text-xs font-semibold text-white leading-none">Administrador</p>
              <span className="text-[10px] text-emerald-400 font-medium">Módulo de Control</span>
            </div>
          </div>
        </div>
      </aside>

      {/* CUERPO DEL CONTENIDO */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* TOPBAR SUPERIOR DISCRETA */}
        <header className="h-16 bg-[#111827] border-b border-slate-800/60 px-8 flex items-center justify-between">
          <div>
            <span className="text-xs font-mono text-slate-500">Workspace / {opcion}</span>
          </div>
          
          {/* Indicador de Estado de la API Premium */}
          <div className="flex items-center gap-2.5 bg-[#172033] px-4 py-1.5 rounded-full border border-slate-800">
            <span className="text-[11px] text-slate-400 font-medium">Core Server:</span>
            <div className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${
                apiStatus === 'online' ? 'bg-emerald-500 animate-pulse' : apiStatus === 'offline' ? 'bg-rose-500' : 'bg-amber-500'
              }`} />
              <span className={`text-xs font-semibold uppercase tracking-wider ${
                apiStatus === 'online' ? 'text-emerald-400' : apiStatus === 'offline' ? 'text-rose-400' : 'text-amber-400'
              }`}>
                {apiStatus === 'online' ? 'Connected' : apiStatus === 'offline' ? 'Disconnected' : 'Checking...'}
              </span>
            </div>
          </div>
        </header>

        {/* ÁREA DE TRABAJO */}
        <main className="flex-1 p-8 overflow-y-auto">
          {opcion === 'Inicio' && (
            <div className="space-y-8 max-w-7xl mx-auto">
              
              {/* Saludo Ejecutivo */}
              <div>
                <h2 className="text-2xl font-bold text-white tracking-tight">Consola de Monitoreo</h2>
                <p className="text-slate-400 text-sm mt-0.5">Indicadores operacionales clave y rendimiento del sistema logístico.</p>
              </div>

              {/* GRID DE KPIs DE ALTA FIDELIDAD */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* KPI 1 */}
                <div className="bg-[#111827] border border-slate-800/80 p-6 rounded-2xl relative overflow-hidden group hover:border-slate-700 transition-all duration-300">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-blue-600/5 rounded-full blur-xl group-hover:bg-blue-600/10 transition-all" />
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Clientes Corporativos</p>
                      <p className="text-4xl font-extrabold text-white mt-3 font-mono tracking-tight">{stats.clientes}</p>
                    </div>
                    <div className="bg-blue-500/10 p-3 rounded-xl text-blue-500 border border-blue-500/10">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
                    <span>⚡ Base de datos activa</span>
                  </div>
                </div>

                {/* KPI 2 */}
                <div className="bg-[#111827] border border-slate-800/80 p-6 rounded-2xl relative overflow-hidden group hover:border-slate-700 transition-all duration-300">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-600/5 rounded-full blur-xl group-hover:bg-indigo-600/10 transition-all" />
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Despachos Totales</p>
                      <p className="text-4xl font-extrabold text-white mt-3 font-mono tracking-tight">{stats.envios}</p>
                    </div>
                    <div className="bg-indigo-500/10 p-3 rounded-xl text-indigo-500 border border-indigo-500/10">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0a2 2 0 01-2 2H6a2 2 0 01-2-2m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                      </svg>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-1.5 text-xs text-amber-400 font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
                    <span>{stats.pendientes} Envíos pendientes por asignar</span>
                  </div>
                </div>

                {/* KPI 3 */}
                <div className="bg-[#111827] border border-slate-800/80 p-6 rounded-2xl relative overflow-hidden group hover:border-slate-700 transition-all duration-300">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-600/5 rounded-full blur-xl group-hover:bg-emerald-600/10 transition-all" />
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Flota Activa</p>
                      <p className="text-4xl font-extrabold text-white mt-3 font-mono tracking-tight">6</p>
                    </div>
                    <div className="bg-emerald-500/10 p-3 rounded-xl text-emerald-500 border border-emerald-500/10">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                      </svg>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                    <span>Unidades de transporte verificadas</span>
                  </div>
                </div>

              </div>

              {/* CONTENEDOR DE BIENVENIDA EMPRESARIAL */}
              <div className="bg-[#111827] border border-slate-800/60 p-8 rounded-2xl shadow-xl relative overflow-hidden">
                <div className="relative z-10 max-w-2xl">
                  <h3 className="text-xl font-bold text-white mb-2">Plataforma Logística Unificada</h3>
                  <p className="text-slate-400 text-sm leading-relaxed mb-4">
                    Este panel interactivo opera de manera asíncrona sobre los servicios centrales de Cargo Track. 
                    A través de esta consola puede auditar las solicitudes de carga, registrar nuevos clientes corporativos 
                    y despachar guías de transporte con trazabilidad criptográfica.
                  </p>
                  <div className="flex gap-4">
                    <button onClick={() => setOpcion('Clientes')} className="bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs px-4 py-2.5 rounded-xl transition-all shadow-md shadow-blue-600/10">
                      Ir a Clientes
                    </button>
                    <button onClick={() => setOpcion('Envíos')} className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium text-xs px-4 py-2.5 rounded-xl transition-all border border-slate-700/60">
                      Gestionar Envíos
                    </button>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* ========================================== */}
          {/* SECCIONES DINÁMICAS ASOCIADAS AL SIDEBAR   */}
          {/* ========================================== */}
          {opcion === 'Clientes' && <Clientes />}
          
          {opcion === 'Envíos' && <Envios />}

          {opcion === 'Conductores' && (
            <div className="max-w-7xl mx-auto">
              <div className="bg-[#111827] border border-slate-800/80 p-8 rounded-2xl text-center text-slate-400 shadow-xl">
                <div className="w-12 h-12 bg-blue-500/10 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-4 border border-blue-500/10">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-white mb-1">Personal de Conducción</h3>
                <p className="text-sm text-slate-400 mb-6">Módulo en desarrollo para la asignación de vehículos, licencias de tránsito y cuadrantes de entrega.</p>
                
                <div className="max-w-xs mx-auto p-3 bg-[#172033] rounded-xl border border-slate-800 text-xs text-slate-500 font-mono">
                  Fase de despliegue: Sprint 2
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

    </div>
  );
}