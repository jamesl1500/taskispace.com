import { createClient } from '@/lib/supabase/server'
import { jsonNoStore } from '@/lib/api/response'
import { sendWelcomeEmail } from '@/lib/email/notify'

/**
 * Sends the welcome email once a user finishes onboarding. Safe to call more than
 * once: the email carries an idempotency key per user.
 */
export async function POST() {
  const supabase = await createClient()
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error || !user) return jsonNoStore({ error: 'Unauthorized' }, { status: 401 })
  if (!user.email) return jsonNoStore({ sent: false })

  const { data: profile } = await supabase
    .from('profiles')
    .select('display_name, onboarding_completed')
    .eq('id', user.id)
    .maybeSingle()
  if (!profile?.onboarding_completed) return jsonNoStore({ sent: false })

  const result = await sendWelcomeEmail({ to: user.email, name: profile.display_name, userId: user.id })
  return jsonNoStore({ sent: result.ok })
}
