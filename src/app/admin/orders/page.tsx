import { redirect } from 'next/navigation'
import { getServerUser } from '@/lib/supabase-servers'
import { supabase } from '@/lib/supabase'
import AdminOrdersClient from './AdminOrdersClient'

export default async function AdminOrdersPage() {
  // Server-side protection
  const user = await getServerUser()
  
  if (!user) {
    redirect('/admin/login')
  }

  // Initial orders fetch karo
  const { data: initialOrders } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50); // Sirf 50 recent orders

  return <AdminOrdersClient initialOrders={initialOrders || []} />
}