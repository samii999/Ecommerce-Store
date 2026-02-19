import Header from '@/components/Header';
import Footer from '@/components/Footer';

export const metadata = {
  title: 'Privacy Policy - KAMI MobileShop',
  description: 'Privacy Policy for KAMI MobileShop',
};

export default function PrivacyPolicyPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="bg-white rounded-xl shadow-sm p-8">
            <h1 className="text-3xl font-bold text-black mb-6">Privacy Policy</h1>
            
            <div className="space-y-6 text-black">
              <section>
                <h2 className="text-xl font-semibold mb-3">1. Information We Collect</h2>
                <p className="text-gray-700 leading-relaxed">
                  We collect information you provide directly to us, including your name, email address, 
                  phone number, shipping address, and payment information when you place an order.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold mb-3">2. How We Use Your Information</h2>
                <p className="text-gray-700 leading-relaxed">
                  We use the information we collect to process your orders, communicate with you about 
                  your orders, and improve our services. We do not sell or share your personal 
                  information with third parties for marketing purposes.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold mb-3">3. Data Security</h2>
                <p className="text-gray-700 leading-relaxed">
                  We implement appropriate security measures to protect your personal information. 
                  However, no method of transmission over the internet is 100% secure.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold mb-3">4. Contact Us</h2>
                <p className="text-gray-700 leading-relaxed">
                  If you have any questions about this Privacy Policy, please contact us at:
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
