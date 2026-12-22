'use client';

import { useChat } from '@ai-sdk/react';
import { useEffect, useRef, useState } from 'react';
import { Avatar } from './Logo';
import { EVENTO_PREGUNTA } from './eventos';
import Texto from './Texto';

const ETIQUETAS: Record<string, [string, string]> = {
  consultar_rutas: ['Revisando rutas y precios', 'Rutas consultadas'],
  buscar_salidas: ['Buscando salidas', 'Salidas encontradas'],
  ver_asientos_libres: ['Viendo asientos libres', 'Asientos revisados'],
  reservar_asiento: ['Reservando tu asiento', 'Reserva registrada'],
  consultar_reserva: ['Buscando tu reserva', 'Reserva consultada'],
  rastrear_encomienda: ['Rastreando la encomienda', 'Encomienda ubicada'],
  consultar_politicas: ['Leyendo las políticas', 'Políticas consultadas'],
};

const SUGERENCIAS = [
  '¿Qué horarios hay de Lima a Huancayo para mañana?',
  'Quiero rastrear mi encomienda ENC-10232',
  '¿Cuántos kilos de equipaje puedo llevar?',
  '¿Puedo viajar con mi perrito?',
];

export default function Chat() {
  const [abierto, setAbierto] = useState(false);
  const [texto, setTexto] = useState('');
  const { messages, sendMessage, status, error } = useChat();
  const fondo = useRef<HTMLDivElement>(null);
  const ocupado = status === 'submitted' || status === 'streaming';

  useEffect(() => {
    const abrirCon = (e: Event) => {
      setAbierto(true);
      const pregunta = (e as CustomEvent<string>).detail;
      if (pregunta) sendMessage({ text: pregunta });
    };
    window.addEventListener(EVENTO_PREGUNTA, abrirCon);
    return () => window.removeEventListener(EVENTO_PREGUNTA, abrirCon);
  }, [sendMessage]);

  useEffect(() => { fondo.current?.scrollTo({ top: fondo.current.scrollHeight, behavior: 'smooth' }); }, [messages, status]);

  const enviar = (t: string) => {
    const limpio = t.trim();
    if (!limpio || ocupado) return;
    sendMessage({ text: limpio.slice(0, 600) });
    setTexto('');
  };

  if (!abierto) {
    return (
      <button className="lanzador" onClick={() => setAbierto(true)} aria-label="Abrir el chat con Wari">
        <Avatar className="avatar" /> Pregúntale a Wari <span className="punto" />
      </button>
    );
  }

  return (
    <div className="chat" role="dialog" aria-label="Chat con el asistente Wari">
      <div className="chat-cabecera">
        <Avatar className="avatar" />
        <div>
          <b>Wari · Asistente virtual</b>
          <span><i className="punto" style={{ width: 8, height: 8, background: '#36d399', borderRadius: '50%', display: 'inline-block' }} /> En línea · pasajes y encomiendas</span>
        </div>
        <button className="cerrar" onClick={() => setAbierto(false)} aria-label="Cerrar">×</button>
      </div>

      <div className="chat-cuerpo" ref={fondo}>
        <div className="burbuja bot">¡Hola! 👋 Soy <b>Wari</b>. Te ayudo con horarios, precios, asientos libres, reservas y el rastreo de encomiendas. ¿A dónde viajas?</div>
        {messages.length === 0 && (
          <div className="sugerencias">
            {SUGERENCIAS.map(s => <button key={s} onClick={() => enviar(s)}>{s}</button>)}
          </div>
        )}

        {messages.map(m => m.parts.map((p, i) => {
          const clave = `${m.id}-${i}`;
          if (p.type === 'text') {
            if (!p.text.trim()) return null;
            if (m.role === 'user') return <div key={clave} className="burbuja yo">{p.text}</div>;
            return <div key={clave} className="burbuja bot md"><Texto texto={p.text} /></div>;
          }
          if (p.type.startsWith('tool-') && 'state' in p) {
            const nombre = p.type.slice(5);
            const [haciendo, hecho] = ETIQUETAS[nombre] ?? ['Consultando', 'Consulta lista'];
            const salida = 'output' in p ? (p.output as { ok?: boolean } | undefined) : undefined;
            if (p.state === 'output-error' || (p.state === 'output-available' && salida?.ok === false))
              return <div key={clave} className="herramienta error">⚠️ {hecho}: con observaciones</div>;
            if (p.state === 'output-available') return <div key={clave} className="herramienta ok">✓ {hecho}</div>;
            return <div key={clave} className="herramienta"><span className="girando" /> {haciendo}…</div>;
          }
          return null;
        }))}

        {status === 'submitted' && <div className="escribiendo"><i /><i /><i /></div>}
        {error && <div className="chat-error">No pude responder en este momento. Revisa la conexión o inténtalo de nuevo en un minuto.</div>}
      </div>

      <form className="chat-entrada" onSubmit={e => { e.preventDefault(); enviar(texto); }}>
        <input value={texto} onChange={e => setTexto(e.target.value)} placeholder="Escribe tu consulta…" maxLength={600} aria-label="Mensaje" />
        <button type="submit" disabled={ocupado || !texto.trim()} aria-label="Enviar">➤</button>
      </form>
    </div>
  );
}
