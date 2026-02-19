import { redirect } from 'next/navigation'
import { getServerUser } from '@/lib/supabase-servers'
import { supabase } from '@/lib/supabase'
import AdminPrintingOrdersClient from './AdminPrintingOrdersClient'

export default async function AdminPrintingOrdersPage() {
  // Server-side protection
  const user = await getServerUser()
  
  if (!user) {
    redirect('/admin/login')
  }

  // Initial printing orders fetch karo
  const { data: initialOrders } = await supabase
    .from('printing_orders')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50);

  return <AdminPrintingOrdersClient initialOrders={initialOrders || []} />
}