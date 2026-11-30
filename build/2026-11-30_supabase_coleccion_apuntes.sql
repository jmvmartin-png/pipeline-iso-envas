-- Pipeline v5 · aplicada el 30/11/2026 en Supabase (proyecto rvuoqfsuswjnyytvitqb), migración «pipeline_v5_coleccion_apuntes».
-- Admite la colección 'apuntes' (novedades de clientes: texto, voz, dibujo, fotos y planos). Cambio aditivo.
alter table public.docs drop constraint if exists docs_col_check;
alter table public.docs add constraint docs_col_check
  check (col = any (array['clients','activities','tasks','files','presupuestos','resumen','notas','apuntes']::text[]));
create index if not exists docs_apuntes_cliente_idx on public.docs ((data->>'clientId')) where col='apuntes';
-- Los adjuntos (audio, fotos, dibujos, planos) van al bucket privado «documentos» con las mismas reglas que el resto.
-- Volver atrás (solo si no hay filas col='apuntes'):
-- drop index if exists docs_apuntes_cliente_idx;
-- alter table public.docs drop constraint docs_col_check;
-- alter table public.docs add constraint docs_col_check check (col = any (array['clients','activities','tasks','files','presupuestos','resumen','notas']::text[]));
