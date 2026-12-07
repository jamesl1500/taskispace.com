-- The conversation-message trigger cast to a `notification_type` enum that no migration creates.
-- notifications.type is plain text (values match types/notifications.ts), so drop the cast.
-- SECURITY DEFINER so a sender can create notifications for the other members.

CREATE OR REPLACE FUNCTION public.notify_conversation_message()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.notifications (user_id, type, title, message, conversation_id, triggered_by, metadata)
  SELECT
    cm.user_id,
    'conversation_message',
    'New Message',
    COALESCE(sender_profile.display_name, sender_profile.user_name, 'Someone') || ' sent a message in: ' || COALESCE(conversation.title, 'Conversation'),
    NEW.conversation_id,
    NEW.user_id,
    jsonb_build_object(
      'conversation_title', COALESCE(conversation.title, 'Conversation'),
      'sender_name', COALESCE(sender_profile.display_name, sender_profile.user_name, 'Someone'),
      'message_preview', LEFT(NEW.content, 100)
    )
  FROM public.conversation_members cm
  JOIN public.conversations conversation ON conversation.id = NEW.conversation_id
  LEFT JOIN public.profiles sender_profile ON sender_profile.id = NEW.user_id
  WHERE cm.conversation_id = NEW.conversation_id
    AND cm.user_id <> NEW.user_id;

  RETURN NEW;
END;
$$;
