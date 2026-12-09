import type { Metadata } from 'next';
import './globals.css';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'CineScale — Premier Cinema Ticketing & Theatrical Reservation',
  description: 'Architectural Dark Luxury Ticketing Experience powered by Obsidian Reserve Design System.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-surface font-sans text-on-surface antialiased min-h-screen flex flex-col">
        {/* Global Navigation Header */}
        <header className="fixed top-0 left-0 w-full z-50 bg-surface/90 backdrop-blur-xl border-b border-surface-container-high">
          <div className="h-20 w-full px-4 md:px-12 flex items-center justify-between gap-4">
            <Link href="/" className="flex items-center gap-3 transition-opacity hover:opacity-90">
              <div className="w-8 h-8 rounded bg-primary-container flex items-center justify-center font-bold text-on-primary-container text-sm shadow-md">
                CS
              </div>
              <span className="font-bold text-xl uppercase tracking-widest text-on-surface hidden sm:inline-block">
                CineScale
              </span>
            </Link>

            <nav className="hidden lg:flex items-center gap-6">
              <Link
                href="/"
                className="font-medium text-sm text-on-surface hover:text-primary transition-colors px-3 py-1.5 rounded-lg"
              >
                Now Showing
              </Link>
              <Link
                href="/booking/st-1715/seats"
                className="font-medium text-sm text-on-surface-variant hover:text-on-surface transition-colors px-3 py-1.5"
              >
                Auditorium Matrix
              </Link>
              <a
                href="#cinemas"
                className="font-medium text-sm text-on-surface-variant hover:text-on-surface transition-colors px-3 py-1.5"
              >
                Cinemas
              </a>
              <a
                href="#promotions"
                className="font-medium text-sm text-on-surface-variant hover:text-on-surface transition-colors px-3 py-1.5"
              >
                Promotions
              </a>
            </nav>

            <div className="flex items-center gap-4">
              <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 bg-surface-container-low border border-surface-container-high rounded cursor-pointer text-on-surface text-xs font-medium">
                <span className="material-symbols-outlined text-[18px] text-secondary">location_on</span>
                <span>Ho Chi Minh City</span>
                <span className="material-symbols-outlined text-[16px] text-tertiary">expand_more</span>
              </div>

              <div className="hidden sm:flex items-center bg-surface-container-lowest border border-surface-container-high rounded px-3 py-1.5">
                <span className="material-symbols-outlined text-[18px] text-tertiary mr-2">search</span>
                <input
                  type="text"
                  placeholder="Search film, cinema..."
                  className="bg-transparent border-0 text-xs text-on-surface placeholder:text-tertiary focus:outline-none w-32 xl:w-48"
                />
              </div>

              <button className="bg-primary-container text-on-primary-container hover:bg-primary-container/90 text-xs font-semibold px-4 py-1.5 rounded transition-colors flex items-center justify-center">
                Sign In
              </button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 pt-20 flex flex-col">{children}</main>

        {/* Global Footer */}
        <footer className="w-full bg-surface-container-lowest border-t border-surface-container-high py-12 mt-auto">
          <div className="w-full px-4 md:px-12">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center pb-8 border-b border-surface-container-high">
              <div className="md:col-span-4 flex items-center gap-3">
                <div className="w-6 h-6 rounded bg-primary-container flex items-center justify-center font-bold text-on-primary-container text-xs">
                  CS
                </div>
                <span className="font-bold text-base uppercase tracking-wider text-on-surface">CineScale</span>
              </div>
              <div className="md:col-span-8 flex flex-wrap items-center justify-start md:justify-end gap-3 text-xs">
                <span className="text-[11px] font-bold uppercase tracking-widest text-on-surface-variant">Exhibition Standards:</span>
                <span className="px-2.5 py-1 rounded bg-surface-container border border-surface-container-high text-[11px] font-bold uppercase text-tertiary">IMAX with Laser</span>
                <span className="px-2.5 py-1 rounded bg-surface-container border border-surface-container-high text-[11px] font-bold uppercase text-tertiary">Dolby Cinema</span>
                <span className="px-2.5 py-1 rounded bg-surface-container border border-surface-container-high text-[11px] font-bold uppercase text-tertiary">4DX ScreenX</span>
              </div>
            </div>
            <div className="pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-on-surface-variant">
              <p>© 2026 CineScale Theatres Corporation. All Rights Reserved. AWS Auto Scaling High-Performance Demo.</p>
              <div className="flex items-center gap-6 text-tertiary">
                <a href="#" className="hover:text-on-surface transition-colors">Privacy Policy</a>
                <a href="#" className="hover:text-on-surface transition-colors">Terms of Ticketing</a>
                <a href="#" className="hover:text-on-surface transition-colors">VIP Standards</a>
              </div>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
