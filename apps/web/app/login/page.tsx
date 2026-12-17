import React, { Suspense } from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { AuthOtpFlow } from '@/components/AuthOtpFlow';

export default function LoginPage() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="flex-1">
        <Suspense fallback={<div className="p-12 text-center">Loading...</div>}>
          <AuthOtpFlow mode="login" />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
