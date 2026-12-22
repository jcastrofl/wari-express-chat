import { mistral } from '@ai-sdk/mistral';
import { google } from '@ai-sdk/google';

// El "cerebro" del agente. Por defecto: Mistral (variable MISTRAL_API_KEY).
// Si no hay clave de Mistral pero sí de Gemini (GOOGLE_GENERATIVE_AI_API_KEY), usa Gemini.
// Para cambiar de modelo, edita MODEL_ID en Vercel (por ejemplo, mistral-medium-latest).
export function modelo() {
  if (process.env.MISTRAL_API_KEY) return mistral(process.env.MODEL_ID || 'mistral-small-latest');
  if (process.env.GOOGLE_GENERATIVE_AI_API_KEY) return google(process.env.MODEL_ID || 'gemini-3.5-flash-lite');
  throw new Error('Falta MISTRAL_API_KEY (o GOOGLE_GENERATIVE_AI_API_KEY) en las variables de entorno');
}
