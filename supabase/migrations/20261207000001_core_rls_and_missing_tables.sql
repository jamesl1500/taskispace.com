-- Core access rules (RLS) and the tables the app uses that no earlier migration created.
--
-- Before this, workspaces, lists, tasks and friends had RLS switched on with no
-- policies, so every write was denied. Access model:
--   * the workspace owner can do everything in their workspace
--   * workspace members can read it; members with a write role (anything except
--     viewer/observer) can create and edit lists and tasks
--   * list members get access to that list even outside the workspace

-- ---------------------------------------------------------------------------
-- Missing tables
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.workspace_invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  invited_by uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  email text NOT NULL,
  token text NOT NULL UNIQUE,
  role text NOT NULL DEFAULT 'member',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'expired', 'revoked')),
  expires_at timestamptz NOT NULL,
  accepted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_workspace_invitations_workspace ON public.workspace_invitations (workspace_id);
CREATE INDEX IF NOT EXISTS idx_workspace_invitations_email ON public.workspace_invitations (lower(email));

CREATE TABLE IF NOT EXISTS public.task_todos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id uuid NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
  assignee_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  todo_name text NOT NULL,
  todo_position integer NOT NULL DEFAULT 0,
  todo_completed boolean NOT NULL DEFAULT false,
  todo_duedate date,
  todo_priority text CHECK (todo_priority IN ('low', 'medium', 'high')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_task_todos_task ON public.task_todos (task_id);

CREATE TABLE IF NOT EXISTS public.nudges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  from_user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  to_user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  task_id uuid REFERENCES public.tasks(id) ON DELETE SET NULL,
  message text CHECK (message IS NULL OR char_length(message) <= 500),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_nudges_to_user ON public.nudges (to_user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type text NOT NULL,
  title text NOT NULL,
  message text NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}',
  read boolean NOT NULL DEFAULT false,
  task_id uuid REFERENCES public.tasks(id) ON DELETE SET NULL,
  workspace_id uuid REFERENCES public.workspaces(id) ON DELETE SET NULL,
  list_id uuid REFERENCES public.lists(id) ON DELETE SET NULL,
  conversation_id uuid REFERENCES public.conversations(id) ON DELETE SET NULL,
  triggered_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications (user_id, read, created_at DESC);

CREATE TABLE IF NOT EXISTS public.notification_preferences (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email_notifications boolean NOT NULL DEFAULT true,
  push_notifications boolean NOT NULL DEFAULT true,
  task_assignments boolean NOT NULL DEFAULT true,
  task_comments boolean NOT NULL DEFAULT true,
  task_due_reminders boolean NOT NULL DEFAULT true,
  workspace_invitations boolean NOT NULL DEFAULT true,
  list_sharing boolean NOT NULL DEFAULT true,
  conversation_messages boolean NOT NULL DEFAULT true,
  mentions boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- Helper functions. SECURITY DEFINER so policies can look across tables without
-- triggering each other's RLS (which would recurse).
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.is_workspace_owner(ws uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.workspaces w WHERE w.id = ws AND w.owner_id = auth.uid());
$$;

CREATE OR REPLACE FUNCTION public.is_workspace_member(ws uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.is_workspace_owner(ws)
      OR EXISTS (SELECT 1 FROM public.workspace_members m WHERE m.workspace_id = ws AND m.user_id = auth.uid());
$$;

CREATE OR REPLACE FUNCTION public.can_write_workspace(ws uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.is_workspace_owner(ws)
      OR EXISTS (
        SELECT 1 FROM public.workspace_members m
        WHERE m.workspace_id = ws AND m.user_id = auth.uid()
          AND coalesce(m.role, 'editor') NOT IN ('viewer', 'observer')
      );
$$;

CREATE OR REPLACE FUNCTION public.has_pending_invite(ws uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.workspace_invitations i
    WHERE i.workspace_id = ws AND i.status = 'pending' AND i.expires_at > now()
      AND lower(i.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

CREATE OR REPLACE FUNCTION public.list_workspace(l uuid)
RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT workspace_id FROM public.lists WHERE id = l;
$$;

CREATE OR REPLACE FUNCTION public.task_list(t uuid)
RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT list_id FROM public.tasks WHERE id = t;
$$;

CREATE OR REPLACE FUNCTION public.can_access_list(l uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.is_workspace_member(public.list_workspace(l))
      OR EXISTS (SELECT 1 FROM public.list_members lm WHERE lm.list_id = l AND lm.user_id = auth.uid());
$$;

CREATE OR REPLACE FUNCTION public.can_write_list(l uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.can_write_workspace(public.list_workspace(l))
      OR EXISTS (
        SELECT 1 FROM public.list_members lm
        WHERE lm.list_id = l AND lm.user_id = auth.uid() AND lm.role IN ('editor', 'admin', 'owner')
      );
$$;

GRANT EXECUTE ON FUNCTION
  public.is_workspace_owner(uuid), public.is_workspace_member(uuid), public.can_write_workspace(uuid),
  public.has_pending_invite(uuid), public.list_workspace(uuid), public.task_list(uuid),
  public.can_access_list(uuid), public.can_write_list(uuid)
TO authenticated, service_role;

-- ---------------------------------------------------------------------------
-- Start from a clean slate on the tables we define here, so the result doesn't
-- depend on whatever policies a previous database happened to have.
-- ---------------------------------------------------------------------------

DO $$
DECLARE p record;
BEGIN
  FOR p IN
    SELECT policyname, tablename FROM pg_policies
    WHERE schemaname = 'public' AND tablename IN (
      'workspaces', 'workspace_members', 'workspace_invitations', 'lists', 'list_members',
      'tasks', 'subtasks', 'tags', 'task_tags', 'task_comments', 'task_collaborators',
      'task_activity', 'task_todos', 'activity', 'nudges', 'notifications', 'notification_preferences'
    )
  LOOP
    EXECUTE format('DROP POLICY %I ON public.%I', p.policyname, p.tablename);
  END LOOP;
END $$;

ALTER TABLE public.workspace_invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_todos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nudges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_activity ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_collaborators ENABLE ROW LEVEL SECURITY;

-- workspaces ----------------------------------------------------------------
CREATE POLICY workspaces_select ON public.workspaces FOR SELECT TO authenticated
  USING (owner_id = auth.uid() OR public.is_workspace_member(id));
CREATE POLICY workspaces_insert ON public.workspaces FOR INSERT TO authenticated
  WITH CHECK (owner_id = auth.uid());
CREATE POLICY workspaces_update ON public.workspaces FOR UPDATE TO authenticated
  USING (owner_id = auth.uid()) WITH CHECK (owner_id = auth.uid());
CREATE POLICY workspaces_delete ON public.workspaces FOR DELETE TO authenticated
  USING (owner_id = auth.uid());

-- workspace_members ---------------------------------------------------------
CREATE POLICY workspace_members_select ON public.workspace_members FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_workspace_member(workspace_id));
CREATE POLICY workspace_members_insert ON public.workspace_members FOR INSERT TO authenticated
  WITH CHECK (
    public.is_workspace_owner(workspace_id)
    OR (user_id = auth.uid() AND public.has_pending_invite(workspace_id))
  );
CREATE POLICY workspace_members_update ON public.workspace_members FOR UPDATE TO authenticated
  USING (public.is_workspace_owner(workspace_id)) WITH CHECK (public.is_workspace_owner(workspace_id));
CREATE POLICY workspace_members_delete ON public.workspace_members FOR DELETE TO authenticated
  USING (public.is_workspace_owner(workspace_id) OR user_id = auth.uid());

-- workspace_invitations -----------------------------------------------------
CREATE POLICY workspace_invitations_select ON public.workspace_invitations FOR SELECT TO authenticated
  USING (public.is_workspace_owner(workspace_id) OR lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));
CREATE POLICY workspace_invitations_insert ON public.workspace_invitations FOR INSERT TO authenticated
  WITH CHECK (public.is_workspace_owner(workspace_id) AND invited_by = auth.uid());
CREATE POLICY workspace_invitations_update ON public.workspace_invitations FOR UPDATE TO authenticated
  USING (public.is_workspace_owner(workspace_id) OR lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')))
  WITH CHECK (public.is_workspace_owner(workspace_id) OR lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));
CREATE POLICY workspace_invitations_delete ON public.workspace_invitations FOR DELETE TO authenticated
  USING (public.is_workspace_owner(workspace_id));

-- lists ---------------------------------------------------------------------
CREATE POLICY lists_select ON public.lists FOR SELECT TO authenticated
  USING (created_by = auth.uid() OR public.can_access_list(id));
CREATE POLICY lists_insert ON public.lists FOR INSERT TO authenticated
  WITH CHECK (created_by = auth.uid() AND public.can_write_workspace(workspace_id));
CREATE POLICY lists_update ON public.lists FOR UPDATE TO authenticated
  USING (public.can_write_workspace(workspace_id)) WITH CHECK (public.can_write_workspace(workspace_id));
CREATE POLICY lists_delete ON public.lists FOR DELETE TO authenticated
  USING (created_by = auth.uid() OR public.is_workspace_owner(workspace_id));

-- list_members --------------------------------------------------------------
CREATE POLICY list_members_select ON public.list_members FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.can_access_list(list_id));
CREATE POLICY list_members_insert ON public.list_members FOR INSERT TO authenticated
  WITH CHECK (
    public.can_write_workspace(public.list_workspace(list_id))
    OR (user_id = auth.uid() AND public.is_workspace_member(public.list_workspace(list_id)))
  );
CREATE POLICY list_members_update ON public.list_members FOR UPDATE TO authenticated
  USING (public.is_workspace_owner(public.list_workspace(list_id)))
  WITH CHECK (public.is_workspace_owner(public.list_workspace(list_id)));
CREATE POLICY list_members_delete ON public.list_members FOR DELETE TO authenticated
  USING (public.is_workspace_owner(public.list_workspace(list_id)) OR user_id = auth.uid());

-- tasks ---------------------------------------------------------------------
CREATE POLICY tasks_select ON public.tasks FOR SELECT TO authenticated
  USING (created_by = auth.uid() OR assignee = auth.uid() OR public.can_access_list(list_id));
CREATE POLICY tasks_insert ON public.tasks FOR INSERT TO authenticated
  WITH CHECK (created_by = auth.uid() AND public.can_write_list(list_id));
CREATE POLICY tasks_update ON public.tasks FOR UPDATE TO authenticated
  USING (public.can_write_list(list_id) OR assignee = auth.uid())
  WITH CHECK (public.can_write_list(list_id) OR assignee = auth.uid());
CREATE POLICY tasks_delete ON public.tasks FOR DELETE TO authenticated
  USING (public.can_write_list(list_id));

-- task children: readable by anyone who can see the task, writable by anyone who can edit it
CREATE POLICY subtasks_select ON public.subtasks FOR SELECT TO authenticated
  USING (public.can_access_list(public.task_list(task_id)));
CREATE POLICY subtasks_write ON public.subtasks FOR ALL TO authenticated
  USING (public.can_write_list(public.task_list(task_id)))
  WITH CHECK (public.can_write_list(public.task_list(task_id)));

CREATE POLICY task_todos_select ON public.task_todos FOR SELECT TO authenticated
  USING (public.can_access_list(public.task_list(task_id)));
CREATE POLICY task_todos_write ON public.task_todos FOR ALL TO authenticated
  USING (public.can_write_list(public.task_list(task_id)))
  WITH CHECK (public.can_write_list(public.task_list(task_id)));

CREATE POLICY task_tags_select ON public.task_tags FOR SELECT TO authenticated
  USING (public.can_access_list(public.task_list(task_id)));
CREATE POLICY task_tags_write ON public.task_tags FOR ALL TO authenticated
  USING (public.can_write_list(public.task_list(task_id)))
  WITH CHECK (public.can_write_list(public.task_list(task_id)));

CREATE POLICY task_collaborators_select ON public.task_collaborators FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.can_access_list(public.task_list(task_id)));
CREATE POLICY task_collaborators_insert ON public.task_collaborators FOR INSERT TO authenticated
  WITH CHECK (added_by = auth.uid() AND public.can_write_list(public.task_list(task_id)));
CREATE POLICY task_collaborators_update ON public.task_collaborators FOR UPDATE TO authenticated
  USING (public.can_write_list(public.task_list(task_id)))
  WITH CHECK (public.can_write_list(public.task_list(task_id)));
CREATE POLICY task_collaborators_delete ON public.task_collaborators FOR DELETE TO authenticated
  USING (user_id = auth.uid() OR public.can_write_list(public.task_list(task_id)));

CREATE POLICY task_comments_select ON public.task_comments FOR SELECT TO authenticated
  USING (public.can_access_list(public.task_list(task_id)));
CREATE POLICY task_comments_insert ON public.task_comments FOR INSERT TO authenticated
  WITH CHECK (author = auth.uid() AND public.can_access_list(public.task_list(task_id)));
CREATE POLICY task_comments_update ON public.task_comments FOR UPDATE TO authenticated
  USING (author = auth.uid()) WITH CHECK (author = auth.uid());
CREATE POLICY task_comments_delete ON public.task_comments FOR DELETE TO authenticated
  USING (author = auth.uid() OR public.can_write_list(public.task_list(task_id)));

-- tags ----------------------------------------------------------------------
CREATE POLICY tags_select ON public.tags FOR SELECT TO authenticated
  USING (public.is_workspace_member(workspace_id));
CREATE POLICY tags_write ON public.tags FOR ALL TO authenticated
  USING (public.can_write_workspace(workspace_id)) WITH CHECK (public.can_write_workspace(workspace_id));

-- activity feeds -------------------------------------------------------------
CREATE POLICY activity_select ON public.activity FOR SELECT TO authenticated
  USING (
    actor = auth.uid()
    OR (list_id IS NOT NULL AND public.can_access_list(list_id))
    OR (task_id IS NOT NULL AND public.can_access_list(public.task_list(task_id)))
  );
CREATE POLICY activity_insert ON public.activity FOR INSERT TO authenticated
  WITH CHECK (actor = auth.uid());

CREATE POLICY task_activity_select ON public.task_activity FOR SELECT TO authenticated
  USING (actor = auth.uid() OR public.can_access_list(public.task_list(task_id)));
CREATE POLICY task_activity_insert ON public.task_activity FOR INSERT TO authenticated
  WITH CHECK (actor = auth.uid() AND public.can_access_list(public.task_list(task_id)));

-- nudges --------------------------------------------------------------------
CREATE POLICY nudges_select ON public.nudges FOR SELECT TO authenticated
  USING (from_user_id = auth.uid() OR to_user_id = auth.uid());
CREATE POLICY nudges_insert ON public.nudges FOR INSERT TO authenticated
  WITH CHECK (from_user_id = auth.uid());
CREATE POLICY nudges_delete ON public.nudges FOR DELETE TO authenticated
  USING (from_user_id = auth.uid() OR to_user_id = auth.uid());

-- notifications ---------------------------------------------------------------
CREATE POLICY notifications_select ON public.notifications FOR SELECT TO authenticated
  USING (user_id = auth.uid());
CREATE POLICY notifications_insert ON public.notifications FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() OR triggered_by = auth.uid());
CREATE POLICY notifications_update ON public.notifications FOR UPDATE TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY notifications_delete ON public.notifications FOR DELETE TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY notification_preferences_all ON public.notification_preferences FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
