# Wari Express · Chat agéntico (caso demo)

Asistente de IA para una empresa **ficticia** de buses (Lima, Huancayo y Ayacucho).
Responde horarios y precios, muestra asientos libres, **reserva** un asiento, consulta
una reserva y **rastrea encomiendas**. El personal tiene un panel en `/admin`.

Hecho para el taller *Agentes de IA* (Universidad Continental). Todos los datos son ficticios.

## Piezas

| Pieza | Para qué |
|---|---|
| **GitHub** | Guarda el código |
| **Vercel** | Publica la web y ejecuta el agente (`app/api/chat/route.ts`) |
| **Mistral** (`mistral-small-latest`) | El modelo de lenguaje del agente |
| **Supabase** | Base de datos Postgres: rutas, salidas, reservas, encomiendas y políticas |
| **AI SDK** | Une el modelo con las 7 herramientas (`lib/agente.ts`) |

## Puesta en marcha (resumen)

1. **Supabase:** crea un proyecto, abre *SQL Editor*, pega `supabase/schema.sql` y pulsa *Run*.
2. **Claves:** copia la *Project URL* y la *Publishable key* (`sb_publishable_…`). Crea una API key en la consola de Mistral.
3. **GitHub:** sube esta carpeta a un repositorio (sin `node_modules` ni `.env`).
4. **Vercel:** *Add New › Project*, importa el repositorio y agrega las variables de `.env.example`. Pulsa *Deploy*.
5. **Personal:** en Supabase › *Authentication › Users › Add user* crea el usuario del panel y desactiva *Allow new users to sign up*.

La guía paso a paso (Word/PDF) está en el kit.

## Probar en tu PC (opcional)

```bash
npm install
cp .env.example .env.local   # y completa las claves
npm run dev                   # http://localhost:3000
```

## Seguridad

- El navegador solo conoce la **publishable key**. Las tablas `reservas` y `encomiendas` están cerradas con RLS:
  el chat solo puede usar las funciones de `schema.sql`, que validan cada dato.
- Para ver una reserva se pide **código + celular**. El rastreo de encomiendas solo muestra iniciales.
- Nunca subas `.env.local` ni pegues tus claves en el código o en capturas.
- Pon un **límite de gasto** a tu clave de Mistral: el chat es público.

## Aplicarlo a tu caso

Cambia `supabase/schema.sql` (tus tablas y funciones), `lib/agente.ts` (instrucciones y herramientas)
y los textos de `app/page.tsx`. El resto se reutiliza tal cual.
