import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Solo usamos la "publishable key" (clave pública). Los datos de clientes están
// protegidos por RLS: el chat solo puede usar las funciones de supabase/schema.sql.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const supabaseConfigurado = Boolean(url && key);

let cliente: SupabaseClient | null = null;
export function supabase(): SupabaseClient {
  if (!url || !key) throw new Error('Faltan NEXT_PUBLIC_SUPABASE_URL o NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY');
  if (!cliente) cliente = createClient(url, key);
  return cliente;
}
