import Header from '@/components/Header';
import Footer from '@/components/Footer';

export const metadata = {
  title: 'Terms of Service - KAMI MobileShop',
  description: 'Terms of Service for KAMI MobileShop',
};

export default function TermsPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="bg-white rounded-xl shadow-sm p-8">
            <h1 className="text-3xl font-bold text-black mb-6">Terms of Service</h1>
            
            <div className="space-y-6 text-black">
              <section>
                <h2 className="text-xl font-semibold mb-3">1. Acceptance of Terms</h2>
                <p className="text-gray-700 leading-relaxed">
                  By accessing and using KAMI MobileShop, you accept and agree to be bound by these 
                  Terms of Service. If you do not agree to these terms, please do not use our services.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold mb-3">2. Products and Orders</h2>
                <p className="text-gray-700 leading-relaxed">
                  All products are subject to availability. We reserve the right to limit quantities 
                  or discontinue products at any time. Prices are subject to change without notice.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold mb-3">3. Payment and Delivery</h2>
                <p className="text-gray-700 leading-relaxed">
                  We accept Cash on Delivery and EasyPaisa payments. Delivery times are estimates 
                  and may vary. Shipping costs are calculated at checkout based on your location.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold mb-3">4. Returns and Refunds</h2>
                <p className="text-gray-700 leading-relaxed">
                  Products may be returned within 7 days of delivery if defective or damaged. 
                  Original packaging and receipt are required. Refunds will be processed within 
                  5-7 business days.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold mb-3">5. Contact Information</h2>
                <p className="text-gray-700 leading-relaxed">
                  For any questions regarding these terms, please contact us:
                  <br />
                  <strong>Phone:</strong> 0312-9252764 (Hamid) or 0318-0989962 (Kami)
                  <br />
                  <strong>Address:</strong> KAMI Mobile Shop, Village Mullan, Mansoor City, Attock
                </p>
              </section>

              <p className="text-sm text-gray-500 pt-4 border-t">
                Last updated: {new Date().toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
