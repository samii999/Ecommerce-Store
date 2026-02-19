import { redirect } from 'next/navigation'
import { getServerUser } from '@/lib/supabase-servers'
import EditProductClient from './EditProductClient'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function EditProductPage({ params }: PageProps) {
  // Server-side protection
  const user = await getServerUser()
  
  if (!user) {
    redirect('/admin/login')
  }

  // If user exists, render client component with params
  const resolvedParams = await params
  return <EditProductClient params={Promise.resolve(resolvedParams)} />
}