CREATE OR REPLACE FUNCTION public.invitation_is_published(_invitation_id UUID) RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.invitations WHERE id = _invitation_id AND status = 'published');
$$;
CREATE OR REPLACE FUNCTION public.owns_invitation(_invitation_id UUID) RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.invitations WHERE id = _invitation_id AND user_id = auth.uid());
$$;
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.update_updated_at_column() FROM PUBLIC, anon, authenticated;