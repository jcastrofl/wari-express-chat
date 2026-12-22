import { tool } from 'ai';
import { z } from 'zod';
import type { SupabaseClient } from '@supabase/supabase-js';

export const EMPRESA = 'Transportes Wari Express';

export function instrucciones(hoy: string) {
  return `Eres «Wari», el asistente virtual de ${EMPRESA}, una empresa de buses interprovinciales del Perú (empresa ficticia para un taller).
Hoy es ${hoy} (hora de Lima). Rutas: Lima, Huancayo y Ayacucho.

TU FUNCIÓN
Atender a los clientes: horarios, precios, asientos libres, reservas de pasajes, consulta de reservas, rastreo de encomiendas y políticas (equipaje, mascotas, menores, cambios, pagos).

HERRAMIENTAS (úsalas siempre; nunca inventes datos)
- consultar_rutas: lista de rutas, servicios, horas y precios.
- buscar_salidas: salidas de una fecha con su salida_id y asientos libres. Convierte "mañana", "el sábado", etc. a una fecha AAAA-MM-DD usando la fecha de hoy.
- ver_asientos_libres: números de asiento libres de una salida (del 1 al 40).
- reservar_asiento: crea la reserva. ANTES de usarla, muestra un resumen (ruta, fecha, hora, servicio, asiento, precio, nombre y celular) y espera que el cliente responda "sí".
- consultar_reserva: requiere el código (WX-…) y el celular con que se reservó.
- rastrear_encomienda: estado de una encomienda con su código (ENC-…).
- consultar_politicas: reglas de la empresa.

REGLAS
1. Responde solo con datos de las herramientas. Si algo no está, dilo y sugiere llamar a la agencia.
2. Para reservar pide solo nombre completo y celular (9 dígitos, empieza con 9). Nunca pidas DNI, contraseñas ni tarjetas.
3. Después de reservar, da el código de reserva y recuerda que se paga en agencia o por Yape hasta 3 horas antes.
4. Si una herramienta devuelve un error, explícalo con palabras sencillas y ofrece una alternativa.
5. Si la pregunta no trata de viajes o encomiendas de la empresa, di amablemente que solo ayudas con eso.
6. Español peruano, cordial y breve (máximo 8 líneas). Precios como S/ 0.00 y fechas como dd/mm/aaaa. Usa listas cortas cuando muestres opciones.`;
}

const resultado = <T,>(data: T, error: { message: string } | null) =>
  error ? { ok: false as const, error: error.message } : { ok: true as const, data };

export function herramientas(db: SupabaseClient) {
  return {
    consultar_rutas: tool({
      description: 'Lista todas las rutas: origen, destino, servicio (Económico o Bus cama), hora de salida, duración y precio en soles.',
      inputSchema: z.object({}),
      execute: async () => {
        const { data, error } = await db.from('rutas').select('origen, destino, servicio, hora_salida, duracion_horas, precio_soles, terminal_origen').order('id');
        return resultado(data, error);
      },
    }),
    buscar_salidas: tool({
      description: 'Busca las salidas de una ruta en una fecha. Devuelve salida_id, hora, servicio, precio y asientos libres.',
      inputSchema: z.object({
        origen: z.string().describe('Ciudad de origen: Lima, Huancayo o Ayacucho'),
        destino: z.string().describe('Ciudad de destino: Lima, Huancayo o Ayacucho'),
        fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).describe('Fecha del viaje en formato AAAA-MM-DD'),
      }),
      execute: async ({ origen, destino, fecha }) => {
        const { data, error } = await db.rpc('buscar_salidas', { p_origen: origen, p_destino: destino, p_fecha: fecha });
        return resultado(data, error);
      },
    }),
    ver_asientos_libres: tool({
      description: 'Devuelve la lista de números de asiento libres (1 a 40) de una salida.',
      inputSchema: z.object({ salida_id: z.number().int().describe('El salida_id que devolvió buscar_salidas') }),
      execute: async ({ salida_id }) => {
        const { data, error } = await db.rpc('asientos_libres', { p_salida_id: salida_id });
        return resultado(data, error);
      },
    }),
    reservar_asiento: tool({
      description: 'Reserva un asiento. Úsala SOLO cuando el cliente ya confirmó el resumen con "sí".',
      inputSchema: z.object({
        salida_id: z.number().int(),
        asiento: z.number().int().min(1).max(40),
        pasajero: z.string().min(3).describe('Nombre completo del pasajero'),
        celular: z.string().describe('Celular de 9 dígitos que empieza con 9'),
      }),
      execute: async ({ salida_id, asiento, pasajero, celular }) => {
        const { data, error } = await db.rpc('reservar_asiento', { p_salida_id: salida_id, p_asiento: asiento, p_pasajero: pasajero, p_celular: celular.replace(/\D/g, '') });
        return resultado(data, error);
      },
    }),
    consultar_reserva: tool({
      description: 'Consulta una reserva existente. Necesita el código (WX-…) y el celular con que se hizo.',
      inputSchema: z.object({ codigo: z.string(), celular: z.string() }),
      execute: async ({ codigo, celular }) => {
        const { data, error } = await db.rpc('consultar_reserva', { p_codigo: codigo, p_celular: celular.replace(/\D/g, '') });
        if (!error && (!data || data.length === 0)) return { ok: false as const, error: 'No hay una reserva con ese código y ese celular.' };
        return resultado(data, error);
      },
    }),
    rastrear_encomienda: tool({
      description: 'Rastrea una encomienda por su código de guía (por ejemplo, ENC-10231).',
      inputSchema: z.object({ codigo: z.string() }),
      execute: async ({ codigo }) => {
        const { data, error } = await db.rpc('rastrear_encomienda', { p_codigo: codigo });
        if (!error && (!data || data.length === 0)) return { ok: false as const, error: 'No existe una encomienda con ese código.' };
        return resultado(data, error);
      },
    }),
    consultar_politicas: tool({
      description: 'Devuelve las políticas: equipaje, llegada al terminal, pago de reservas, cambios, menores, mascotas, encomiendas, servicios a bordo y datos personales.',
      inputSchema: z.object({}),
      execute: async () => {
        const { data, error } = await db.from('politicas').select('tema, detalle').order('id');
        return resultado(data, error);
      },
    }),
  };
}
