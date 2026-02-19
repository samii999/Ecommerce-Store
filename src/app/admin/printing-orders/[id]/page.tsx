import { redirect } from 'next/navigation'
import { getServerUser } from '@/lib/supabase-servers'
import PrintingOrderDetailClient from './PrintingOrderDetailClient'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function PrintingOrderDetailPage({ params }: PageProps) {
  // Server-side protection
  const user = await getServerUser()
  
  if (!user) {
    redirect('/admin/login')
  }

  // If user exists, render client component with params
  const resolvedParams = await params
  return <PrintingOrderDetailClient params={Promise.resolve(resolvedParams)} />
}