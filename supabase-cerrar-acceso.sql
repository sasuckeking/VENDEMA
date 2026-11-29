-- Cierra el acceso público a los datos del CRM.
-- ANTES de ejecutarlo: despliega esta versión con SUPABASE_SERVICE_ROLE_KEY en el servidor.
-- Sin esa clave el CRM perdería el acceso a Supabase. También lo perdería cualquier otra
-- integración (por ejemplo n8n) que use la clave anon.
BEGIN;
DO $$
DECLARE t text; p record;
BEGIN
  FOREACH t IN ARRAY ARRAY['usuarios', 'configuracion_sistema', 'catalogo_productos', 'pedidos', 'contactos_whatsapp', 'conversaciones_todolapto', 'recordatorios_seguimiento', 'cerebro_ia_aprendizajes', 'calendario_feriados'] LOOP
    IF to_regclass('public.' || t) IS NOT NULL THEN
      EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
      FOR p IN SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = t LOOP
        EXECUTE format('DROP POLICY %I ON public.%I', p.policyname, t);
      END LOOP;
      EXECUTE format('REVOKE ALL ON public.%I FROM anon, authenticated', t);
    END IF;
  END LOOP;
END $$;
COMMIT;
