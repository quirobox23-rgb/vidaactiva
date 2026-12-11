-- Candado de Finanzas: una clave aparte, elegida por ti, para abrir la página Finanzas.
-- Se guarda cifrada (bcrypt): ni siquiera en Supabase se puede leer la clave.
-- Ejecutar una vez en Supabase › SQL Editor › Run. Se puede volver a ejecutar sin problema.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.claves_privadas (
  nombre text primary key,
  hash text not null,
  actualizada timestamptz not null default now()
);

-- Nadie puede leer la tabla directamente (ni con sesión): solo las funciones de abajo.
alter table public.claves_privadas enable row level security;
revoke all on public.claves_privadas from anon, authenticated;

-- ¿Ya hay clave puesta?
create or replace function public.hay_clave_finanzas()
returns boolean
language sql
security definer
set search_path = public, extensions
as $$
  select auth.uid() is not null
     and exists (select 1 from public.claves_privadas where nombre = 'finanzas');
$$;

-- ¿Es correcta la clave?
create or replace function public.comprobar_clave_finanzas(p_clave text)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_hash text;
begin
  if auth.uid() is null then
    return false;
  end if;
  select hash into v_hash from public.claves_privadas where nombre = 'finanzas';
  if v_hash is null then
    return false;
  end if;
  perform pg_sleep(0.5); -- frena a quien intente adivinarla probando muchas
  return v_hash = extensions.crypt(coalesce(p_clave, ''), v_hash);
end;
$$;

-- Poner la clave la primera vez, o cambiarla (pide la actual).
create or replace function public.poner_clave_finanzas(p_actual text, p_nueva text)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_hash text;
begin
  if auth.uid() is null or length(coalesce(p_nueva, '')) < 4 then
    return false;
  end if;
  select hash into v_hash from public.claves_privadas where nombre = 'finanzas';
  if v_hash is not null and v_hash <> extensions.crypt(coalesce(p_actual, ''), v_hash) then
    return false;
  end if;
  insert into public.claves_privadas (nombre, hash, actualizada)
  values ('finanzas', extensions.crypt(p_nueva, extensions.gen_salt('bf')), now())
  on conflict (nombre) do update set hash = excluded.hash, actualizada = now();
  return true;
end;
$$;

revoke all on function public.hay_clave_finanzas() from public, anon;
revoke all on function public.comprobar_clave_finanzas(text) from public, anon;
revoke all on function public.poner_clave_finanzas(text, text) from public, anon;
grant execute on function public.hay_clave_finanzas() to authenticated;
grant execute on function public.comprobar_clave_finanzas(text) to authenticated;
grant execute on function public.poner_clave_finanzas(text, text) to authenticated;

-- Si algún día olvidas la clave, ejecuta esto y Finanzas te pedirá crear una nueva:
-- delete from public.claves_privadas where nombre = 'finanzas';
