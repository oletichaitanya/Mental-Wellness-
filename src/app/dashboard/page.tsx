"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useSession } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Navigation from "@/components/Navigation";
import {
  Brain,
  Music,
  Sparkles,
  Mic,
  Gamepad2,
  MessageCircle,
  Heart,
  Target,
  Loader2,
  Zap,
} from "lucide-react";

const FEATURES = [
  {
    icon: Brain,
    title: "Psychometric Test",
    description: "Discover your personality traits and get personalized wellness recommendations",
    href: "/psychometric",
    gradient: "from-blue-500/20 to-cyan-500/20",
    iconColor: "text-blue-600 dark:text-blue-400",
  },
  {
    icon: Music,
    title: "Music Therapy",
    description: "Listen to curated playlists designed to improve your mood and reduce stress",
    href: "/music",
    gradient: "from-purple-500/20 to-violet-500/20",
    iconColor: "text-purple-600 dark:text-purple-400",
  },
  {
    icon: Sparkles,
    title: "Guided Meditation",
    description: "Practice mindfulness with guided meditation sessions for relaxation",
    href: "/meditation",
    gradient: "from-green-500/20 to-emerald-500/20",
    iconColor: "text-green-600 dark:text-green-400",
  },
  {
    icon: Mic,
    title: "Voice Assistant",
    description: "Talk to our AI wellness companion using your voice for hands-free support",
    href: "/voice-assistant",
    gradient: "from-orange-500/20 to-amber-500/20",
    iconColor: "text-orange-600 dark:text-orange-400",
  },
  {
    icon: Gamepad2,
    title: "Wellness Game",
    description: "Play interactive games designed to reduce anxiety and improve focus",
    href: "/game",
    gradient: "from-pink-500/20 to-rose-500/20",
    iconColor: "text-pink-600 dark:text-pink-400",
  },
  {
    icon: MessageCircle,
    title: "AI Chat",
    description: "Chat with an empathetic AI trained for college student challenges",
    href: "/chat",
    gradient: "from-indigo-500/20 to-blue-500/20",
    iconColor: "text-indigo-600 dark:text-indigo-400",
  },
  {
    icon: Heart,
    title: "Mood Tracker",
    description: "Log your daily mood and identify patterns in your emotional wellbeing",
    href: "/mood",
    gradient: "from-red-500/20 to-pink-500/20",
    iconColor: "text-red-600 dark:text-red-400",
  },
  {
    icon: Target,
    title: "Wellness Goals",
    description: "Set and track personal wellness goals to stay motivated",
    href: "/goals",
    gradient: "from-teal-500/20 to-cyan-500/20",
    iconColor: "text-teal-600 dark:text-teal-400",
  },
];

export default function DashboardPage() {
  const { data: session, isPending } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.push("/login");
    }
  }, [session, isPending, router]);

  if (isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!session?.user) return null;

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <Navigation />

      <div className="container mx-auto px-4 py-16">
        {/* Welcome Header */}
        <div className="text-center mb-16 animate-fade-in-up">
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-primary/20 to-purple-500/20 border border-primary/30 text-primary px-5 py-2.5 rounded-full text-sm font-semibold mb-6 backdrop-blur-sm">
            <Sparkles className="h-4 w-4 animate-pulse" />
            Personalized Wellness Dashboard
          </div>
          <h1 className="text-5xl md:text-6xl font-bold mb-4 bg-gradient-to-br from-foreground via-foreground/90 to-foreground/70 bg-clip-text text-transparent">
            Welcome back, {session.user.name}!
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Your personalized mental wellness journey continues. Choose from our comprehensive tools designed specifically for you.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
          {FEATURES.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Link key={feature.title} href={feature.href} className="group">
                <Card
                  className={`p-8 h-full hover:shadow-2xl transition-all duration-300 cursor-pointer border-2 hover:border-primary/30 bg-gradient-to-br ${feature.gradient} backdrop-blur-sm hover:-translate-y-1 animate-scale-in`}
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="flex flex-col items-center text-center gap-4">
                    <div className="p-4 rounded-2xl bg-background/80 backdrop-blur-sm group-hover:scale-110 transition-transform duration-300 shadow-lg">
                      <Icon className={`h-8 w-8 ${feature.iconColor}`} />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors">
                        {feature.title}
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}