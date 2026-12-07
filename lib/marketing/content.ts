import { FREE_FEATURES, PRO_FEATURES } from '@/types/subscriptions'

export interface Feature {
  id: string
  title: string
  blurb: string
  detail: string
  icon: 'nudge' | 'jarvis' | 'board' | 'timeline' | 'chat' | 'bell'
}

export const FEATURES: readonly Feature[] = [
  {
    id: 'board',
    title: 'A Kanban board for every workspace',
    blurb: 'See all your work flowing from left to right.',
    detail:
      'Each workspace opens on a board. Lists are your columns and tasks are your cards. Drag a card to the next list as work moves forward and the change is saved automatically. Open any card for subtasks, tags, priority, due dates, comments and activity, and invite collaborators with roles (owner, assignee, reviewer, observer).',
    icon: 'board',
  },
  {
    id: 'nudges',
    title: 'Friendly nudges',
    blurb: 'A tap on the shoulder from someone who cares.',
    detail:
      'Send a friend a nudge when their task is due, or receive one when you’re drifting. Accountability that feels like a text from a friend, not a notification from a robot.',
    icon: 'nudge',
  },
  {
    id: 'jarvis',
    title: 'Jarvis, your AI planner',
    blurb: 'Say what’s on your mind. Get a plan.',
    detail:
      'Chat with Jarvis to break a fuzzy goal into steps, then create the tasks in the right workspace and list without leaving the conversation.',
    icon: 'jarvis',
  },
  {
    id: 'timeline',
    title: 'A timeline of wins',
    blurb: 'Make progress visible.',
    detail:
      'Share what you finished with friends on a lightweight timeline. Celebrating small wins is the cheapest motivation there is.',
    icon: 'timeline',
  },
  {
    id: 'conversations',
    title: 'Conversations built in',
    blurb: 'Talk where the work lives.',
    detail:
      'Real-time conversations and per-task comments keep context attached to the work, so nothing gets lost in a separate chat app.',
    icon: 'chat',
  },
  {
    id: 'notifications',
    title: 'Notifications that respect you',
    blurb: 'Know what matters, skip what doesn’t.',
    detail:
      'Real-time notifications with read/unread control and preferences, so you get the nudge without the noise.',
    icon: 'bell',
  },
]

export interface Persona {
  slug: string
  audience: string
  headline: string
  subhead: string
  problem: string
  benefits: readonly { title: string; body: string }[]
  seoTitle: string
  seoDescription: string
}

export const PERSONAS: readonly Persona[] = [
  {
    slug: 'students',
    audience: 'Students',
    headline: 'Study plans you’ll actually stick to.',
    subhead:
      'Break assignments into subtasks, share a list with your study group, and let a friend nudge you before the deadline instead of after.',
    problem:
      'Deadlines pile up, group projects stall, and a private to-do list is easy to ignore at 1 a.m.',
    benefits: [
      { title: 'Shared group-project lists', body: 'Assign parts, set due dates, and see who’s done what at a glance.' },
      { title: 'Jarvis breaks down big assignments', body: 'Paste the prompt and get a step-by-step plan you can drop straight into a list.' },
      { title: 'Study-buddy nudges', body: 'Pick a friend to keep you honest. A quick nudge beats a guilt spiral.' },
    ],
    seoTitle: 'Task manager for students',
    seoDescription:
      'Plan assignments, share group-project lists and get friendly nudges before deadlines. Kanbanflo is the free task manager for students.',
  },
  {
    slug: 'freelancers',
    audience: 'Freelancers',
    headline: 'Run every client from one calm place.',
    subhead:
      'One board per client, lists for each stage of the work, and a timeline that shows your own momentum when nobody else is watching.',
    problem:
      'Solo work means no standups and no one to notice when a deliverable slips. Context lives in five tools.',
    benefits: [
      { title: 'A board per client', body: 'One workspace and one board per client keeps scopes, tasks and conversations separated and tidy.' },
      { title: 'Invite clients as observers', body: 'Give read-only visibility with the observer role. No more status-update emails.' },
      { title: 'Accountability without a boss', body: 'Pair up with another freelancer and nudge each other through the week.' },
    ],
    seoTitle: 'Task manager for freelancers',
    seoDescription:
      'Manage clients with one workspace each, share progress with observers, and stay accountable with nudges. Kanbanflo for freelancers.',
  },
  {
    slug: 'teams',
    audience: 'Small teams',
    headline: 'Project management without the project manager.',
    subhead:
      'A Kanban board, subtasks, tags, roles and real-time conversations. All the structure a small team needs, none of the enterprise overhead.',
    problem:
      'Heavyweight tools slow small teams down; chat apps lose the work. You need something in between.',
    benefits: [
      { title: 'Roles that make sense', body: 'Owner, assignee, reviewer and observer. Everyone knows their part.' },
      { title: 'A board the whole team can see', body: 'Drag cards between columns as work progresses, with subtasks and tags for detail.' },
      { title: 'Discussion lives with the task', body: 'Comments and activity history stay attached to the work itself.' },
    ],
    seoTitle: 'Task management for small teams',
    seoDescription:
      'Lightweight team task management with shared workspaces, roles, subtasks and built-in conversations. Kanbanflo for small teams.',
  },
  {
    slug: 'accountability-partners',
    audience: 'Accountability partners',
    headline: 'The app for people who do better with a witness.',
    subhead:
      'Pair up, share goals, and send nudges that land. Kanbanflo is built around the simple fact that we finish more when someone’s watching, kindly.',
    problem:
      'Habit and goal apps are solitary. They’re easy to ignore, because no one else will ever know.',
    benefits: [
      { title: 'Nudges, not nagging', body: 'A nudge is friendly, optional and specific to a task. It’s the right amount of pressure.' },
      { title: 'A timeline of wins', body: 'Post what you finished. Your partner sees it. Momentum compounds.' },
      { title: 'Private by default', body: 'Share only the lists and tasks you choose to.' },
    ],
    seoTitle: 'Accountability partner app',
    seoDescription:
      'Pair up with a friend, share goals and send friendly nudges. Kanbanflo is the accountability partner app for getting things done.',
  },
]

export function getPersona(slug: string): Persona | undefined {
  return PERSONAS.find((p) => p.slug === slug)
}

export interface Faq {
  q: string
  a: string
}

export const FAQS: readonly Faq[] = [
  {
    q: 'What is Kanbanflo?',
    a: 'Kanbanflo is a Kanban board designed around accountability. Every workspace has a board where lists are columns and tasks are cards you drag as work progresses. Invite friends or teammates to collaborate, nudge you and cheer your wins on a shared timeline. Jarvis, a built-in AI planner, helps turn goals into cards.',
  },
  {
    q: 'What is a Kanban board?',
    a: 'A Kanban board shows work as cards in columns that stand for stages, such as To do, Doing and Done. You move cards across as work progresses, so the status of everything is visible at a glance. In Kanbanflo, each workspace has a board where your lists are the columns.',
  },
  {
    q: 'Is Kanbanflo free?',
    a: `Yes. The free plan includes ${FREE_FEATURES[0].toLowerCase()}, ${FREE_FEATURES[1].toLowerCase()}, Kanban boards, subtasks, and a monthly allowance of Jarvis conversations. Upgrade to Pro for unlimited tasks, workspaces and Jarvis.`,
  },
  {
    q: 'What is a nudge?',
    a: 'A nudge is a quick, friendly reminder one person sends another about a specific task, like a tap on the shoulder. Recipients can see who nudged them and why. Free accounts have a daily nudge allowance; Pro is unlimited.',
  },
  {
    q: 'What can Jarvis do?',
    a: 'Jarvis is an AI planner. Describe a goal or paste an assignment and Jarvis proposes a breakdown, then can create the tasks in the workspace and list you choose. You stay in control of what gets created.',
  },
  {
    q: 'Can I use it with a team?',
    a: 'Yes. Invite people to a workspace and give each collaborator a role: owner, assignee, reviewer or observer. Tasks have comments, subtasks, tags and an activity history.',
  },
  {
    q: 'How much does Pro cost?',
    a: 'Pro is $5 per month or $60 per year. You can cancel any time from your settings, and your data stays yours.',
  },
  {
    q: 'Who builds Kanbanflo?',
    a: 'Kanbanflo is designed and built by Foundry Frame, a product studio that ships software end to end.',
  },
]

export const PLAN_FEATURES = {
  free: FREE_FEATURES,
  pro: PRO_FEATURES,
} as const

export const PRICING = {
  free: { monthly: 0, yearly: 0 },
  pro: { monthly: 5, yearly: 60 },
} as const
