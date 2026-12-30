-- profiles
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  full_name TEXT,
  email TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own profile" ON public.profiles FOR ALL TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

CREATE OR REPLACE FUNCTION public.update_updated_at_column() RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$ LANGUAGE plpgsql SET search_path = public;

CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS TRIGGER
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, avatar_url)
  VALUES (NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', split_part(NEW.email,'@',1)),
    NEW.email,
    NEW.raw_user_meta_data->>'avatar_url')
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END; $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- invitations
CREATE TABLE public.invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  template_slug TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL DEFAULT 'Undangan Baru',
  groom_name TEXT,
  bride_name TEXT,
  wedding_date TIMESTAMPTZ,
  venue TEXT,
  cover_image TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','archived')),
  content JSONB,
  settings JSONB NOT NULL DEFAULT '{"rsvpEnabled":true,"wishesEnabled":true,"isPrivate":false,"password":null}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  published_at TIMESTAMPTZ
);
CREATE INDEX invitations_user_id_idx ON public.invitations(user_id);
CREATE INDEX invitations_slug_idx ON public.invitations(slug);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.invitations TO authenticated;
GRANT SELECT ON public.invitations TO anon;
GRANT ALL ON public.invitations TO service_role;
ALTER TABLE public.invitations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own invitations" ON public.invitations FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "published invitations are public" ON public.invitations FOR SELECT TO anon, authenticated USING (status = 'published');
CREATE TRIGGER invitations_updated_at BEFORE UPDATE ON public.invitations FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE OR REPLACE FUNCTION public.invitation_is_published(_invitation_id UUID) RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.invitations WHERE id = _invitation_id AND status = 'published');
$$;
CREATE OR REPLACE FUNCTION public.owns_invitation(_invitation_id UUID) RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.invitations WHERE id = _invitation_id AND user_id = auth.uid());
$$;

-- guests
CREATE TABLE public.guests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id UUID NOT NULL REFERENCES public.invitations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  phone TEXT,
  group_name TEXT NOT NULL DEFAULT 'Tamu',
  pax INTEGER NOT NULL DEFAULT 1,
  notes TEXT,
  token TEXT NOT NULL DEFAULT encode(gen_random_bytes(8),'hex'),
  rsvp_status TEXT NOT NULL DEFAULT 'pending' CHECK (rsvp_status IN ('pending','hadir','tidak_hadir')),
  last_activity_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (invitation_id, token)
);
CREATE INDEX guests_invitation_id_idx ON public.guests(invitation_id);
CREATE INDEX guests_rsvp_status_idx ON public.guests(invitation_id, rsvp_status);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.guests TO authenticated;
GRANT ALL ON public.guests TO service_role;
ALTER TABLE public.guests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "owner manages guests" ON public.guests FOR ALL TO authenticated USING (public.owns_invitation(invitation_id)) WITH CHECK (public.owns_invitation(invitation_id));
CREATE TRIGGER guests_updated_at BEFORE UPDATE ON public.guests FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- rsvp responses
CREATE TABLE public.rsvp_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id UUID NOT NULL REFERENCES public.invitations(id) ON DELETE CASCADE,
  guest_id UUID REFERENCES public.guests(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('hadir','tidak_hadir')),
  pax INTEGER NOT NULL DEFAULT 1,
  message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX rsvp_invitation_idx ON public.rsvp_responses(invitation_id, created_at DESC);
CREATE INDEX rsvp_guest_idx ON public.rsvp_responses(guest_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.rsvp_responses TO authenticated;
GRANT INSERT ON public.rsvp_responses TO anon;
GRANT ALL ON public.rsvp_responses TO service_role;
ALTER TABLE public.rsvp_responses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "owner reads rsvp" ON public.rsvp_responses FOR SELECT TO authenticated USING (public.owns_invitation(invitation_id));
CREATE POLICY "owner deletes rsvp" ON public.rsvp_responses FOR DELETE TO authenticated USING (public.owns_invitation(invitation_id));
CREATE POLICY "public submits rsvp" ON public.rsvp_responses FOR INSERT TO anon, authenticated WITH CHECK (public.invitation_is_published(invitation_id));

-- wishes
CREATE TABLE public.wishes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id UUID NOT NULL REFERENCES public.invitations(id) ON DELETE CASCADE,
  guest_id UUID REFERENCES public.guests(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  message TEXT NOT NULL,
  hidden BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX wishes_invitation_idx ON public.wishes(invitation_id, created_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.wishes TO authenticated;
GRANT SELECT, INSERT ON public.wishes TO anon;
GRANT ALL ON public.wishes TO service_role;
ALTER TABLE public.wishes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "owner manages wishes" ON public.wishes FOR ALL TO authenticated USING (public.owns_invitation(invitation_id)) WITH CHECK (public.owns_invitation(invitation_id));
CREATE POLICY "public reads visible wishes" ON public.wishes FOR SELECT TO anon, authenticated USING (hidden = false AND public.invitation_is_published(invitation_id));
CREATE POLICY "public submits wishes" ON public.wishes FOR INSERT TO anon, authenticated WITH CHECK (hidden = false AND public.invitation_is_published(invitation_id));

-- invitation views
CREATE TABLE public.invitation_views (
  id BIGSERIAL PRIMARY KEY,
  invitation_id UUID NOT NULL REFERENCES public.invitations(id) ON DELETE CASCADE,
  referrer TEXT,
  device TEXT,
  browser TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX invitation_views_idx ON public.invitation_views(invitation_id, created_at DESC);
GRANT SELECT ON public.invitation_views TO authenticated;
GRANT INSERT ON public.invitation_views TO anon, authenticated;
GRANT ALL ON public.invitation_views TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.invitation_views_id_seq TO anon, authenticated, service_role;
ALTER TABLE public.invitation_views ENABLE ROW LEVEL SECURITY;
CREATE POLICY "owner reads views" ON public.invitation_views FOR SELECT TO authenticated USING (public.owns_invitation(invitation_id));
CREATE POLICY "public records views" ON public.invitation_views FOR INSERT TO anon, authenticated WITH CHECK (public.invitation_is_published(invitation_id));

-- realtime
ALTER TABLE public.rsvp_responses REPLICA IDENTITY FULL;
ALTER TABLE public.wishes REPLICA IDENTITY FULL;
ALTER TABLE public.invitation_views REPLICA IDENTITY FULL;
ALTER TABLE public.guests REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.rsvp_responses;
ALTER PUBLICATION supabase_realtime ADD TABLE public.wishes;
ALTER PUBLICATION supabase_realtime ADD TABLE public.invitation_views;
ALTER PUBLICATION supabase_realtime ADD TABLE public.guests;