INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('comprovantes', 'comprovantes', false, 10485760,
        ARRAY['image/jpeg','image/png','image/webp','image/heic','application/pdf'])
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Admins leem comprovantes" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'comprovantes' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins enviam comprovantes" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'comprovantes' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins apagam comprovantes" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'comprovantes' AND public.has_role(auth.uid(), 'admin'));
