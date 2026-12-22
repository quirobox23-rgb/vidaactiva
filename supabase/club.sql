-- Gestión del club (pestaña «Club» del panel): libro de socios, libro de actas,
-- registro de actividades e incidencias y la rutina mensual.
-- El libro de caja no necesita tablas nuevas: sale de pagos y gastos.
--
-- Todo va protegido: solo se puede leer o cambiar entrando con usuario y
-- contraseña (el mismo login del panel /admin). La página pública no ve nada.
-- Ejecutar UNA VEZ en Supabase > SQL Editor. Se puede volver a ejecutar.
-- (Copia desde la primera línea «--», sin la etiqueta «SQL».)

do $$
declare
  tipo_alumno text;
  tipo_sesion text;
begin
  -- Mismo tipo que alumnos.id y sesiones.id (uuid o número).
  select format_type(atttypid, atttypmod) into tipo_alumno
  from pg_attribute where attrelid = 'public.alumnos'::regclass and attname = 'id';
  select format_type(atttypid, atttypmod) into tipo_sesion
  from pg_attribute where attrelid = 'public.sesiones'::regclass and attname = 'id';

  -- A) Libro de socios. Nombre y teléfono vienen de «alumnos»; apellidos, DNI,
  --    correo y dirección, de la ficha (fichas_alumnos).
  execute format($f$
    create table if not exists public.socios (
      id uuid primary key default gen_random_uuid(),
      alumno_id %s not null unique references public.alumnos(id) on delete restrict,
      numero integer,
      fecha_solicitud date,
      fecha_aprobacion date,
      acta_aprobacion text,
      fecha_alta date,
      fecha_baja date,
      motivo_baja text,
      observaciones text,
      creado timestamptz not null default now()
    )
  $f$, tipo_alumno);

  -- D) Registro de actividades e incidencias: una fila por clase (o suelta,
  --    sin clase del calendario).
  execute format($f$
    create table if not exists public.registro_actividades (
      id uuid primary key default gen_random_uuid(),
      sesion_id %s unique references public.sesiones(id) on delete set null,
      fecha date not null,
      actividad text,
      responsable text,
      participantes text,
      incidencia text,
      accidente boolean not null default false,
      parte_seguro boolean not null default false,
      creado timestamptz not null default now()
    )
  $f$, tipo_sesion);
end $$;

-- C) Libro de actas.
create table if not exists public.actas (
  id uuid primary key default gen_random_uuid(),
  numero integer,
  fecha date not null,
  organo text not null default 'Asamblea general',
  tipo text,
  lugar text,
  asistentes text,
  orden_dia text,
  acuerdos text,
  firmada boolean not null default false,
  creado timestamptz not null default now()
);

-- Rutina mensual: qué tareas están hechas cada mes (mes = AAAA-MM).
create table if not exists public.rutina_mensual (
  mes text not null,
  tarea text not null,
  hecha_el timestamptz not null default now(),
  primary key (mes, tarea)
);

-- Solo con sesión iniciada.
do $$
declare
  t text;
begin
  foreach t in array array['socios', 'registro_actividades', 'actas', 'rutina_mensual'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "Panel con sesion iniciada" on public.%I', t);
    execute format(
      'create policy "Panel con sesion iniciada" on public.%I for all to authenticated using (true) with check (true)', t);
  end loop;
end $$;

-- Para comprobar: debe salir 4.
select count(*) as tablas_club from pg_tables
where schemaname = 'public' and tablename in ('socios', 'registro_actividades', 'actas', 'rutina_mensual');
