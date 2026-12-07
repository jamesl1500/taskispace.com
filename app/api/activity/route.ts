/**
 * Activity API Route
 *
 * GET  /api/activity?list_id=&task_id=&limit=  Recent activity the current user can see
 * POST /api/activity { type, payload?, list_id?, task_id? }  Log an activity as the current user
 *
 * Row-level security decides visibility: your own activity plus activity on lists and tasks you can access.
 *
 * @module api/activity/route
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const limit = Math.min(Math.max(parseInt(searchParams.get('limit') || '50', 10) || 50, 1), 200)

    let query = supabase.from('activity').select('*').order('created_at', { ascending: false }).limit(limit)
    const listId = searchParams.get('list_id')
    const taskId = searchParams.get('task_id')
    if (listId) query = query.eq('list_id', listId)
    if (taskId) query = query.eq('task_id', taskId)

    const { data, error } = await query
    if (error) {
      console.error('Error fetching activity:', error)
      return NextResponse.json({ error: 'Failed to fetch activity' }, { status: 500 })
    }
    return NextResponse.json(data || [])
  } catch (error) {
    console.error('Error in GET /api/activity:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json().catch(() => null)
    const type = typeof body?.type === 'string' ? body.type.trim() : ''
    if (!type || type.length > 64) {
      return NextResponse.json({ error: 'A valid activity type is required' }, { status: 400 })
    }

    const { data, error } = await supabase
      .from('activity')
      .insert({
        actor: user.id,
        type,
        payload: body.payload && typeof body.payload === 'object' ? body.payload : {},
        list_id: body.list_id ?? null,
        task_id: body.task_id ?? null,
      })
      .select()
      .single()

    if (error) {
      console.error('Error logging activity:', error)
      return NextResponse.json({ error: 'Failed to log activity' }, { status: 500 })
    }
    return NextResponse.json(data, { status: 201 })
  } catch (error) {
    console.error('Error in POST /api/activity:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
