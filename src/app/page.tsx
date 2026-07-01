"use client";

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSession } from '@/lib/auth-client';
import Navigation from '@/components/Navigation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { MessageCircle, Heart, Target, BookOpen, Sparkles, Shield, Clock, ArrowRight, Zap, Loader2 } from 'lucide-react';

const FEATURES = [
  {
    icon: MessageCircle,
    title: 'AI Wellness Companion',
    description: 'Chat with an empathetic AI trained to understand college student struggles. Get support for stress, anxiety, and academic pressure 24/7.',
    href: '/chat',
    gradient: 'from-blue-500/20 to-cyan-500/20',
    iconColor: 'text-blue-600 dark:text-blue-400',
  },
  {
    icon: Heart,
    title: 'Mood Tracking',
    description: 'Log your daily mood and activities to identify patterns and understand what influences your emotional wellbeing.',
    href: '/mood',
    gradient: 'from-pink-500/20 to-rose-500/20',
    iconColor: 'text-pink-600 dark:text-pink-400',
  },
  {
    icon: Target,
    title: 'Wellness Goals',
    description: 'Set and track personal wellness goals. Break down big challenges into manageable steps and celebrate your progress.',
    href: '/goals',
    gradient: 'from-purple-500/20 to-violet-500/20',
    iconColor: 'text-purple-600 dark:text-purple-400',
  },
  {
    icon: BookOpen,
    title: 'Mental Health Resources',
    description: 'Access crisis support, campus counseling info, and curated resources for college students.',
    href: '/resources',
    gradient: 'from-green-500/20 to-emerald-500/20',
    iconColor: 'text-green-600 dark:text-green-400',
  },
];

const WHY_MINDSPACE = [
  {
    icon: Sparkles,
    title: 'Built for Students',
    description: 'Designed specifically for the unique challenges of college life - academics, social anxiety, homesickness, and more.',
    gradient: 'from-amber-500/10 to-orange-500/10',
  },
  {
    icon: Shield,
    title: 'Safe & Confidential',
    description: 'Your conversations and data are private. We prioritize your privacy and security.',
    gradient: 'from-blue-500/10 to-indigo-500/10',
  },
  {
    icon: Clock,
    title: 'Always Available',
    description: 'Access support whenever you need it - late night study sessions, early morning anxiety, or anytime in between.',
    gradient: 'from-green-500/10 to-teal-500/10',
  },
];

export default function Home() {
  const { data: session, isPending } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (!isPending && session?.user) {
      router.push('/dashboard');
    }
  }, [session, isPending, router]);

  if (isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (session?.user) return null;

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0 overflow-hidden">
      <Navigation />
      
      <div className="container mx-auto px-4">
        {/* Hero Section */}
        <section className="py-16 md:py-28 text-center max-w-5xl mx-auto relative gradient-blur">
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-primary/20 to-purple-500/20 border border-primary/30 text-primary px-5 py-2.5 rounded-full text-sm font-semibold mb-8 animate-fade-in backdrop-blur-sm">
              <Heart className="h-4 w-4 animate-pulse" />
              Mental Wellness for College Students
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight bg-gradient-to-br from-foreground via-foreground/90 to-foreground/70 bg-clip-text text-transparent animate-fade-in-up">
              Your Mental Health<br />Matters
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed animate-fade-in-up stagger-1">
              Navigate the ups and downs of college life with AI-powered support, mood tracking, 
              and personalized wellness tools designed just for students like you.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in-up stagger-2">
              <Button size="lg" asChild className="text-lg shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all group">
                <Link href="/chat">
                  <MessageCircle className="mr-2 h-5 w-5 group-hover:scale-110 transition-transform" />
                  Start Chatting
                  <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="text-lg border-2 hover:bg-accent group">
                <Link href="/mood">
                  <Heart className="mr-2 h-5 w-5 group-hover:scale-110 transition-transform" />
                  Track Your Mood
                </Link>
              </Button>
            </div>
            
            <div className="flex items-center justify-center gap-6 mt-8 text-sm text-muted-foreground animate-fade-in stagger-3">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                Free to use
              </div>
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4" />
                Complete privacy
              </div>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="py-20 max-w-6xl mx-auto">
          <div className="text-center mb-16 animate-fade-in-up">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Everything You Need to Thrive
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Comprehensive tools to support your mental wellness journey through college and beyond
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-6">
            {FEATURES.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Link key={feature.title} href={feature.href} className="group">
                  <Card className={`p-8 h-full hover:shadow-2xl transition-all duration-300 cursor-pointer border-2 hover:border-primary/30 bg-gradient-to-br ${feature.gradient} backdrop-blur-sm hover:-translate-y-1 animate-scale-in`}
                    style={{ animationDelay: `${index * 0.1}s` }}>
                    <div className="flex items-start gap-5">
                      <div className="p-4 rounded-2xl bg-background/80 backdrop-blur-sm group-hover:scale-110 transition-transform duration-300 shadow-lg">
                        <Icon className={`h-7 w-7 ${feature.iconColor}`} />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-bold mb-3 group-hover:text-primary transition-colors flex items-center gap-2">
                          {feature.title}
                          <ArrowRight className="h-4 w-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                        </h3>
                        <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
                      </div>
                    </div>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Why MindSpace */}
        <section className="py-20 max-w-6xl mx-auto">
          <div className="text-center mb-16 animate-fade-in-up">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Why MindSpace?
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              We understand that college is challenging. MindSpace is here to support you through it all.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6">
            {WHY_MINDSPACE.map((item, index) => {
              const Icon = item.icon;
              return (
                <Card key={item.title} className={`p-8 text-center hover:shadow-xl transition-all duration-300 border-2 hover:border-primary/20 bg-gradient-to-br ${item.gradient} backdrop-blur-sm hover:-translate-y-1 animate-scale-in`}
                  style={{ animationDelay: `${index * 0.15}s` }}>
                  <div className="inline-flex p-4 rounded-2xl bg-primary/10 mb-6 group-hover:scale-110 transition-transform">
                    <Icon className="h-7 w-7 text-primary" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">{item.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{item.description}</p>
                </Card>
              );
            })}
          </div>
        </section>

        {/* Common Struggles */}
        <section className="py-20 max-w-4xl mx-auto">
          <Card className="p-10 md:p-14 bg-gradient-to-br from-primary/5 via-purple-500/5 to-pink-500/5 border-2 border-primary/20 backdrop-blur-sm shadow-2xl animate-scale-in">
            <div className="text-center mb-10">
              <div className="inline-flex p-3 rounded-full bg-primary/10 mb-4">
                <Heart className="h-8 w-8 text-primary" />
              </div>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                You're Not Alone
              </h2>
              <p className="text-lg text-muted-foreground">
                Many college students struggle with:
              </p>
            </div>
            
            <div className="grid md:grid-cols-2 gap-6 mb-10">
              <div className="space-y-3">
                {[
                  'Academic stress and exam anxiety',
                  'Feeling overwhelmed or burned out',
                  'Homesickness and loneliness',
                  'Social anxiety and making friends'
                ].map((item, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 rounded-lg hover:bg-background/50 transition-colors animate-fade-in-up" style={{ animationDelay: `${index * 0.1}s` }}>
                    <Zap className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                    <span className="text-foreground/90">{item}</span>
                  </div>
                ))}
              </div>
              <div className="space-y-3">
                {[
                  'Imposter syndrome and self-doubt',
                  'Time management and procrastination',
                  'Relationship challenges',
                  'Life transitions and uncertainty'
                ].map((item, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 rounded-lg hover:bg-background/50 transition-colors animate-fade-in-up" style={{ animationDelay: `${(index + 4) * 0.1}s` }}>
                    <Zap className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                    <span className="text-foreground/90">{item}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="text-center">
              <Button size="lg" asChild className="shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all group">
                <Link href="/chat">
                  <MessageCircle className="mr-2 h-5 w-5 group-hover:scale-110 transition-transform" />
                  Talk to Someone Now
                  <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
            </div>
          </Card>
        </section>

        {/* CTA Section */}
        <section className="py-20 text-center max-w-3xl mx-auto relative">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-purple-500/5 to-transparent rounded-3xl blur-3xl" />
          <div className="relative z-10 animate-fade-in-up">
            <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent">
              Start Your Wellness Journey Today
            </h2>
            <p className="text-lg text-muted-foreground mb-10 leading-relaxed">
              Take the first step towards better mental health. MindSpace is here to support you 
              every step of the way.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild className="shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all group">
                <Link href="/chat">
                  <Sparkles className="mr-2 h-5 w-5 group-hover:scale-110 transition-transform" />
                  Get Started Free
                  <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="border-2 hover:bg-accent group">
                <Link href="/resources">
                  <BookOpen className="mr-2 h-5 w-5 group-hover:scale-110 transition-transform" />
                  View Resources
                </Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Disclaimer */}
        <section className="py-12 max-w-4xl mx-auto animate-fade-in">
          <Card className="p-6 bg-muted/30 backdrop-blur-sm border-muted-foreground/20">
            <p className="text-sm text-muted-foreground text-center leading-relaxed">
              <strong className="text-foreground">Important:</strong> MindSpace provides support and resources but is not a substitute 
              for professional mental health care. If you're experiencing a crisis, please contact the{' '}
              <a href="tel:988" className="text-primary hover:underline font-medium">988 Suicide & Crisis Lifeline</a>
              {' '}or visit your campus counseling center immediately.
            </p>
          </Card>
        </section>
      </div>
    </div>
  );
}