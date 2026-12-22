'use client';

import { useCallback, useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { Logo } from '@/components/Logo';
import { supabase, supabaseConfigurado } from '@/lib/supabase';

type Reserva = {
  codigo: string; asiento: number; pasajero: string; celular: string; estado: string; canal: string; creado: string;
  salidas: { fecha: string; rutas: { origen: string; destino: string; servicio: string; hora_salida: string; precio_soles: number } | null } | null;
};
type Encomienda = { codigo: string; origen: string; destino: string; destinatario: string; estado: string; ubicacion: string; fecha_estimada: string };

const ESTADOS_RESERVA = ['Reservada', 'Pagada', 'Anulada'];
const ESTADOS_ENCOMIENDA = ['Recibida en agencia', 'En ruta', 'Lista para recoger', 'Entregada'];

// Oculta parte del celular: el personal no necesita verlo completo en pantalla.
const ocultar = (cel: string) => cel.slice(0, 3) + ' *** ' + cel.slice(-3);
const soles = (n: number) => 'S/ ' + Number(n).toFixed(2);

export default function Admin() {
  const [sesion, setSesion] = useState<Session | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    if (!supabaseConfigurado) { setCargando(false); return; }
    const db = supabase();
    db.auth.getSession().then(({ data }) => { setSesion(data.session); setCargando(false); });
    const { data } = db.auth.onAuthStateChange((_e, s) => setSesion(s));
    return () => data.subscription.unsubscribe();
  }, []);

  return (
    <div className="admin">
      <header className="admin-barra">
        <div className="contenedor">
          <a href="/" className="marca"><Logo /> <span>Wari Express <small>Personal</small></span></a>
          {sesion && <button className="btn btn-fantasma" onClick={() => supabase().auth.signOut()}>Cerrar sesión</button>}
        </div>
      </header>
      {!supabaseConfigurado ? (
        <div className="login"><div className="aviso-config">Falta configurar Supabase. Revisa las variables de entorno (paso W.5 de la guía).</div></div>
      ) : cargando ? (
        <div className="login"><p>Cargando…</p></div>
      ) : sesion ? <Tablero correo={sesion.user.email ?? ''} /> : <Ingreso />}
    </div>
  );
}

function Ingreso() {
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    setEnviando(true); setError('');
    const { error } = await supabase().auth.signInWithPassword({ email: correo, password: clave });
    if (error) setError('Correo o contraseña incorrectos.');
    setEnviando(false);
  }

  return (
    <div className="login">
      <form onSubmit={entrar}>
        <span className="etiqueta">Solo personal autorizado</span>
        <h1>Panel de agencia</h1>
        <p>Reservas del chat y estado de encomiendas.</p>
        <div className="campo"><label>Correo</label><input type="email" required value={correo} onChange={(e) => setCorreo(e.target.value)} autoComplete="username" /></div>
        <div className="campo"><label>Contraseña</label><input type="password" required value={clave} onChange={(e) => setClave(e.target.value)} autoComplete="current-password" /></div>
        {error && <div className="chat-error">{error}</div>}
        <button className="btn btn-primario" disabled={enviando}>{enviando ? 'Ingresando…' : 'Ingresar'}</button>
      </form>
    </div>
  );
}

function Tablero({ correo }: { correo: string }) {
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [encomiendas, setEncomiendas] = useState<Encomienda[]>([]);
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    const db = supabase();
    const [r, e] = await Promise.all([
      db.from('reservas')
        .select('codigo, asiento, pasajero, celular, estado, canal, creado, salidas(fecha, rutas(origen, destino, servicio, hora_salida, precio_soles))')
        .order('creado', { ascending: false }).limit(60),
      db.from('encomiendas').select('codigo, origen, destino, destinatario, estado, ubicacion, fecha_estimada').order('codigo'),
    ]);
    if (r.error || e.error) setError((r.error ?? e.error)!.message);
    setReservas((r.data ?? []) as unknown as Reserva[]);
    setEncomiendas((e.data ?? []) as Encomienda[]);
  }, []);

  useEffect(() => { cargar(); }, [cargar]);

  async function cambiar(tabla: 'reservas' | 'encomiendas', codigo: string, estado: string) {
    const cambios = tabla === 'encomiendas' ? { estado, actualizado: new Date().toISOString() } : { estado };
    const { error } = await supabase().from(tabla).update(cambios).eq('codigo', codigo);
    if (error) setError(error.message); else cargar();
  }

  const delChat = reservas.filter((r) => r.canal === 'Chat web');
  const activas = reservas.filter((r) => r.estado !== 'Anulada');
  const ingresos = reservas.filter((r) => r.estado === 'Pagada').reduce((s, r) => s + Number(r.salidas?.rutas?.precio_soles ?? 0), 0);
  const enRuta = encomiendas.filter((e) => e.estado !== 'Entregada').length;

  return (
    <main className="contenedor" style={{ paddingTop: 28 }}>
      <div className="panel-titulo">
        <div><span className="etiqueta">Hola, {correo}</span><h1>Resumen de hoy</h1></div>
        <button className="btn btn-claro" onClick={cargar}>Actualizar</button>
      </div>
      {error && <div className="chat-error">{error}</div>}
      <section className="kpis">
        <div className="kpi"><span>Reservas activas</span><b>{activas.length}</b></div>
        <div className="kpi"><span>Hechas por el chat</span><b>{delChat.length}</b></div>
        <div className="kpi"><span>Cobrado (últimas 60)</span><b>{soles(ingresos)}</b></div>
        <div className="kpi"><span>Encomiendas sin entregar</span><b>{enRuta}</b></div>
      </section>

      <section className="panel">
        <div className="panel-cabecera"><h2>Reservas recientes</h2><span className="pista">Cambia el estado cuando el pasajero pague en agencia</span></div>
        <div className="desplazable">
          <table className="tabla">
            <thead><tr><th>Código</th><th>Viaje</th><th>Asiento</th><th>Pasajero</th><th>Celular</th><th>Canal</th><th>Estado</th></tr></thead>
            <tbody>
              {reservas.map((r) => (
                <tr key={r.codigo}>
                  <td><b>{r.codigo}</b></td>
                  <td>{r.salidas?.rutas ? `${r.salidas.rutas.origen} → ${r.salidas.rutas.destino}` : '-'}<br /><small>{r.salidas?.fecha} · {r.salidas?.rutas?.hora_salida.slice(0, 5)} · {r.salidas?.rutas?.servicio}</small></td>
                  <td>{r.asiento}</td>
                  <td>{r.pasajero}</td>
                  <td>{ocultar(r.celular)}</td>
                  <td>{r.canal}</td>
                  <td>
                    <span className={'estado ' + r.estado.split(' ')[0]}>{r.estado}</span>{' '}
                    <select value={r.estado} onChange={(e) => cambiar('reservas', r.codigo, e.target.value)} aria-label="Cambiar estado">
                      {ESTADOS_RESERVA.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel">
        <div className="panel-cabecera"><h2>Encomiendas</h2><span className="pista">Lo que cambies aquí lo verá el cliente al rastrear en el chat</span></div>
        <div className="desplazable">
          <table className="tabla">
            <thead><tr><th>Código</th><th>Ruta</th><th>Destinatario</th><th>Ubicación</th><th>Llega</th><th>Estado</th></tr></thead>
            <tbody>
              {encomiendas.map((e) => (
                <tr key={e.codigo}>
                  <td><b>{e.codigo}</b></td>
                  <td>{e.origen} → {e.destino}</td>
                  <td>{e.destinatario}</td>
                  <td>{e.ubicacion}</td>
                  <td>{e.fecha_estimada}</td>
                  <td>
                    <span className={'estado ' + e.estado.split(' ')[0]}>{e.estado}</span>{' '}
                    <select value={e.estado} onChange={(ev) => cambiar('encomiendas', e.codigo, ev.target.value)} aria-label="Cambiar estado">
                      {ESTADOS_ENCOMIENDA.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
