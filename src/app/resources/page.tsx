"use client";

import Navigation from '@/components/Navigation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Phone, ExternalLink, Heart, BookOpen, Video, Users } from 'lucide-react';

const CRISIS_RESOURCES = [
  {
    name: '988 Suicide & Crisis Lifeline',
    description: '24/7 free and confidential support for people in distress',
    contact: '988',
    type: 'Call or Text',
    icon: Phone,
  },
  {
    name: 'Crisis Text Line',
    description: 'Free 24/7 support for those in crisis',
    contact: 'Text HOME to 741741',
    type: 'Text',
    icon: Phone,
  },
  {
    name: 'SAMHSA National Helpline',
    description: 'Treatment referral and information service',
    contact: '1-800-662-4357',
    type: 'Call',
    icon: Phone,
  },
];

const CAMPUS_RESOURCES = [
  {
    title: 'Campus Counseling Center',
    description: 'Free or low-cost mental health services for students',
    tips: [
      'Most colleges offer 6-12 free sessions per year',
      'Confidential and professional support',
      'Can provide referrals for ongoing treatment',
    ],
    icon: Heart,
  },
  {
    title: 'Student Health Services',
    description: 'Medical care including mental health assessments',
    tips: [
      'Can prescribe medications if needed',
      'Often covered by student health fees',
      'Good first stop for physical symptoms of stress',
    ],
    icon: Heart,
  },
  {
    title: 'Academic Advising',
    description: 'Help managing academic stress and workload',
    tips: [
      'Discuss course load adjustments',
      'Learn about medical withdrawals if needed',
      'Connect with tutoring and study resources',
    ],
    icon: BookOpen,
  },
  {
    title: 'Peer Support Groups',
    description: 'Connect with other students facing similar challenges',
    tips: [
      'Many campuses have groups for anxiety, depression, grief',
      'LGBTQ+ support groups and cultural affinity groups',
      'Check your student activities office for listings',
    ],
    icon: Users,
  },
];

const ONLINE_RESOURCES = [
  {
    name: 'Headspace for Students',
    description: 'Free meditation and mindfulness app for students',
    url: 'https://www.headspace.com/students',
  },
  {
    name: 'Active Minds',
    description: 'Mental health awareness and advocacy for young adults',
    url: 'https://www.activeminds.org',
  },
  {
    name: 'The Jed Foundation',
    description: 'Emotional health and suicide prevention for teens and young adults',
    url: 'https://jedfoundation.org',
  },
  {
    name: 'ULifeline',
    description: 'Anonymous mental health screening and resources',
    url: 'https://www.ulifeline.org',
  },
  {
    name: 'Therapy for Black Girls',
    description: 'Mental health resources for Black women and girls',
    url: 'https://therapyforblackgirls.com',
  },
  {
    name: 'The Trevor Project',
    description: 'Crisis support for LGBTQ+ youth',
    url: 'https://www.thetrevorproject.org',
  },
];

export default function ResourcesPage() {
  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <Navigation />
      <div className="container mx-auto px-4 py-8 max-w-5xl space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold">Mental Health Resources</h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            You're not alone. Help is available 24/7. These resources are here to support you.
          </p>
        </div>

        {/* Crisis Resources */}
        <div className="space-y-4">
          <div className="bg-destructive/10 border-2 border-destructive rounded-lg p-6">
            <h2 className="text-xl font-bold text-destructive mb-4 flex items-center gap-2">
              <Phone className="h-5 w-5" />
              Crisis Support - Get Help Now
            </h2>
            <p className="text-sm mb-4">
              If you're in crisis or experiencing thoughts of suicide, please reach out immediately:
            </p>
            <div className="grid gap-3">
              {CRISIS_RESOURCES.map((resource) => {
                const Icon = resource.icon;
                return (
                  <Card key={resource.name} className="p-4">
                    <div className="flex items-start gap-3">
                      <Icon className="h-5 w-5 text-destructive mt-1" />
                      <div className="flex-1">
                        <h3 className="font-semibold">{resource.name}</h3>
                        <p className="text-sm text-muted-foreground mb-2">
                          {resource.description}
                        </p>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">{resource.type}:</span>
                          <span className="text-sm font-bold text-destructive">
                            {resource.contact}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>

        {/* Campus Resources */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold">Campus Resources</h2>
          <p className="text-muted-foreground">
            Your college offers various support services - take advantage of them!
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            {CAMPUS_RESOURCES.map((resource) => {
              const Icon = resource.icon;
              return (
                <Card key={resource.title} className="p-6">
                  <div className="flex items-start gap-3 mb-3">
                    <Icon className="h-6 w-6 text-primary" />
                    <div>
                      <h3 className="font-semibold text-lg">{resource.title}</h3>
                      <p className="text-sm text-muted-foreground">
                        {resource.description}
                      </p>
                    </div>
                  </div>
                  <ul className="space-y-1">
                    {resource.tips.map((tip, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <span className="text-primary mt-1">•</span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Online Resources */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold">Online Resources & Apps</h2>
          <p className="text-muted-foreground">
            Helpful websites, apps, and organizations for mental health support
          </p>
          <div className="grid md:grid-cols-2 gap-3">
            {ONLINE_RESOURCES.map((resource) => (
              <Card key={resource.name} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <h3 className="font-semibold">{resource.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {resource.description}
                    </p>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    asChild
                    className="flex-shrink-0"
                  >
                    <a
                      href={resource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Visit ${resource.name}`}
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Self-Care Tips */}
        <Card className="p-6 bg-primary/5 border-primary/20">
          <h2 className="text-xl font-bold mb-4">Quick Self-Care Tips</h2>
          <div className="grid md:grid-cols-2 gap-3 text-sm">
            <div className="space-y-2">
              <p className="font-medium">🧘 Mindfulness & Relaxation:</p>
              <ul className="space-y-1 text-muted-foreground ml-6">
                <li>• Try 5 minutes of deep breathing</li>
                <li>• Progressive muscle relaxation</li>
                <li>• Guided meditation apps</li>
              </ul>
            </div>
            <div className="space-y-2">
              <p className="font-medium">💪 Physical Wellness:</p>
              <ul className="space-y-1 text-muted-foreground ml-6">
                <li>• Aim for 7-9 hours of sleep</li>
                <li>• Regular exercise (even just walking)</li>
                <li>• Stay hydrated and eat regularly</li>
              </ul>
            </div>
            <div className="space-y-2">
              <p className="font-medium">🤝 Social Connection:</p>
              <ul className="space-y-1 text-muted-foreground ml-6">
                <li>• Reach out to a friend</li>
                <li>• Join clubs or groups</li>
                <li>• Video call family</li>
              </ul>
            </div>
            <div className="space-y-2">
              <p className="font-medium">📚 Academic Balance:</p>
              <ul className="space-y-1 text-muted-foreground ml-6">
                <li>• Break tasks into smaller steps</li>
                <li>• Use a planner or calendar</li>
                <li>• Take regular study breaks</li>
              </ul>
            </div>
          </div>
        </Card>

        {/* Disclaimer */}
        <Card className="p-4 bg-muted">
          <p className="text-sm text-muted-foreground">
            <strong>Important:</strong> This app and its AI features are designed to provide support and information, 
            but they are not a substitute for professional mental health care. If you're experiencing a mental health 
            crisis, please contact one of the crisis resources listed above or visit your nearest emergency room.
          </p>
        </Card>
      </div>
    </div>
  );
}
