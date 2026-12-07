-- Create a profile for every new auth user.
--
-- The browser can't do this itself: with email confirmation on, signUp() returns no
-- session, so RLS (auth.uid() = id) rejects the insert. A SECURITY DEFINER trigger
-- works regardless of confirmation settings.
--
-- The username is a placeholder derived from the email; onboarding asks the user to
-- pick their real one.

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  base_name text;
  candidate text;
  attempt int := 0;
BEGIN
  base_name := lower(regexp_replace(split_part(coalesce(NEW.email, ''), '@', 1), '[^a-zA-Z0-9_]', '', 'g'));
  IF length(base_name) < 3 THEN
    base_name := 'user_' || substr(replace(NEW.id::text, '-', ''), 1, 8);
  END IF;
  base_name := left(base_name, 24);
  candidate := base_name;

  WHILE EXISTS (SELECT 1 FROM public.profiles WHERE user_name = candidate) LOOP
    attempt := attempt + 1;
    candidate := base_name || '_' || attempt;
    IF attempt > 50 THEN
      candidate := 'user_' || substr(replace(NEW.id::text, '-', ''), 1, 12);
      EXIT;
    END IF;
  END LOOP;

  INSERT INTO public.profiles (id, user_name, display_name)
  VALUES (
    NEW.id,
    candidate,
    coalesce(
      nullif(NEW.raw_user_meta_data ->> 'full_name', ''),
      nullif(NEW.raw_user_meta_data ->> 'name', ''),
      split_part(coalesce(NEW.email, ''), '@', 1)
    )
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Backfill users who signed up before this trigger existed.
INSERT INTO public.profiles (id, user_name, display_name)
SELECT u.id,
       'user_' || substr(replace(u.id::text, '-', ''), 1, 12),
       coalesce(nullif(u.raw_user_meta_data ->> 'full_name', ''), split_part(coalesce(u.email, ''), '@', 1))
FROM auth.users u
WHERE NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = u.id);
