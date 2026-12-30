-- Read-only verification in Supabase SQL Editor. No password or key is stored here.
select id, email, email_confirmed_at
from auth.users
where lower(email) = 'admin@kisahberdua.com';

-- Workspace documents are private JSON accessed only through the server API.
select revision, jsonb_array_length(coalesce(data->'workspace', '[]'::jsonb)) as workspace_documents
from public.kb_private_state
where id = 'main';
-- Admin API authorization comes from APP_ADMIN_IDS on the backend,
-- not auth.users.role or editable user_metadata.
