"use client"

import { Suspense } from "react"
import Link from "next/link"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Sparkles } from "lucide-react"
import { SignupForm } from "@/forms/auth/forms"

export default function SignupPage() {

  return (
    <div className="w-full">
      {/* Decorative header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-signal text-ink hover:bg-signal-deep border-2 border-ink rounded-2xl mb-4">
          <Sparkles className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-3xl font-bold font-display text-ink mb-2">
          Join TaskiSpace
        </h1>
        <p className="text-gray-600">
          Create your account and start your productivity journey
        </p>
      </div>

      <Card className="w-full">
        <CardContent>
          <Suspense fallback={null}><SignupForm /></Suspense>
        </CardContent>

        <CardFooter className="flex flex-col space-y-4 px-6 pb-6">
          <div className="text-center text-sm text-gray-600">
            Already have an account?{" "}
            <Link
              href="/auth/login"
              className="text-orbit hover:text-ink hover:underline font-semibold transition-colors"
            >
              Sign in
            </Link>
          </div>
        </CardFooter>
      </Card>
    </div>
  )
}