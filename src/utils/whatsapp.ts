/**
 * WhatsApp Notification Utility
 * Sends WhatsApp messages to admin when new orders are placed
 * 
 * Uses WhatsApp Business API or CallMeBot free API
 * Free option: CallMeBot (https://www.callmebot.com/blog/free-api-whatsapp-messages/)
 */

const ADMIN_PHONE = '923129252764'; // Admin WhatsApp number with country code (92 for Pakistan)

interface OrderDetails {
  orderId: string;
  customerName: string;
  phone: string;
  total: number;
  items: Array<{ name: string; quantity: number }>;
  address?: string;
}

/**
 * Send WhatsApp notification using CallMeBot API (Free)
 * Get your API key from: https://www.callmebot.com/blog/free-api-whatsapp-messages/
 */
export async function sendWhatsAppNotification(order: OrderDetails): Promise<boolean> {
  try {
    // Option 1: CallMeBot (Free - requires user to get API key)
    // Uncomment and configure if you have a CallMeBot API key
    /*
    const CALLMEBOT_API_KEY = process.env.CALLMEBOT_API_KEY;
    if (CALLMEBOT_API_KEY) {
      const message = formatOrderMessage(order);
      const url = `https://api.callmebot.com/whatsapp.php?phone=${ADMIN_PHONE}&text=${encodeURIComponent(message)}&apikey=${CALLMEBOT_API_KEY}`;
      
      const response = await fetch(url);
      if (response.ok) {
        console.log('WhatsApp notification sent successfully');
        return true;
      }
    }
    */

    // Option 2: WhatsApp Business API (Meta) - Paid but more reliable
    // Requires WhatsApp Business Account setup
    /*
    const WHATSAPP_API_TOKEN = process.env.WHATSAPP_API_TOKEN;
    const WHATSAPP_PHONE_ID = process.env.WHATSAPP_PHONE_ID;
    
    if (WHATSAPP_API_TOKEN && WHATSAPP_PHONE_ID) {
      const response = await fetch(`https://graph.facebook.com/v18.0/${WHATSAPP_PHONE_ID}/messages`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${WHATSAPP_API_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: ADMIN_PHONE,
          type: 'template',
          template: {
            name: 'order_notification',
            language: { code: 'en' },
            components: [
              {
                type: 'body',
                parameters: [
                  { type: 'text', text: order.orderId },
                  { type: 'text', text: order.customerName },
                  { type: 'text', text: order.phone },
                  { type: 'text', text: `Rs ${order.total.toFixed(2)}` },
                ],
              },
            ],
          },
        }),
      });
      
      if (response.ok) {
        console.log('WhatsApp Business notification sent');
        return true;
      }
    }
    */

    // Option 3: Simple console log for development (will show in browser console)
    console.log('📱 WhatsApp Notification would be sent:');
    console.log('To:', ADMIN_PHONE);
    console.log('Message:', formatOrderMessage(order));
    
    // Option 4: Open WhatsApp Web/App with pre-filled message (Client-side)
    // This opens WhatsApp with the message ready to send
    if (typeof window !== 'undefined') {
      const message = formatOrderMessage(order);
      const whatsappUrl = `https://wa.me/${ADMIN_PHONE}?text=${encodeURIComponent(message)}`;
      
      // Try to open in new tab (may be blocked by popup blockers)
      const newWindow = window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
      
      if (newWindow) {
        console.log('WhatsApp opened in new tab');
        return true;
      }
    }

    return false;
  } catch (error) {
    console.error('Failed to send WhatsApp notification:', error);
    return false;
  }
}

/**
 * Format order details into a WhatsApp message
 */
function formatOrderMessage(order: OrderDetails): string {
  const items = order.items.map(item => `• ${item.name} x${item.quantity}`).join('\n');
  
  return `🛒 *NEW ORDER RECEIVED!*

📋 Order ID: #${order.orderId.slice(0, 8)}
👤 Customer: ${order.customerName}
📞 Phone: ${order.phone}
${order.address ? `📍 Address: ${order.address}\n` : ''}
💰 Total: Rs ${order.total.toFixed(2)}

📦 Items:
${items}

⏰ Please process this order ASAP!

_KAMI Mobile Shop_`;
}

/**
 * Alternative: Send SMS via Twilio or other SMS gateway
 * More reliable than WhatsApp for notifications
 */
export async function sendSMSNotification(order: OrderDetails): Promise<boolean> {
  try {
    // Twilio integration (requires account)
    /*
    const TWILIO_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID;
    const TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN;
    const TWILIO_PHONE_NUMBER = process.env.TWILIO_PHONE_NUMBER;
    
    if (TWILIO_ACCOUNT_SID && TWILIO_AUTH_TOKEN) {
      const message = `New Order #${order.orderId.slice(0, 8)} from ${order.customerName}. Total: Rs ${order.total.toFixed(2)}. KAMI Mobile Shop`;
      
      const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${TWILIO_ACCOUNT_SID}/Messages.json`, {
        method: 'POST',
        headers: {
          'Authorization': 'Basic ' + btoa(`${TWILIO_ACCOUNT_SID}:${TWILIO_AUTH_TOKEN}`),
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          To: ADMIN_PHONE,
          From: TWILIO_PHONE_NUMBER || '',
          Body: message,
        }),
      });
      
      if (response.ok) {
        console.log('SMS notification sent');
        return true;
      }
    }
    */
    
    console.log('SMS notification would be sent to:', ADMIN_PHONE);
    return false;
  } catch (error) {
    console.error('Failed to send SMS:', error);
    return false;
  }
}

/**
 * Check if WhatsApp notification is configured
 */
export function isWhatsAppConfigured(): boolean {
  return !!(
    process.env.CALLMEBOT_API_KEY ||
    (process.env.WHATSAPP_API_TOKEN && process.env.WHATSAPP_PHONE_ID)
  );
}
