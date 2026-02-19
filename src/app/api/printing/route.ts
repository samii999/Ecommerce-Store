import { supabase } from '@/lib/supabase'
import { NextResponse } from 'next/server'

/**
 * GET - Fetch all printing orders
 */
export async function GET() {
  try {
    const { data, error } = await supabase
      .from('printing_orders')
      .select('*')

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ printingOrders: data })
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

/**
 * POST - Create new printing order
 * (File upload will be implemented later)
 */
export async function POST(req: Request) {
  try {
    const body = await req.json()

    const {
      customer_name,
      phone,
      file_url,
      paper_size,
      color,
      quantity,
      notes
    } = body

    const { data, error } = await supabase
      .from('printing_orders')
      .insert([
        {
          customer_name,
          phone,
          file_url,
          paper_size,
          color,
          quantity,
          notes,
          status: 'Pending'
        }
      ])
      .select() // important to return inserted row

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    if (!data || data.length === 0) {
      return NextResponse.json({ error: 'Printing order not created' }, { status: 500 })
    }

    return NextResponse.json({ printingOrder: data[0] })
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
