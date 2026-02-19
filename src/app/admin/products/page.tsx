import { redirect } from 'next/navigation'
import { getServerUser } from '@/lib/supabase-servers' 
import AdminProductsClient from './AdminProductsClient'

export default async function AdminProductsPage() {
  // Server-side protection
  const user = await getServerUser()
  
  if (!user) {
    redirect('/admin/login')
  }

  // If user exists, render client component
  return <AdminProductsClient />
}