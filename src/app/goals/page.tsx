"use client";

import WellnessGoals from '@/components/WellnessGoals';
import Navigation from '@/components/Navigation';

export default function GoalsPage() {
  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <Navigation />
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <WellnessGoals />
      </div>
    </div>
  );
}
