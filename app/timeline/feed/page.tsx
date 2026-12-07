'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form'
import { MessageCircle, Send, Loader2, AlertCircle } from 'lucide-react'
import Link from 'next/link'
import type { Post } from '@/types/posts'
import { useAuthWithProfile } from '@/hooks/useAuth'
import { PostCard } from '@/components/posts'
import { messageFormSchema, type MessageFormValues } from '@/forms/common/schema'

export default function FeedPage() {
  const { user, profile, loading: authLoading } = useAuthWithProfile()
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const postForm = useForm<MessageFormValues>({
    resolver: zodResolver(messageFormSchema('Post')),
    defaultValues: { content: '' },
  })
  const posting = postForm.formState.isSubmitting
  const newPostContent = postForm.watch('content')

  // Fetch posts
  const fetchPosts = async () => {
    try {
      const response = await fetch('/api/posts')
      if (response.ok) {
        const data = await response.json()
        setPosts(data)
      }
    } catch (error) {
      console.error('Error fetching posts:', error)
    } finally {
      setLoading(false)
    }
  }

  // Create post
  const handleCreatePost = async (values: MessageFormValues) => {
    setError('')

    try {
      const response = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: values.content }),
      })

      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error(data.error || 'Failed to create post')
      }

      const newPost = await response.json()
      setPosts([newPost, ...posts])
      postForm.reset({ content: '' })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create post')
    }
  }

  const getInitials = (name: string | undefined) => {
    if (!name) return 'U'
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
  }

  useEffect(() => {
    if (!authLoading && user) {
      fetchPosts()
    }
  }, [authLoading, user])

  if (authLoading || loading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
        <div className="space-y-6">
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <Card className="max-w-md mx-auto">
        <CardContent className="pt-6 text-center">
          <p className="mb-4">Please log in to view your timeline</p>
          <Link href="/auth/login">
            <Button>Log In</Button>
          </Link>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="min-h-screen bg-paper dark:bg-gray-950 dark:from-gray-900 dark:via-gray-900 dark:to-gray-900">
      <div className=" mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-display text-ink mb-1">
            Your Feed
          </h1>
          <p className="text-gray-600 dark:text-gray-400">Stay connected with your community</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Feed - Left/Center Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Create Post */}
            <Card className="shadow-md">
              <CardHeader>
                <h2 className="text-lg font-semibold font-display text-ink mb-4">Create a Post</h2>
                <div className="flex items-start gap-4">
                  <Avatar>
                    <AvatarImage
                      src={profile?.avatar_url || user?.user_metadata?.avatar_url}
                      alt={profile?.display_name || user?.user_metadata?.full_name}
                    />
                    <AvatarFallback className="bg-primary text-white text-xs">
                      {getInitials(
                        profile?.display_name ||
                        user?.user_metadata?.full_name ||
                        user?.email
                      )}
                    </AvatarFallback>
                  </Avatar>
                  <Form {...postForm}>
                    <form onSubmit={postForm.handleSubmit(handleCreatePost)} noValidate className="flex-1 space-y-4">
                      <FormField
                        control={postForm.control}
                        name="content"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <Textarea
                                aria-label="Write a post"
                                placeholder="What's on your mind? Share your thoughts, progress, or achievements..."
                                rows={4}
                                maxLength={5000}
                                className="resize-none"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">{newPostContent.length}/5000</span>
                        <Button
                          type="submit"
                          disabled={posting}
                          className="border border-ink/10 bg-signal text-ink hover:bg-[#ff7a5e]"
                        >
                          {posting ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Posting...
                            </>
                          ) : (
                            <>
                              <Send className="mr-2 h-4 w-4" />
                              Post
                            </>
                          )}
                        </Button>
                      </div>
                    </form>
                  </Form>
                </div>
              </CardHeader>
            </Card>

            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {/* Posts Feed */}
            <div className="space-y-6">
              {posts.length === 0 ? (
                <Card>
                  <CardContent className="pt-12 pb-12 text-center text-muted-foreground">
                    <MessageCircle className="h-16 w-16 mx-auto mb-4 text-slate-300 dark:text-slate-700" />
                    <p className="text-lg font-semibold mb-2">No posts yet</p>
                    <p>Be the first to share something with the community!</p>
                  </CardContent>
                </Card>
              ) : (
                posts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    currentUserId={user?.id}
                    onUpdate={(postId, updatedData) => {
                      setPosts(posts.map(p => p.id === postId ? { ...p, ...updatedData } : p))
                    }}
                    onDelete={(postId) => {
                      setPosts(posts.filter(p => p.id !== postId))
                    }}
                  />
                ))
              )}
            </div>
          </div>

          {/* Sidebar - Right Column */}
          <div className="space-y-6">
            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <h3 className="font-semibold text-ink dark:text-orbit">Recent Activity</h3>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground text-center py-4">
                  No recent activity
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <h3 className="font-semibold text-signal-deep dark:text-signal">Friend Requests</h3>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground text-center py-4">
                  No pending requests
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
