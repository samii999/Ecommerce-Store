import { supabase } from '@/lib/supabase'
import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { customer_name, phone, address, items, total_price } = body

    const { data, error } = await supabase
      .from('orders')
      .insert([
        {
          customer_name,
          phone,
          address,
          items,
          total_price,
          payment_method: 'COD',
          status: 'Pending'
        }
      ])
      .select() // <-- important! returns inserted row(s)

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    // Check if data exists
    if (!data || data.length === 0)
      return NextResponse.json({ error: 'Order not created' }, { status: 500 })

    return NextResponse.json({ order: data[0] })
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
