import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Home',
  description: 'Welcome to the Last-Mile Delivery Tracker.',
};

/**
 * Home page — placeholder for Phase 0.
 * Will be replaced with the proper landing/dashboard redirect in Phase 1+.
 */
export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-8">
      <h1 className="text-3xl font-bold tracking-tight">LastMile Delivery Tracker</h1>
      <p className="text-muted-foreground">
        Project foundation is set up. Authentication coming in Phase 1.
      </p>
    </main>
  );
}
