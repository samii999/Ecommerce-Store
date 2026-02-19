import { supabase } from '@/lib/supabase'
import { NextResponse } from 'next/server'

export async function GET(req: Request) {
  try {
    // Get query parameters
    const url = new URL(req.url)
    const category = url.searchParams.get('category') // optional

    // Build query
    let query = supabase.from('products').select('*')

    if (category) {
      query = query.eq('category', category) // filter by category if provided
    }

    const { data, error } = await query

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
