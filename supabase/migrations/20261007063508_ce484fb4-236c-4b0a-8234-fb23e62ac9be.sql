ALTER TABLE public.guests ADD COLUMN slug text;

CREATE OR REPLACE FUNCTION public.slugify_guest(_t text)
RETURNS text LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT COALESCE(NULLIF(trim(both '-' from regexp_replace(lower(_t), '[^a-z0-9]+', '-', 'g')), ''), 'tamu');
$$;

CREATE OR REPLACE FUNCTION public.set_guest_slug()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
DECLARE base text; candidate text; n int := 1;
BEGIN
  IF TG_OP = 'UPDATE' AND NEW.name = OLD.name AND NEW.slug IS NOT NULL THEN RETURN NEW; END IF;
  base := public.slugify_guest(NEW.name);
  candidate := base;
  WHILE EXISTS (SELECT 1 FROM public.guests WHERE invitation_id = NEW.invitation_id AND slug = candidate AND id <> NEW.id) LOOP
    n := n + 1; candidate := base || '-' || n;
  END LOOP;
  NEW.slug := candidate;
  RETURN NEW;
END; $$;
REVOKE EXECUTE ON FUNCTION public.set_guest_slug() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER guests_set_slug BEFORE INSERT OR UPDATE ON public.guests
  FOR EACH ROW EXECUTE FUNCTION public.set_guest_slug();

UPDATE public.guests SET slug = NULL;
UPDATE public.guests SET name = name;
CREATE UNIQUE INDEX guests_invitation_slug_key ON public.guests (invitation_id, slug);

-- Public lookup of a single guest (name only) on a published invitation.
CREATE OR REPLACE FUNCTION public.find_public_guest(_invitation_id uuid, _key text)
RETURNS TABLE (id uuid, name text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT g.id, g.name FROM public.guests g
  JOIN public.invitations i ON i.id = g.invitation_id AND i.status = 'published'
  WHERE g.invitation_id = _invitation_id AND (g.slug = lower(_key) OR g.token = _key)
  LIMIT 1;
$$;
REVOKE EXECUTE ON FUNCTION public.find_public_guest(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.find_public_guest(uuid, text) TO anon, authenticated;