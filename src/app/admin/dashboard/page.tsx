// Sirf auth check karta hai, phir client component render
import { redirect } from 'next/navigation'
import { getServerUser } from '@/lib/supabase-servers'
import AdminDashboardClient from './AdminDashboardClient'

export default async function Page() {
  const user = await getServerUser()
  if (!user) redirect('/admin/login')
  return <AdminDashboardClient />
}