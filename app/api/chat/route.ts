import { streamText, convertToModelMessages, createUIMessageStreamResponse, toUIMessageStream, isStepCount, type UIMessage } from 'ai';
import { modelo } from '@/lib/model';
import { supabase } from '@/lib/supabase';
import { instrucciones, herramientas } from '@/lib/agente';

export const maxDuration = 30;

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json();

  // Cuidado de costos: solo los últimos 16 mensajes y textos de hasta 600 caracteres.
  const recientes = messages.slice(-16);
  const ultimo = recientes.at(-1);
  const texto = ultimo?.parts.map(p => (p.type === 'text' ? p.text : '')).join('') ?? '';
  if (texto.length > 600) return new Response('Mensaje demasiado largo', { status: 400 });

  const hoy = new Intl.DateTimeFormat('es-PE', { timeZone: 'America/Lima', weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date());

  const iso = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima' }).format(new Date());

  const result = streamText({
    model: modelo(),
    instructions: instrucciones(`${hoy} (${iso})`),
    messages: await convertToModelMessages(recientes),
    tools: herramientas(supabase()),
    stopWhen: isStepCount(6),
    maxOutputTokens: 700,
  });

  return createUIMessageStreamResponse({ stream: toUIMessageStream({ stream: result.stream }) });
}
