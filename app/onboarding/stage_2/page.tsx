'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { OnboardingShell } from '@/components/onboarding/OnboardingShell'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { onboardingWorkspaceSchema, type OnboardingWorkspaceValues } from '@/forms/onboarding/schema'
import { Textarea } from '@/components/ui/textarea'
import { Briefcase, Loader2, ArrowRight, ArrowLeft } from 'lucide-react'

export default function OnboardingStage2() {
    const router = useRouter()
    const supabase = createClient()

    const [checking, setChecking] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const form = useForm<OnboardingWorkspaceValues>({
        resolver: zodResolver(onboardingWorkspaceSchema),
        defaultValues: { name: '', description: '' },
    })
    const loading = form.formState.isSubmitting

    useEffect(() => {
        const checkStatus = async () => {
            try {
                const { data: { user } } = await supabase.auth.getUser()
                if (!user) {
                    router.push('/auth/login')
                    return
                }

                const { data: profile } = await supabase
                    .from('profiles')
                    .select('onboarding_stage, onboarding_completed')
                    .eq('id', user.id)
                    .single()

                if (profile?.onboarding_completed) {
                    router.push('/timeline')
                    return
                }

                if (profile && profile.onboarding_stage < 2) {
                    router.push('/onboarding/stage_1')
                    return
                }

                if (profile && profile.onboarding_stage > 2) {
                    router.push(`/onboarding/stage_${profile.onboarding_stage}`)
                    return
                }
            } catch (err) {
                console.error('Error checking onboarding:', err)
            } finally {
                setChecking(false)
            }
        }
        checkStatus()
    }, [router, supabase])

    const onSubmit = async (values: OnboardingWorkspaceValues) => {
        setError(null)

        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) throw new Error('Not authenticated')

            // Create workspace
            const { data: workspace, error: workspaceError } = await supabase
                .from('workspaces')
                .insert({
                    name: values.name,
                    description: values.description || null,
                    owner_id: user.id,
                })
                .select()
                .single()

            if (workspaceError) throw workspaceError
            if (!workspace) throw new Error('Failed to create workspace')

            // Create default list
            const { data: list, error: listError } = await supabase
                .from('lists')
                .insert({
                    name: 'Getting Started',
                    workspace_id: workspace.id,
                    created_by: user.id,
                })
                .select()
                .single()

            if (listError) throw listError
            if (!list) throw new Error('Failed to create list')

            // Update onboarding stage
            const { error: profileError } = await supabase
                .from('profiles')
                .update({
                    onboarding_stage: 3,
                })
                .eq('id', user.id)

            if (profileError) throw profileError

            // Store workspace and list IDs in localStorage for next stage
            localStorage.setItem('onboarding_workspace_id', workspace.id)
            localStorage.setItem('onboarding_list_id', list.id)

            router.push('/onboarding/stage_3')
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to create workspace')
        }
    }

    const handleBack = () => {
        router.push('/onboarding/stage_1')
    }

    if (checking) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-paper">
                <Loader2 className="h-8 w-8 animate-spin text-orbit" />
            </div>
        )
    }

    return (
        <OnboardingShell
            step={2}
            title="Create your first workspace"
            description="Workspaces organize your boards and teammates. We'll add a starter list so your board isn't empty."
            icon={<Briefcase className="size-5" />}
            error={error}
        >
            <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-6">
                <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Workspace name</FormLabel>
                            <FormControl>
                                <Input placeholder="My Personal Projects" maxLength={255} {...field} />
                            </FormControl>
                            <FormDescription>Give your workspace a meaningful name</FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Description (optional)</FormLabel>
                            <FormControl>
                                <Textarea placeholder="What will you use this workspace for?" rows={3} maxLength={500} {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                                            <div className="flex gap-3">
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    onClick={handleBack}
                                                    className="flex-1"
                                                >
                                                    <ArrowLeft className="mr-2 h-4 w-4" />
                                                    Back
                                                </Button>
                                                <Button
                                                    type="submit"
                                                    className="flex-1"
                                                    disabled={loading}
                                                >
                                                    {loading ? (
                                                        <>
                                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                            Creating...
                                                        </>
                                                    ) : (
                                                        <>
                                                            Continue
                                                            <ArrowRight className="ml-2 h-4 w-4" />
                                                        </>
                                                    )}
                                                </Button>
                                            </div>
                                        </form>
            </Form>
        </OnboardingShell>
    )
}
