import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export function useRealtimePrintingOrders(initialOrders: any[]) {
  const [orders, setOrders] = useState(initialOrders);
  const [newOrderAlert, setNewOrderAlert] = useState<any>(null);

  useEffect(() => {
    const channel = supabase
      .channel('printing-orders-realtime')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'printing_orders'
        },
        (payload) => {
          console.log('🖨️ New printing order:', payload.new);
          
          setOrders(prev => [payload.new, ...prev]);
          
          setNewOrderAlert({
            id: payload.new.id,
            customer: payload.new.customer_name,
            total: payload.new.total_price,
            time: new Date().toLocaleTimeString()
          });

          setTimeout(() => setNewOrderAlert(null), 5000);
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'printing_orders'
        },
        (payload) => {
          console.log('🗑️ Printing order deleted:', payload.old);
          setOrders(prev => prev.filter(o => o.id !== payload.old.id));
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'printing_orders'
        },
        (payload) => {
          console.log('✏️ Printing order updated:', payload.new);
          setOrders(prev => prev.map(o => o.id === payload.new.id ? payload.new : o));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return { orders, newOrderAlert };
}
