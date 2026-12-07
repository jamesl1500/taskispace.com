'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { OnboardingShell } from '@/components/onboarding/OnboardingShell'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Briefcase, Loader2, ArrowRight, ArrowLeft } from 'lucide-react'

export default function OnboardingStage2() {
    const router = useRouter()
    const supabase = createClient()

    const [loading, setLoading] = useState(false)
    const [checking, setChecking] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const [workspaceName, setWorkspaceName] = useState('')
    const [workspaceDescription, setWorkspaceDescription] = useState('')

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

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError(null)

        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) throw new Error('Not authenticated')

            // Create workspace
            const { data: workspace, error: workspaceError } = await supabase
                .from('workspaces')
                .insert({
                    name: workspaceName,
                    description: workspaceDescription || null,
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
        } finally {
            setLoading(false)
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
            <form onSubmit={handleSubmit} className="space-y-6">
                                            <div className="space-y-2">
                                                <Label htmlFor="workspaceName">Workspace Name *</Label>
                                                <Input
                                                    id="workspaceName"
                                                    placeholder="My Personal Projects"
                                                    value={workspaceName}
                                                    onChange={(e) => setWorkspaceName(e.target.value)}
                                                    required
                                                    maxLength={255}
                                                />
                                                <p className="text-xs text-ink-soft">Give your workspace a meaningful name</p>
                                            </div>
            
                                            <div className="space-y-2">
                                                <Label htmlFor="workspaceDescription">Description (Optional)</Label>
                                                <Textarea
                                                    id="workspaceDescription"
                                                    placeholder="What will you use this workspace for?"
                                                    value={workspaceDescription}
                                                    onChange={(e) => setWorkspaceDescription(e.target.value)}
                                                    rows={3}
                                                    maxLength={500}
                                                />
                                            </div>
            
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
                                                    disabled={loading || !workspaceName}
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
        </OnboardingShell>
    )
}
