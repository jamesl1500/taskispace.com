"use client"

import { useState, useEffect, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import type { z } from "zod"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { AlertCircle, Mail, Loader2, CheckCircle } from "lucide-react"
import { passwordResetFormSchema } from "@/forms/auth/schema"

interface User {
  email?: string
}

function VerifyRequiredContent() {
  const searchParams = useSearchParams()
  const emailParam = searchParams.get('email')

  const [user, setUser] = useState<User | null>(null)
  const [hasResent, setHasResent] = useState(false)
  const [resendError, setResendError] = useState<string | null>(null)

  const form = useForm<z.infer<typeof passwordResetFormSchema>>({
    resolver: zodResolver(passwordResetFormSchema),
    defaultValues: { email: emailParam || '' },
  })
  const isResending = form.formState.isSubmitting
  const email = form.watch('email')

  useEffect(() => {
    const getUser = async () => {
      try {
        const { createClient } = await import('@/lib/supabase/client')
        const { data: { session } } = await createClient().auth.getSession()

        if (session?.user) {
          setUser(session.user)
          // Prefer the address from the link; otherwise use the signed-in user's.
          if (session.user.email && !emailParam) {
            form.setValue('email', session.user.email)
          }
        }
      } catch (err) {
        console.error('Error loading session:', err)
      }
    }

    getUser()
  }, [emailParam, form])

  const handleResendEmail = async (values: z.infer<typeof passwordResetFormSchema>) => {
    setResendError(null)

    try {
      const { createClient } = await import('@/lib/supabase/client')
      const { error } = await createClient().auth.resend({ type: 'signup', email: values.email.trim() })

      if (error) {
        setResendError(error.message)
      } else {
        setHasResent(true)
      }
    } catch (error) {
      console.error('Resend error:', error)
      setResendError('We could not resend the verification email. Please try again.')
    }
  }

  const handleSignOut = async () => {
    const { createClient } = await import('@/lib/supabase/client')
    await createClient().auth.signOut()
    window.location.href = '/auth/login'
  }

  const handleGoToLogin = () => {
    window.location.href = '/auth/login'
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="space-y-1 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-paper-deep">
          <AlertCircle className="h-8 w-8 text-signal-deep" />
        </div>
        <CardTitle className="font-display text-2xl">Email verification required</CardTitle>
        <CardDescription>Please verify your email address to continue using Kanbanflo</CardDescription>
      </CardHeader>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleResendEmail)} noValidate>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email address</FormLabel>
                  <FormControl>
                    <Input type="email" autoComplete="email" placeholder="Enter your email address" disabled={isResending} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {resendError && (
              <Alert variant="destructive">
                <AlertDescription>{resendError}</AlertDescription>
              </Alert>
            )}

            {hasResent && (
              <div className="flex items-center justify-center space-x-2 rounded bg-green-50 px-3 py-2 text-green-800">
                <CheckCircle className="h-4 w-4" />
                <span className="text-sm">Verification email sent to {email}!</span>
              </div>
            )}

            <p className="text-center text-sm text-ink-soft">
              Click the verification link in your email to activate your account. If you don&apos;t see the email,
              check your spam folder.
            </p>
          </CardContent>

          <CardFooter className="mt-6 flex flex-col space-y-3">
            <Button type="submit" disabled={isResending || hasResent} variant="outline" className="w-full">
              {isResending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Sending...
                </>
              ) : hasResent ? (
                <>
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Email sent!
                </>
              ) : (
                <>
                  <Mail className="mr-2 h-4 w-4" />
                  {user ? 'Resend verification email' : 'Send verification email'}
                </>
              )}
            </Button>

            {user ? (
              <Button type="button" onClick={handleSignOut} variant="ghost" className="w-full">
                Sign out and use different account
              </Button>
            ) : (
              <Button type="button" onClick={handleGoToLogin} variant="ghost" className="w-full">
                Already have an account? Sign in
              </Button>
            )}
          </CardFooter>
        </form>
      </Form>
    </Card>
  )
}

export default function VerifyRequiredPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <VerifyRequiredContent />
    </Suspense>
  )
}