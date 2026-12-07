-- 1. Let PostgREST embed profiles on tables that only pointed at auth.users.
--    Every auth user has a profile (created by the on_auth_user_created trigger), so
--    adding a foreign key to profiles(id) is safe, and it enables selects such as
--    `user_profile:user_id (display_name, avatar_url)`.

DO $$
DECLARE r record;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    ('posts', 'user_id'),
    ('post_comments', 'user_id'),
    ('post_likes', 'user_id'),
    ('friendships', 'user_id'),
    ('friendships', 'friend_id'),
    ('conversation_members', 'user_id'),
    ('conversation_messages', 'user_id')
  ) AS t(tbl, col)
  LOOP
    IF NOT EXISTS (
      SELECT 1 FROM pg_constraint c
      JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = ANY (c.conkey)
      WHERE c.contype = 'f' AND c.conrelid = format('public.%I', r.tbl)::regclass
        AND c.confrelid = 'public.profiles'::regclass AND a.attname = r.col
    ) THEN
      EXECUTE format(
        'ALTER TABLE public.%I ADD CONSTRAINT %I FOREIGN KEY (%I) REFERENCES public.profiles (id) ON DELETE CASCADE',
        r.tbl, r.tbl || '_' || r.col || '_profile_fkey', r.col
      );
    END IF;
  END LOOP;
END $$;

-- 2. Conversation policies referenced conversation_members from inside conversation_members'
--    own policy, which Postgres rejects as infinite recursion. Use SECURITY DEFINER helpers.

CREATE OR REPLACE FUNCTION public.is_conversation_member(cid uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.conversation_members m WHERE m.conversation_id = cid AND m.user_id = auth.uid());
$$;

CREATE OR REPLACE FUNCTION public.is_conversation_admin(cid uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.conversation_members m
    WHERE m.conversation_id = cid AND m.user_id = auth.uid() AND m.role::text = 'admin'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_conversation_creator(cid uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.conversations c WHERE c.id = cid AND c.created_by = auth.uid());
$$;

GRANT EXECUTE ON FUNCTION public.is_conversation_member(uuid), public.is_conversation_admin(uuid), public.is_conversation_creator(uuid)
  TO authenticated, service_role;

DO $$
DECLARE p record;
BEGIN
  FOR p IN SELECT policyname, tablename FROM pg_policies
    WHERE schemaname = 'public' AND tablename IN ('conversations', 'conversation_members', 'conversation_messages')
  LOOP
    EXECUTE format('DROP POLICY %I ON public.%I', p.policyname, p.tablename);
  END LOOP;
END $$;

ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversation_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversation_messages ENABLE ROW LEVEL SECURITY;

-- conversations
CREATE POLICY conversations_select ON public.conversations FOR SELECT TO authenticated
  USING (created_by = auth.uid() OR public.is_conversation_member(id));
CREATE POLICY conversations_insert ON public.conversations FOR INSERT TO authenticated
  WITH CHECK (created_by = auth.uid());
CREATE POLICY conversations_update ON public.conversations FOR UPDATE TO authenticated
  USING (public.is_conversation_admin(id) OR created_by = auth.uid())
  WITH CHECK (public.is_conversation_admin(id) OR created_by = auth.uid());
CREATE POLICY conversations_delete ON public.conversations FOR DELETE TO authenticated
  USING (public.is_conversation_admin(id) OR created_by = auth.uid());

-- conversation_members: the creator seeds the first members; admins manage afterwards
CREATE POLICY conversation_members_select ON public.conversation_members FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_conversation_member(conversation_id) OR public.is_conversation_creator(conversation_id));
CREATE POLICY conversation_members_insert ON public.conversation_members FOR INSERT TO authenticated
  WITH CHECK (public.is_conversation_creator(conversation_id) OR public.is_conversation_admin(conversation_id));
CREATE POLICY conversation_members_update ON public.conversation_members FOR UPDATE TO authenticated
  USING (public.is_conversation_admin(conversation_id) OR public.is_conversation_creator(conversation_id))
  WITH CHECK (public.is_conversation_admin(conversation_id) OR public.is_conversation_creator(conversation_id));
CREATE POLICY conversation_members_delete ON public.conversation_members FOR DELETE TO authenticated
  USING (user_id = auth.uid() OR public.is_conversation_admin(conversation_id) OR public.is_conversation_creator(conversation_id));

-- conversation_messages
CREATE POLICY conversation_messages_select ON public.conversation_messages FOR SELECT TO authenticated
  USING (public.is_conversation_member(conversation_id));
CREATE POLICY conversation_messages_insert ON public.conversation_messages FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() AND public.is_conversation_member(conversation_id));
CREATE POLICY conversation_messages_update ON public.conversation_messages FOR UPDATE TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY conversation_messages_delete ON public.conversation_messages FOR DELETE TO authenticated
  USING (user_id = auth.uid() OR public.is_conversation_admin(conversation_id));

NOTIFY pgrst, 'reload schema';
