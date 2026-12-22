import Chat from '@/components/Chat';
import Buscador from '@/components/Buscador';
import BotonPregunta from '@/components/BotonPregunta';
import { Logo } from '@/components/Logo';
import { supabase, supabaseConfigurado } from '@/lib/supabase';

export const revalidate = 300; // vuelve a leer las rutas de Supabase cada 5 minutos

type Ruta = { id: number; origen: string; destino: string; servicio: string; hora_salida: string; duracion_horas: number; precio_soles: number };

async function leerRutas(): Promise<Ruta[]> {
  if (!supabaseConfigurado) return [];
  const { data } = await supabase().from('rutas').select('id, origen, destino, servicio, hora_salida, duracion_horas, precio_soles').order('id');
  return data ?? [];
}

const SERVICIOS = [
  { icono: '🛏️', titulo: 'Bus cama 160°', texto: 'Asientos reclinables, frazada, cena ligera y baño a bordo en los viajes de noche.' },
  { icono: '📦', titulo: 'Encomiendas', texto: 'Envíos entre Lima, Huancayo y Ayacucho el mismo día o el siguiente, con rastreo por código.' },
  { icono: '📱', titulo: 'Reserva por chat', texto: 'Wari te muestra los asientos libres y separa el tuyo en segundos. Pagas en agencia o por Yape.' },
  { icono: '🛡️', titulo: 'Tus datos, protegidos', texto: 'Solo pedimos nombre y celular. Nunca contraseñas ni tarjetas por chat.' },
];

export default async function Inicio() {
  const rutas = await leerRutas();
  return (
    <>
      <div className="aviso-demo">Empresa y datos ficticios · Demo del taller «Agentes de IA» · Universidad Continental</div>
      <header className="barra">
        <div className="contenedor">
          <a href="#" className="marca"><Logo /> <span>Wari Express<small>Transportes</small></span></a>
          <nav className="menu">
            <a href="#rutas" className="opcional">Rutas</a>
            <a href="#servicios" className="opcional">Servicios</a>
            <a href="/admin">Personal</a>
          </nav>
        </div>
      </header>

      <section className="hero">
        <div className="contenedor hero-grid">
          <div>
            <span className="etiqueta">✨ Nuevo: asistente con inteligencia artificial</span>
            <h1>Viaja por los Andes con quien <em>conoce el camino</em></h1>
            <p className="lead">Lima, Huancayo y Ayacucho todos los días. Pregúntale a Wari, nuestro asistente: horarios, asientos libres, reservas y encomiendas en un solo chat.</p>
            <div className="acciones">
              <BotonPregunta className="btn btn-primario" pregunta="Hola, ¿qué rutas y precios tienen?">Hablar con Wari</BotonPregunta>
              <a className="btn btn-fantasma" href="#rutas">Ver rutas</a>
            </div>
            <div className="datos">
              <div><b>3</b><span>ciudades</span></div>
              <div><b>{rutas.length || 9}</b><span>servicios diarios</span></div>
              <div><b>24/7</b><span>atención por chat</span></div>
            </div>
          </div>
          <Buscador />
        </div>
        <svg className="montanas" viewBox="0 0 1440 190" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 140 L120 80 L210 120 L330 40 L450 110 L560 60 L690 130 L800 70 L930 120 L1060 30 L1180 100 L1300 60 L1440 120 L1440 190 L0 190 Z" fill="#24407a" opacity=".55" />
          <path d="M0 160 L160 110 L300 150 L420 100 L560 150 L720 95 L860 155 L1000 110 L1150 150 L1300 105 L1440 150 L1440 190 L0 190 Z" fill="#fbf6ee" />
        </svg>
      </section>

      <section id="rutas" className="bloque" style={{ paddingTop: 0 }}>
        <div className="contenedor">
          <div className="rutas">
            {(rutas.length ? rutas : []).map(r => (
              <article className="ruta" key={r.id}>
                <div className="tramo">{r.origen}<span className="linea" />{r.destino}</div>
                <div className="meta"><span>Sale {r.hora_salida.slice(0, 5)} · {Number(r.duracion_horas)} h</span>
                  <span className={`chip ${r.servicio === 'Bus cama' ? 'cama' : 'eco'}`}>{r.servicio}</span></div>
                <div className="pie">
                  <div className="precio">S/ {Number(r.precio_soles).toFixed(2)}<small>por persona</small></div>
                  <BotonPregunta pregunta={`¿Qué salidas hay de ${r.origen} a ${r.destino} en ${r.servicio} para mañana?`}>Ver salidas →</BotonPregunta>
                </div>
              </article>
            ))}
            {!rutas.length && (
              <article className="ruta"><div className="tramo">Configura Supabase</div>
                <p style={{ color: 'var(--gris)' }}>Agrega NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY en Vercel y ejecuta supabase/schema.sql para ver las rutas aquí.</p></article>
            )}
          </div>
        </div>
      </section>

      <section id="servicios" className="bloque" style={{ paddingTop: 20 }}>
        <div className="contenedor">
          <div className="titulo-seccion">
            <div><span className="sobre">Por qué viajar con nosotros</span><h2>Más que un pasaje</h2>
              <p>Un servicio pensado para quien viaja seguido por la sierra central: puntualidad, comodidad y un asistente que responde al instante.</p></div>
          </div>
          <div className="servicios">
            {SERVICIOS.map(s => (
              <div className="servicio" key={s.titulo}><div className="icono">{s.icono}</div><h3>{s.titulo}</h3><p>{s.texto}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section className="bloque" style={{ paddingTop: 0 }}>
        <div className="contenedor">
          <div className="banda">
            <div><h2>¿Enviaste una encomienda?</h2><p>Rastréala con su código de guía y entérate dónde está ahora mismo.</p></div>
            <BotonPregunta className="btn btn-claro" pregunta="Quiero rastrear mi encomienda ENC-10231">Probar con ENC-10231 →</BotonPregunta>
          </div>
        </div>
      </section>

      <footer className="pie-web">
        <div className="contenedor">
          <span>© Transportes Wari Express · Empresa ficticia para fines educativos</span>
          <span>Hecho con Next.js · AI SDK · Mistral · Supabase · Vercel</span>
        </div>
      </footer>

      <Chat />
    </>
  );
}
