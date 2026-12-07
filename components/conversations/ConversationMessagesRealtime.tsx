/**
 * Example ConversationMessages component showing how to use realtime messages
 * This component automatically updates when new messages are received in real-time
 */
import { useConversationMessages, useSendMessage } from '@/hooks/queries/useConversationQueries'
import { ChatComposer } from '@/components/forms/ChatComposer'
import { Card } from '@/components/ui/card'

interface ConversationMessagesProps {
  conversationId: string
}

export function ConversationMessages({ conversationId }: ConversationMessagesProps) {
  // This hook now automatically includes realtime updates!
  const { data: messages, isLoading, error } = useConversationMessages(conversationId)
  const sendMessage = useSendMessage(conversationId)

  if (isLoading) {
    return <div>Loading messages...</div>
  }

  if (error) {
    return <div>Error loading messages: {error.message}</div>
  }

  return (
    <div className="flex flex-col h-full">
      {/* Messages list - automatically updates with realtime */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {messages?.map((message) => (
          <Card key={message.id} className="p-3">
            <div className="text-sm text-gray-500">
              {message.user.email || 'Unknown user'} • {new Date(message.created_at).toLocaleTimeString()}
            </div>
            <div className="mt-1">{message.content}</div>
          </Card>
        ))}
        
        {messages?.length === 0 && (
          <div className="text-center text-gray-500 py-8">
            No messages yet. Send the first message!
          </div>
        )}
      </div>

      {/* Message input */}
      <div className="border-t p-4">
        <ChatComposer
          pending={sendMessage.isPending}
          onSend={async (content) => {
            await sendMessage.mutateAsync({ content })
          }}
        />
      </div>
    </div>
  )
}