'use client';

import { useState } from 'react';
import { preguntarAlAsistente } from './eventos';

const CIUDADES = ['Lima', 'Huancayo', 'Ayacucho'];

export default function Buscador() {
  const [modo, setModo] = useState<'pasaje' | 'encomienda'>('pasaje');
  const [origen, setOrigen] = useState('Lima');
  const [destino, setDestino] = useState('Huancayo');
  const [fecha, setFecha] = useState(() => new Date(Date.now() + 86400000).toISOString().slice(0, 10));
  const [codigo, setCodigo] = useState('');

  const buscar = () => {
    if (modo === 'pasaje') {
      const [a, m, d] = fecha.split('-');
      preguntarAlAsistente(`Quiero viajar de ${origen} a ${destino} el ${d}/${m}/${a}. ¿Qué salidas y precios hay?`);
    } else if (codigo.trim()) {
      preguntarAlAsistente(`Quiero rastrear mi encomienda ${codigo.trim().toUpperCase()}`);
    }
  };

  return (
    <div className="buscador">
      <div className="pestanas">
        <button className={modo === 'pasaje' ? 'activa' : ''} onClick={() => setModo('pasaje')}>🚌 Pasajes</button>
        <button className={modo === 'encomienda' ? 'activa' : ''} onClick={() => setModo('encomienda')}>📦 Encomiendas</button>
      </div>
      {modo === 'pasaje' ? (
        <>
          <h3>Busca tu viaje</h3>
          <p>Nuestro asistente te muestra horarios, precios y asientos libres.</p>
          <div className="campos">
            <div className="campo"><label>Origen</label>
              <select value={origen} onChange={e => { const o = e.target.value; setOrigen(o); if (o === destino) setDestino(CIUDADES.find(c => c !== o)!); }}>{CIUDADES.map(c => <option key={c}>{c}</option>)}</select></div>
            <div className="campo"><label>Destino</label>
              <select value={destino} onChange={e => setDestino(e.target.value)}>{CIUDADES.filter(c => c !== origen).map(c => <option key={c}>{c}</option>)}</select></div>
            <div className="campo ancho"><label>Fecha de viaje</label>
              <input type="date" value={fecha} onChange={e => setFecha(e.target.value)} /></div>
          </div>
        </>
      ) : (
        <>
          <h3>Rastrea tu encomienda</h3>
          <p>Escribe el código de tu guía, por ejemplo ENC-10231.</p>
          <div className="campos"><div className="campo ancho"><label>Código de guía</label>
            <input value={codigo} onChange={e => setCodigo(e.target.value)} placeholder="ENC-10231" /></div></div>
        </>
      )}
      <button className="btn btn-primario" onClick={buscar}>{modo === 'pasaje' ? 'Buscar salidas con Wari' : 'Rastrear con Wari'} →</button>
    </div>
  );
}
