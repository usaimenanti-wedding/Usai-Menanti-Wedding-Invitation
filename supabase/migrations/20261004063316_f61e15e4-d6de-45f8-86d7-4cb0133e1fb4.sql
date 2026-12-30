CREATE POLICY "users upload own media" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'invitation-media' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "users read own media" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'invitation-media' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "users delete own media" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'invitation-media' AND (storage.foldername(name))[1] = auth.uid()::text);

-- Users cannot switch the template of an existing invitation.
CREATE OR REPLACE FUNCTION public.lock_invitation_template()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.template_slug IS DISTINCT FROM OLD.template_slug THEN
    RAISE EXCEPTION 'Template undangan tidak dapat diubah';
  END IF;
  RETURN NEW;
END; $$;
REVOKE EXECUTE ON FUNCTION public.lock_invitation_template() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER invitations_lock_template BEFORE UPDATE ON public.invitations
  FOR EACH ROW EXECUTE FUNCTION public.lock_invitation_template();