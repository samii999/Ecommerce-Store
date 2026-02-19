import { redirect } from 'next/navigation'
import { getServerUser } from '@/lib/supabase-servers'
import NewProductClient from './NewProductClient'

export default async function NewProductPage() {
  // Server-side protection
  const user = await getServerUser()
  
  if (!user) {
    redirect('/admin/login')
  }

  // If user exists, render client component
  return <NewProductClient />
}