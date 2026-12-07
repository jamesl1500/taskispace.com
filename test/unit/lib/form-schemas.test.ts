import { describe, it, expect } from 'vitest'
import { workspaceFormSchema, listFormSchema } from '@/forms/workspace/schema'
import { taskFormSchema, newTaskFormSchema, editTaskFormSchema } from '@/forms/task/schema'
import { conversationFormSchema } from '@/forms/conversation/schema'
import { profileSetupSchema, onboardingWorkspaceSchema, onboardingTaskSchema } from '@/forms/onboarding/schema'
import { settingsProfileSchema, settingsEmailSchema, settingsPasswordSchema } from '@/forms/settings/schema'
import { invitationFormSchema, messageFormSchema, tagFormSchema, collaboratorFormSchema } from '@/forms/common/schema'

const messages = (r: { success: boolean; error?: { issues: { message: string }[] } }) =>
  r.success ? [] : r.error!.issues.map((i) => i.message)

describe('workspace and list forms', () => {
  it('requires a name and a hex color', () => {
    expect(messages(workspaceFormSchema.safeParse({ name: '  ', color: '#3b82f6' }))).toContain('Workspace name is required')
    expect(messages(workspaceFormSchema.safeParse({ name: 'Ok', color: 'blue' }))).toContain('Use a hex color like #3b82f6')
    expect(workspaceFormSchema.safeParse({ name: 'Ok', description: '', color: '#3b82f6' }).success).toBe(true)
  })
  it('lists need a name', () => {
    expect(listFormSchema.safeParse({ name: '' }).success).toBe(false)
    expect(listFormSchema.safeParse({ name: 'Doing' }).success).toBe(true)
  })
})

describe('task forms', () => {
  it('validates title and priority', () => {
    expect(taskFormSchema.safeParse({ title: '', priority: 'low' }).success).toBe(false)
    expect(taskFormSchema.safeParse({ title: 'x', priority: 'someday' }).success).toBe(false)
    expect(taskFormSchema.safeParse({ title: 'x', priority: 'urgent' }).success).toBe(true)
  })
  it('the new-task page also needs a workspace and list', () => {
    const base = { title: 'x', priority: 'low', status: 'todo' }
    expect(messages(newTaskFormSchema.safeParse({ ...base, workspace_id: '', list_id: '' }))).toEqual(
      expect.arrayContaining(['Please select a workspace', 'Please select a list'])
    )
    expect(editTaskFormSchema.safeParse({ ...base }).success).toBe(true)
  })
})

describe('conversation form', () => {
  it('needs a participant and a title or description', () => {
    expect(messages(conversationFormSchema.safeParse({ title: 'Hi', member_ids: [] }))).toContain(
      'Add at least one other person to the conversation'
    )
    expect(messages(conversationFormSchema.safeParse({ title: '', description: '', member_ids: ['u1'] }))).toContain(
      'Give the conversation a title or a description'
    )
    expect(conversationFormSchema.safeParse({ title: 'Hi', member_ids: ['u1'] }).success).toBe(true)
  })
})

describe('onboarding and settings forms', () => {
  it('usernames are lowercase letters, numbers and underscores', () => {
    expect(profileSetupSchema.safeParse({ username: 'ab' }).success).toBe(false)
    expect(profileSetupSchema.safeParse({ username: 'Has Space' }).success).toBe(false)
    expect(profileSetupSchema.safeParse({ username: 'jane_doe1' }).success).toBe(true)
  })
  it('onboarding workspace and task need a name/title', () => {
    expect(onboardingWorkspaceSchema.safeParse({ name: '' }).success).toBe(false)
    expect(onboardingTaskSchema.safeParse({ title: '' }).success).toBe(false)
    expect(onboardingTaskSchema.safeParse({ title: 'First' }).success).toBe(true)
  })
  it('settings usernames allow hyphens; email and password follow the shared rules', () => {
    expect(settingsProfileSchema.safeParse({ user_name: 'jane-doe' }).success).toBe(true)
    expect(settingsProfileSchema.safeParse({ user_name: 'a!' }).success).toBe(false)
    expect(settingsEmailSchema.safeParse({ email: 'nope' }).success).toBe(false)
    expect(settingsPasswordSchema.safeParse({ password: 'weak', confirm_password: 'weak' }).success).toBe(false)
    expect(settingsPasswordSchema.safeParse({ password: 'Str0ng!pass', confirm_password: 'Str0ng!pass' }).success).toBe(true)
    expect(messages(settingsPasswordSchema.safeParse({ password: 'Str0ng!pass', confirm_password: 'Other1!pass' }))).toContain(
      'Passwords do not match'
    )
  })
})

describe('shared forms', () => {
  it('invitations need a valid email and a known role', () => {
    expect(invitationFormSchema.safeParse({ email: 'a@b.co', role: 'admin' }).success).toBe(true)
    expect(invitationFormSchema.safeParse({ email: 'a@b.co', role: 'root' }).success).toBe(false)
    expect(invitationFormSchema.safeParse({ email: 'nope', role: 'member' }).success).toBe(false)
  })
  it('messages are trimmed, required and length limited', () => {
    const schema = messageFormSchema('Comment', 10)
    expect(messages(schema.safeParse({ content: '   ' }))).toContain("Comment can't be empty")
    expect(schema.safeParse({ content: 'x'.repeat(11) }).success).toBe(false)
    expect(schema.safeParse({ content: ' hi ' })).toMatchObject({ success: true, data: { content: 'hi' } })
  })
  it('tags need a name when new and an id when existing', () => {
    expect(messages(tagFormSchema.safeParse({ mode: 'new', tag_id: '', name: '', color: '#3B82F6' }))).toContain('Enter a tag name')
    expect(messages(tagFormSchema.safeParse({ mode: 'existing', tag_id: '', name: '', color: '#3B82F6' }))).toContain('Choose a tag')
    expect(tagFormSchema.safeParse({ mode: 'existing', tag_id: 't1', name: '', color: '#3B82F6' }).success).toBe(true)
  })
  it('collaborators need an identifier and a role', () => {
    expect(collaboratorFormSchema.safeParse({ user_id: ' ', role: 'owner' }).success).toBe(false)
    expect(collaboratorFormSchema.safeParse({ user_id: 'abc', role: 'observer' }).success).toBe(true)
  })
})
