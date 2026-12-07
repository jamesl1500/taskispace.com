-- Every user gets a notification_preferences row (all defaults on) when their profile is created,
-- so the settings page and the email sender never have to handle a missing row.

CREATE OR REPLACE FUNCTION public.handle_new_profile_preferences()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.notification_preferences (user_id) VALUES (NEW.id) ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_profile_created_preferences ON public.profiles;
CREATE TRIGGER on_profile_created_preferences
  AFTER INSERT ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_profile_preferences();

INSERT INTO public.notification_preferences (user_id)
SELECT p.id FROM public.profiles p
WHERE NOT EXISTS (SELECT 1 FROM public.notification_preferences n WHERE n.user_id = p.id);
