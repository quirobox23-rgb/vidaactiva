-- Cerrar los datos: solo se puede leer o cambiar alumnos, pagos, gastos, etc.
-- entrando con usuario y contraseña (el mismo login del panel /admin).
-- La página pública de reservas sigue funcionando: solo puede ver las clases,
-- los nombres de quien se ha apuntado y reservar o anular.
--
-- Ejecutar UNA VEZ en Supabase > SQL Editor, DESPUÉS de publicar la versión
-- de la app que lo usa. Se puede volver a ejecutar sin problema.

-- 1) Todas las tablas: RLS activado y acceso total solo con sesión iniciada.
do $$
declare
  t text;
  p record;
begin
  -- Quitar TODAS las reglas antiguas (p. ej. «Enable read access for all users»
  -- creadas desde el panel de Supabase), que dejaban leer sin sesión.
  for p in select tablename, policyname from pg_policies where schemaname = 'public' loop
    execute format('drop policy %I on public.%I', p.policyname, p.tablename);
  end loop;

  for t in select tablename from pg_tables where schemaname = 'public' and tablename <> 'claves_privadas' loop
    execute format('alter table public.%I enable row level security', t);
    execute format(
      'create policy "Panel con sesion iniciada" on public.%I for all to authenticated using (true) with check (true)', t);
  end loop;
end $$;

-- 2) Lo que la página pública de reservas puede hacer sin sesión.
--    Clases y actividades: solo leer.
drop policy if exists "Publico ve clases" on public.sesiones;
create policy "Publico ve clases" on public.sesiones for select to anon using (true);
drop policy if exists "Publico ve actividades" on public.actividades;
create policy "Publico ve actividades" on public.actividades for select to anon using (true);

--    Reservas: ver, crear y anular (no llevan datos personales, solo ids).
drop policy if exists "Publico ve reservas" on public.reservas;
create policy "Publico ve reservas" on public.reservas for select to anon using (true);
drop policy if exists "Publico reserva" on public.reservas;
create policy "Publico reserva" on public.reservas for insert to anon with check (true);
drop policy if exists "Publico anula o reactiva" on public.reservas;
create policy "Publico anula o reactiva" on public.reservas for update to anon using (true) with check (true);

--    Alumnos, pagos, gastos y fichas: NADA sin sesión (no hay política para anon).

-- 3) Lista pública de apuntados: solo nombre (sin teléfono).
create or replace view public.vista_reservas_publica as
  select r.id, r.sesion_id, r.alumno_id, r.estado, r.fecha_reserva, a.nombre as alumno_nombre
  from public.reservas r
  left join public.alumnos a on a.id = r.alumno_id;
grant select on public.vista_reservas_publica to anon, authenticated;

-- La vista completa de reservas (la del panel) ya no se ve sin sesión.
do $$
begin
  if to_regclass('public.vista_reservas') is not null then
    execute 'revoke select on public.vista_reservas from anon';
  end if;
end $$;

-- 4) Reservar sin ver la lista de alumnos: busca a la persona por teléfono
--    (últimas 9 cifras) o por nombre; si no existe, la crea con origen 'reserva'.
create or replace function public.identificar_alumno(p_nombre text, p_telefono text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_nombre text := regexp_replace(trim(coalesce(p_nombre, '')), '\s+', ' ', 'g');
  v_tel text := nullif(trim(coalesce(p_telefono, '')), '');
  v_dig text := regexp_replace(coalesce(p_telefono, ''), '\D', '', 'g');
  v_norm text;
  v_id public.alumnos.id%type;
  v_nom text;
  v_tel_ex text;
begin
  if v_nombre = '' then
    raise exception 'nombre vacio';
  end if;
  v_dig := case when length(v_dig) >= 9 then right(v_dig, 9) else '' end;
  v_norm := trim(regexp_replace(lower(translate(regexp_replace(v_nombre, '[.,]', ' ', 'g'),
    'ÁÀÄÂÉÈËÊÍÌÏÎÓÒÖÔÚÙÜÛÇÑáàäâéèëêíìïîóòöôúùüûçñ', 'AAAAEEEEIIIIOOOOUUUUCNaaaaeeeeiiiioooouuuucn')), '\s+', ' ', 'g'));

  -- Primero por teléfono; si hay varios, el dado de alta a mano.
  if v_dig <> '' then
    select id, nombre, telefono into v_id, v_nom, v_tel_ex from alumnos
      where right(regexp_replace(coalesce(telefono, ''), '\D', '', 'g'), 9) = v_dig
        and length(regexp_replace(coalesce(telefono, ''), '\D', '', 'g')) >= 9
      order by (origen is null or origen = 'manual') desc
      limit 1;
  end if;

  -- Luego por nombre (sin mayúsculas, acentos ni espacios de más).
  if v_id is null then
    select id, nombre, telefono into v_id, v_nom, v_tel_ex from alumnos
      where trim(regexp_replace(lower(translate(regexp_replace(nombre, '[.,]', ' ', 'g'),
        'ÁÀÄÂÉÈËÊÍÌÏÎÓÒÖÔÚÙÜÛÇÑáàäâéèëêíìïîóòöôúùüûçñ', 'AAAAEEEEIIIIOOOOUUUUCNaaaaeeeeiiiioooouuuucn')), '\s+', ' ', 'g')) = v_norm
      order by (origen is null or origen = 'manual') desc
      limit 1;
  end if;

  if v_id is not null then
    if v_tel_ex is null and v_tel is not null then
      update alumnos set telefono = v_tel where id = v_id;
    end if;
    return json_build_object('id', v_id, 'nombre', v_nom);
  end if;

  insert into alumnos (nombre, telefono, origen) values (v_nombre, v_tel, 'reserva')
    returning id, nombre into v_id, v_nom;
  return json_build_object('id', v_id, 'nombre', v_nom);
end $$;

revoke all on function public.identificar_alumno(text, text) from public;
grant execute on function public.identificar_alumno(text, text) to anon, authenticated;
