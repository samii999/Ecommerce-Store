import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export function useRealtimeOrders(initialOrders: any[]) {
  const [orders, setOrders] = useState(initialOrders);
  const [newOrderAlert, setNewOrderAlert] = useState<any>(null);

  useEffect(() => {
    // 1. Channel banao
    const channel = supabase
      .channel('orders-realtime')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'orders'
        },
        (payload) => {
          console.log('🛒 New order:', payload.new);
          
          // 2. Naya order list mein add karo
          setOrders(prev => [payload.new, ...prev]);
          
          // 3. Alert dikhao
          setNewOrderAlert({
            id: payload.new.id,
            customer: payload.new.customer_name,
            total: payload.new.total_price,
            time: new Date().toLocaleTimeString()
          });

          // 4. 5 sec baad alert hatao
          setTimeout(() => setNewOrderAlert(null), 5000);
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'orders'
        },
        (payload) => {
          console.log('✏️ Order updated:', payload.new);
          setOrders(prev => prev.map(o => o.id === payload.new.id ? payload.new : o));
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'orders'
        },
        (payload) => {
          console.log('🗑️ Order deleted:', payload.old);
          setOrders(prev => prev.filter(o => o.id !== payload.old.id));
        }
      )
      .subscribe((status) => {
        console.log('Orders channel status:', status);
      });

    // 5. Cleanup (important!)
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return { orders, newOrderAlert };
}
