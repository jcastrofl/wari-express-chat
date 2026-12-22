-- =====================================================================
--  Transportes Wari Express (EMPRESA Y DATOS FICTICIOS) · Taller de agentes
--  Pega TODO este archivo en Supabase › SQL Editor › New query › Run.
--  Se puede ejecutar varias veces: borra y vuelve a crear todo.
-- =====================================================================

drop function if exists public.buscar_salidas(text, text, date);
drop function if exists public.asientos_libres(int);
drop function if exists public.reservar_asiento(int, int, text, text);
drop function if exists public.consultar_reserva(text, text);
drop function if exists public.rastrear_encomienda(text);
drop table if exists public.reservas, public.salidas, public.rutas, public.encomiendas, public.politicas cascade;

-- ---------- TABLAS ----------
create table public.rutas (
  id serial primary key,
  origen text not null,
  destino text not null,
  servicio text not null check (servicio in ('Económico', 'Bus cama')),
  hora_salida time not null,
  duracion_horas numeric(4,1) not null,
  precio_soles numeric(8,2) not null,
  terminal_origen text not null
);

create table public.salidas (
  id serial primary key,
  ruta_id int not null references public.rutas(id),
  fecha date not null,
  bus text not null,
  asientos_total int not null default 40,
  unique (ruta_id, fecha)
);

create table public.reservas (
  id serial primary key,
  codigo text not null unique,
  salida_id int not null references public.salidas(id),
  asiento int not null,
  pasajero text not null,
  celular text not null,
  estado text not null default 'Reservada' check (estado in ('Reservada', 'Pagada', 'Anulada')),
  canal text not null default 'Chat web',
  creado timestamptz not null default now()
);
-- un asiento no se puede vender dos veces (salvo que la reserva esté anulada)
create unique index reservas_asiento_unico on public.reservas (salida_id, asiento) where estado <> 'Anulada';

create table public.encomiendas (
  codigo text primary key,
  origen text not null,
  destino text not null,
  remitente text not null,
  destinatario text not null,
  descripcion text not null,
  estado text not null check (estado in ('Recibida en agencia', 'En ruta', 'Lista para recoger', 'Entregada')),
  ubicacion text not null,
  fecha_estimada date not null,
  actualizado timestamptz not null default now()
);

create table public.politicas (
  id serial primary key,
  tema text not null,
  detalle text not null
);

-- ---------- DATOS FICTICIOS ----------
insert into public.rutas (origen, destino, servicio, hora_salida, duracion_horas, precio_soles, terminal_origen) values
 ('Lima', 'Huancayo', 'Económico', '08:00', 7, 45.00, 'Terminal Wari Express La Victoria, Av. 28 de Julio 1450'),
 ('Lima', 'Huancayo', 'Bus cama', '22:30', 7, 70.00, 'Terminal Wari Express La Victoria, Av. 28 de Julio 1450'),
 ('Huancayo', 'Lima', 'Económico', '09:00', 7, 45.00, 'Terminal Wari Express Huancayo, Jr. Ferrocarril 820'),
 ('Huancayo', 'Lima', 'Bus cama', '23:00', 7, 70.00, 'Terminal Wari Express Huancayo, Jr. Ferrocarril 820'),
 ('Lima', 'Ayacucho', 'Económico', '07:30', 9, 60.00, 'Terminal Wari Express La Victoria, Av. 28 de Julio 1450'),
 ('Lima', 'Ayacucho', 'Bus cama', '21:00', 9, 90.00, 'Terminal Wari Express La Victoria, Av. 28 de Julio 1450'),
 ('Ayacucho', 'Lima', 'Bus cama', '20:30', 9, 90.00, 'Terminal Wari Express Ayacucho, Av. Cusco 315'),
 ('Huancayo', 'Ayacucho', 'Económico', '08:30', 8, 50.00, 'Terminal Wari Express Huancayo, Jr. Ferrocarril 820'),
 ('Ayacucho', 'Huancayo', 'Económico', '08:30', 8, 50.00, 'Terminal Wari Express Ayacucho, Av. Cusco 315');

-- salidas diarias desde hoy hasta dentro de 45 días (siempre hay fechas futuras para la demo)
insert into public.salidas (ruta_id, fecha, bus)
select r.id, d::date, 'Bus ' || (100 + r.id)
from public.rutas r
cross join generate_series(current_date, current_date + 45, interval '1 day') d;

-- algunos asientos ya vendidos para que la demo sea realista
insert into public.reservas (codigo, salida_id, asiento, pasajero, celular, estado, canal)
select 'WX-' || lpad(s.id::text, 4, '0') || lpad(a::text, 2, '0'), s.id, a, 'Pasajero de prueba', '900000000', 'Pagada', 'Agencia'
from public.salidas s
cross join generate_series(1, 40) a
where (a * 7 + s.id * 3) % 4 = 0;

insert into public.encomiendas values
 ('ENC-10231', 'Lima', 'Huancayo', 'Rosa Huamán', 'Carlos Rojas', 'Caja mediana: repuestos de computadora', 'Lista para recoger', 'Agencia Huancayo, Jr. Ferrocarril 820', current_date, now()),
 ('ENC-10232', 'Lima', 'Ayacucho', 'Miguel Torres', 'Ana Quispe', 'Sobre con documentos', 'En ruta', 'En ruta: altura de Huaytará', current_date + 1, now()),
 ('ENC-10233', 'Huancayo', 'Lima', 'Lucía Paredes', 'Jorge Salas', 'Saco de papas nativas (20 kg)', 'Recibida en agencia', 'Agencia Huancayo, Jr. Ferrocarril 820', current_date + 1, now()),
 ('ENC-10234', 'Ayacucho', 'Lima', 'Pedro Cárdenas', 'María Flores', 'Caja de artesanía (retablo)', 'Entregada', 'Entregada en Agencia La Victoria', current_date - 2, now() - interval '2 days'),
 ('ENC-10235', 'Lima', 'Huancayo', 'Hugo Vega', 'Silvia Rivera', 'Laptop en caja original', 'En ruta', 'En ruta: altura de La Oroya', current_date, now()),
 ('ENC-10236', 'Huancayo', 'Ayacucho', 'Elena Ccori', 'Raúl Mendoza', 'Caja de medicamentos', 'Recibida en agencia', 'Agencia Huancayo, Jr. Ferrocarril 820', current_date + 2, now());

insert into public.politicas (tema, detalle) values
 ('Equipaje', 'Cada pasajero puede llevar 1 maleta de hasta 20 kg en bodega y 1 mochila de mano de hasta 5 kg. El exceso cuesta S/ 2.00 por kg.'),
 ('Llegada al terminal', 'El pasajero debe llegar 30 minutos antes de la salida con su DNI físico. El embarque cierra 10 minutos antes.'),
 ('Pago de reservas', 'Las reservas hechas por el chat se pagan en la agencia o por Yape al número de la agencia hasta 3 horas antes de la salida. Si no se paga, la reserva se anula y el asiento se libera.'),
 ('Cambios y anulaciones', 'Se puede cambiar la fecha sin costo hasta 24 horas antes de la salida. Con menos de 24 horas se cobra S/ 10.00. Las anulaciones se hacen en la agencia.'),
 ('Menores de edad', 'Los menores de edad viajan con DNI y acompañados de su padre o madre, o con permiso notarial de viaje.'),
 ('Mascotas', 'Solo se aceptan mascotas pequeñas en jaula, en el servicio Económico, con un costo de S/ 15.00. No se aceptan en Bus cama.'),
 ('Encomiendas', 'Las encomiendas se rastrean con el código de guía (por ejemplo, ENC-10231). Para recogerlas, el destinatario presenta su DNI en la agencia de destino. Tiempo de entrega: el mismo día o el siguiente.'),
 ('Servicios a bordo', 'Bus cama: asientos reclinables a 160°, frazada, cena ligera y baño. Económico: asientos semicama y baño.'),
 ('Datos personales', 'Para reservar solo pedimos nombre y celular. El DNI se muestra en el terminal al embarcar. Nunca pedimos contraseñas ni datos de tarjetas por chat.');

-- ---------- FUNCIONES SEGURAS (las únicas puertas del agente a los datos) ----------
create function public.buscar_salidas(p_origen text, p_destino text, p_fecha date)
returns table (salida_id int, fecha date, hora time, servicio text, precio_soles numeric, duracion_horas numeric, terminal text, asientos_libres int)
language sql stable security definer set search_path = public as $$
  select s.id, s.fecha, r.hora_salida, r.servicio, r.precio_soles, r.duracion_horas, r.terminal_origen,
         s.asientos_total - (select count(*)::int from reservas x where x.salida_id = s.id and x.estado <> 'Anulada')
  from salidas s join rutas r on r.id = s.ruta_id
  where lower(r.origen) = lower(trim(p_origen)) and lower(r.destino) = lower(trim(p_destino)) and s.fecha = p_fecha
  order by r.hora_salida;
$$;

create function public.asientos_libres(p_salida_id int)
returns int[]
language sql stable security definer set search_path = public as $$
  select coalesce(array_agg(a order by a), '{}')
  from salidas s cross join generate_series(1, s.asientos_total) a
  where s.id = p_salida_id
    and not exists (select 1 from reservas x where x.salida_id = s.id and x.asiento = a and x.estado <> 'Anulada');
$$;

create function public.reservar_asiento(p_salida_id int, p_asiento int, p_pasajero text, p_celular text)
returns table (codigo text, fecha date, hora time, origen text, destino text, servicio text, asiento int, precio_soles numeric, pasajero text)
language plpgsql security definer set search_path = public as $$
declare v_salida salidas%rowtype; v_codigo text;
begin
  select * into v_salida from salidas where id = p_salida_id;
  if not found then raise exception 'La salida % no existe', p_salida_id; end if;
  if v_salida.fecha < current_date then raise exception 'Esa salida ya pasó'; end if;
  if p_asiento < 1 or p_asiento > v_salida.asientos_total then raise exception 'El asiento debe estar entre 1 y %', v_salida.asientos_total; end if;
  if length(trim(coalesce(p_pasajero, ''))) < 3 then raise exception 'Falta el nombre del pasajero'; end if;
  if p_celular !~ '^9[0-9]{8}$' then raise exception 'El celular debe tener 9 dígitos y empezar con 9'; end if;
  if exists (select 1 from reservas x where x.salida_id = p_salida_id and x.asiento = p_asiento and x.estado <> 'Anulada') then
    raise exception 'El asiento % ya está ocupado', p_asiento;
  end if;
  v_codigo := 'WX-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));
  insert into reservas (codigo, salida_id, asiento, pasajero, celular) values (v_codigo, p_salida_id, p_asiento, trim(p_pasajero), p_celular);
  return query
    select v_codigo, s.fecha, r.hora_salida, r.origen, r.destino, r.servicio, p_asiento, r.precio_soles, trim(p_pasajero)
    from salidas s join rutas r on r.id = s.ruta_id where s.id = p_salida_id;
end;
$$;

-- para ver una reserva se necesita el código Y el celular (así nadie ve reservas ajenas)
create function public.consultar_reserva(p_codigo text, p_celular text)
returns table (codigo text, estado text, fecha date, hora time, origen text, destino text, servicio text, asiento int, precio_soles numeric, pasajero text)
language sql stable security definer set search_path = public as $$
  select x.codigo, x.estado, s.fecha, r.hora_salida, r.origen, r.destino, r.servicio, x.asiento, r.precio_soles, x.pasajero
  from reservas x join salidas s on s.id = x.salida_id join rutas r on r.id = s.ruta_id
  where upper(trim(x.codigo)) = upper(trim(p_codigo)) and x.celular = trim(p_celular);
$$;

-- el rastreo NO devuelve los nombres completos: solo iniciales (protección de datos)
create function public.rastrear_encomienda(p_codigo text)
returns table (codigo text, origen text, destino text, descripcion text, estado text, ubicacion text, fecha_estimada date, destinatario_iniciales text, actualizado timestamptz)
language sql stable security definer set search_path = public as $$
  select e.codigo, e.origen, e.destino, e.descripcion, e.estado, e.ubicacion, e.fecha_estimada,
         (select string_agg(left(w, 1) || '.', ' ') from unnest(string_to_array(e.destinatario, ' ')) w),
         e.actualizado
  from encomiendas e where upper(trim(e.codigo)) = upper(trim(p_codigo));
$$;

-- ---------- SEGURIDAD (RLS) ----------
alter table public.rutas enable row level security;
alter table public.salidas enable row level security;
alter table public.reservas enable row level security;
alter table public.encomiendas enable row level security;
alter table public.politicas enable row level security;

-- información pública: cualquiera puede leerla
create policy "rutas publicas" on public.rutas for select to anon, authenticated using (true);
create policy "salidas publicas" on public.salidas for select to anon, authenticated using (true);
create policy "politicas publicas" on public.politicas for select to anon, authenticated using (true);
-- datos de clientes: SOLO el personal que inicia sesión en /admin
create policy "personal lee reservas" on public.reservas for select to authenticated using (true);
create policy "personal actualiza reservas" on public.reservas for update to authenticated using (true) with check (true);
create policy "personal lee encomiendas" on public.encomiendas for select to authenticated using (true);
create policy "personal actualiza encomiendas" on public.encomiendas for update to authenticated using (true) with check (true);

-- las funciones se ejecutan con permisos propios, pero solo hacen lo que su código permite
revoke all on function public.buscar_salidas(text, text, date), public.asientos_libres(int), public.reservar_asiento(int, int, text, text),
  public.consultar_reserva(text, text), public.rastrear_encomienda(text) from public;
grant execute on function public.buscar_salidas(text, text, date), public.asientos_libres(int), public.reservar_asiento(int, int, text, text),
  public.consultar_reserva(text, text), public.rastrear_encomienda(text) to anon, authenticated;
