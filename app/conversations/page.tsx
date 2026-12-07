/**
 * Conversation Page
 * Displays the list of conversations for the user.
 *
 * @returns {JSX.Element} The conversation page component.
 */
"use client";

import React from 'react';
import { Button } from '@/components/ui/button';
import { useConversations } from '@/hooks/queries/useConversationQueries';
import ConversationsList from '@/components/conversations/ConversationsList';
import { CreateConversationDialog } from '@/components/conversations/CreateConversationDialog';
import { Skeleton } from '@/components/ui/skeleton';
import { Card } from '@/components/ui/card';
import { Plus, MessageSquare } from 'lucide-react';

export default function ConversationPage() {
  const { data: conversations, isLoading, error } = useConversations();
  const [isCreateModalOpen, setIsCreateModalOpen] = React.useState(false);

  const handleCreateClick = () => {
    setIsCreateModalOpen(true);
  };

  return (
    <div>
      <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center justify-between mb-6">
        <div>
          <p className="eyebrow mb-3">Stay in the loop</p>
          <h1 className="font-display text-4xl text-ink sm:text-5xl">Conversations</h1>
          <p className="mt-2 text-ink-soft">
            Connect and collaborate with your team
          </p>
        </div>
        <Button onClick={handleCreateClick} className="gap-2 bg-signal text-ink hover:bg-[#ff7a5e] border border-ink/10 shadow-lg">
          <Plus className="h-4 w-4" />
          New Conversation
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-20 w-full rounded-lg" />
          <Skeleton className="h-20 w-full rounded-lg" />
          <Skeleton className="h-20 w-full rounded-lg" />
        </div>
      ) : error ? (
        <Card className="p-8 text-center">
          <div className="text-red-600 dark:text-red-400 font-medium mb-2">Error loading conversations</div>
          <div className="text-sm text-slate-600 dark:text-slate-400">{error.message}</div>
        </Card>
      ) : !conversations?.length ? (
        <Card className="p-12 text-center">
          <MessageSquare className="h-12 w-12 text-slate-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
            No conversations yet
          </h3>
          <p className="text-slate-600 dark:text-slate-400 mb-4 max-w-sm mx-auto">
            Start your first conversation to begin collaborating with your team.
          </p>
          <Button onClick={handleCreateClick} className="h-auto gap-2 whitespace-normal py-2">
            <Plus className="h-4 w-4" />
            Create Your First Conversation
          </Button>
        </Card>
      ) : (
        <ConversationsList conversations={conversations} />
      )}

      <CreateConversationDialog
        open={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
      />
      </main>
    </div>
  );
}