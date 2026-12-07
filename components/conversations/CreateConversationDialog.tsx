"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { conversationFormSchema, type ConversationFormValues } from "@/forms/conversation/schema"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { useCreateConversation } from "@/hooks/queries/useConversationQueries"
import { useSearchProfiles } from "@/hooks/queries/useProfileQueries"
import { useAuth } from "@/hooks/useAuth"
import { ProfileSearchResult } from "@/types/user"
import { toast } from "sonner"
import { X, UserPlus, Search } from "lucide-react"
import { useDebounce } from "@/hooks/useDebounce"

interface CreateConversationDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  preSelectedUser?: string // Username to pre-select
}

export function CreateConversationDialog({ open, onOpenChange, preSelectedUser }: CreateConversationDialogProps) {
  const form = useForm<ConversationFormValues>({
    resolver: zodResolver(conversationFormSchema),
    defaultValues: { title: "", description: "", member_ids: [] },
  })
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedUsers, setSelectedUsers] = useState<ProfileSearchResult[]>([])
  const [showUserSearch, setShowUserSearch] = useState(false)
  
  const debouncedQuery = useDebounce(searchQuery, 300)
  const { data: searchResults = [] } = useSearchProfiles(debouncedQuery, debouncedQuery.length >= 2)
  const { mutate: createConversation, isPending } = useCreateConversation()
  const { user } = useAuth()

  // Handle pre-selected user
  useEffect(() => {
    if (preSelectedUser && open && user) {
      // Find user in search results if available
      const foundUser = searchResults.find(searchUser => searchUser.user_name === preSelectedUser)
      if (foundUser && !selectedUsers.some(u => u.id === foundUser.id)) {
        // Prevent pre-selecting yourself
        if (foundUser.id === user.id) {
          toast.error("You cannot start a conversation with yourself")
          return
        }
        // Use setTimeout to defer state updates to avoid cascading renders
        setTimeout(() => {
          setSelectedUsers([foundUser])
          form.setValue("member_ids", [foundUser.id], { shouldValidate: true })
          form.setValue("title", `Chat with ${foundUser.display_name || foundUser.user_name}`)
        }, 0)
      }
    }
  }, [preSelectedUser, searchResults, open, selectedUsers, user, form])

  const onSubmit = (values: ConversationFormValues) => {
    createConversation(
      {
        title: values.title?.trim() || undefined,
        description: values.description?.trim() || undefined,
        member_ids: values.member_ids,
      },
      {
        onSuccess: () => {
          toast.success("Conversation created successfully")
          resetForm()
        },
        onError: (error) => {
          toast.error(error.message || "Failed to create conversation")
        },
      }
    )
  }

  const resetForm = () => {
    form.reset({ title: "", description: "", member_ids: [] })
    setSearchQuery("")
    setSelectedUsers([])
    setShowUserSearch(false)
    onOpenChange(false)
  }

  const handleCancel = () => {
    resetForm()
  }

  const addUser = (profileUser: ProfileSearchResult) => {
    // Prevent users from adding themselves
    if (user && profileUser.id === user.id) {
      toast.error("You cannot add yourself to a conversation")
      return
    }
    
    if (!selectedUsers.some(u => u.id === profileUser.id)) {
      const next = [...selectedUsers, profileUser]
      setSelectedUsers(next)
      form.setValue("member_ids", next.map(u => u.id), { shouldValidate: true })
    }
    setSearchQuery("")
    setShowUserSearch(false)
  }

  const removeUser = (userId: string) => {
    const next = selectedUsers.filter(u => u.id !== userId)
    setSelectedUsers(next)
    form.setValue("member_ids", next.map(u => u.id), { shouldValidate: true })
  }

  const getInitials = (name: string | null, username: string) => {
    if (!name) return username.charAt(0).toUpperCase()
    return name
      .split(' ')
      .map(n => n.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  const filteredResults = searchResults.filter(
    searchUser => !selectedUsers.some(selected => selected.id === searchUser.id) && 
                  searchUser.id !== user?.id // Don't show current user in results
  )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[600px]">
        <DialogHeader>
          <DialogTitle>Create New Conversation</DialogTitle>
          <DialogDescription>
            Start a new conversation and add participants.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="flex flex-col h-full">
          <div className="grid gap-4 py-4 flex-1 overflow-auto">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter conversation title..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Participants Section */}
            <div className="grid gap-2">
              <span className="text-sm font-medium leading-none">Participants</span>
              
              {/* Selected Users */}
              {selectedUsers.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-2">
                  {selectedUsers.map((user) => (
                    <Badge key={user.id} variant="secondary" className="flex items-center gap-1">
                      <Avatar className="h-4 w-4">
                        <AvatarImage src={user.avatar_url || undefined} />
                        <AvatarFallback className="text-xs">
                          {getInitials(user.display_name, user.user_name)}
                        </AvatarFallback>
                      </Avatar>
                      {user.display_name || user.user_name}
                      <button
                        type="button"
                        onClick={() => removeUser(user.id)}
                        aria-label={`Remove ${user.display_name || user.user_name}`}
                        className="ml-1 hover:text-destructive"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}

              {/* Add Participant */}
              <Popover open={showUserSearch} onOpenChange={setShowUserSearch}>
                <PopoverTrigger asChild>
                  <Button type="button" variant="outline" className="justify-start">
                    <UserPlus className="h-4 w-4 mr-2" />
                    Add participants...
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80 p-0" side="bottom" align="start">
                  <Command>
                    <CommandInput
                      placeholder="Search users..."
                      value={searchQuery}
                      onValueChange={setSearchQuery}
                    />
                    <CommandList>
                      <CommandEmpty>
                        {debouncedQuery.length < 2 ? (
                          <div className="flex items-center justify-center p-4 text-sm text-muted-foreground">
                            <Search className="h-4 w-4 mr-2" />
                            Type at least 2 characters to search
                          </div>
                        ) : (
                          "No users found"
                        )}
                      </CommandEmpty>
                      <CommandGroup>
                        {filteredResults.map((user) => (
                          <CommandItem
                            key={user.id}
                            onSelect={() => addUser(user)}
                            className="flex items-center gap-2"
                          >
                            <Avatar className="h-6 w-6">
                              <AvatarImage src={user.avatar_url || undefined} />
                              <AvatarFallback className="text-xs">
                                {getInitials(user.display_name, user.user_name)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate">
                                {user.display_name || user.user_name}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                @{user.user_name}
                              </p>
                            </div>
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>

            <FormField
              control={form.control}
              name="member_ids"
              render={() => (
                <FormItem className="-mt-2">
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
                    <Textarea placeholder="Enter a brief description..." rows={3} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <DialogFooter className="mt-4">
            <Button type="button" variant="outline" onClick={handleCancel}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Creating..." : "Create Conversation"}
            </Button>
          </DialogFooter>
        </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}