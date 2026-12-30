REVOKE EXECUTE ON FUNCTION public.find_public_guest(uuid, text) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.find_public_guest(uuid, text) TO service_role;