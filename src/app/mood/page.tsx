"use client";

import MoodTracker from '@/components/MoodTracker';
import Navigation from '@/components/Navigation';

export default function MoodPage() {
  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <Navigation />
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <MoodTracker />
      </div>
    </div>
  );
}
