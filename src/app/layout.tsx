import { ClerkProvider } from '@clerk/nextjs';
import type { Metadata } from 'next';
import { Outfit } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/context/ThemeContext';
import { AuthProvider } from '@/context/AuthContext';
import { NotificationProvider } from '@/context/NotificationContext';
import { LanguageProvider } from '@/context/LanguageContext';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { MobileBottomNav } from '@/components/layout/MobileBottomNav';
import { ServiceWorkerRegister } from '@/components/layout/ServiceWorkerRegister';
import { ScrollProgressBar } from '@/components/layout/ScrollProgressBar';
import { ButtonAnimator } from '@/components/layout/ButtonAnimator';

const fontSans = Outfit({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://blood-donor-platform-2gef.vercel.app'),
  title: {
    default: 'LifeLink — Emergency Blood Matching & Donor Registry',
    template: '%s | LifeLink',
  },
  description:
    'A centralized digital ecosystem connecting voluntary blood donors, patients, and healthcare networks with real-time transfusion compatibility, GPS discovery, and emergency SOS dispatch.',
  keywords: ['blood donor', 'find blood', 'emergency blood SOS', 'blood compatibility', 'blood banks india', 'LifeLink'],
  manifest: '/manifest.json',
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: 'https://blood-donor-platform-2gef.vercel.app',
    siteName: 'LifeLink',
    title: 'LifeLink — Emergency Blood Matching & Donor Registry',
    description:
      'Connect with verified voluntary blood donors in real time. Emergency SOS dispatch, live donor tracking, and AI blood group guidance.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'LifeLink — Emergency Blood Matching & Donor Registry',
    description:
      'Connect with verified voluntary blood donors in real time. Emergency SOS dispatch, live donor tracking, and AI blood group guidance.',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const hasClerkKey = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

  const appTree = (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <NotificationProvider>
            <ServiceWorkerRegister />
            <ScrollProgressBar />
            <ButtonAnimator />
            <Navbar />
            <main className="flex-1 pb-20 lg:pb-0">{children}</main>
            <Footer />
            <MobileBottomNav />
          </NotificationProvider>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );

  return (
    <html lang="en" suppressHydrationWarning className={fontSans.variable}>
      <body className={`${fontSans.className} font-sans min-h-screen flex flex-col bg-surface-light-secondary dark:bg-surface-dark text-slate-900 dark:text-slate-100 antialiased selection:bg-red-500 selection:text-white transition-colors duration-200`}>
        {hasClerkKey ? <ClerkProvider>{appTree}</ClerkProvider> : appTree}
      </body>
    </html>
  );
}
