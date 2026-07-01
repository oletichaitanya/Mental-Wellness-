"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import Navigation from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Play, Pause, RotateCcw, Loader2, Brain, Heart, Moon, Wind, Flower2 } from "lucide-react";
import { toast } from "sonner";

const MEDITATIONS = [
  {
    id: 1,
    title: "Breathing Exercise",
    description: "5-minute guided breathing to reduce stress and anxiety",
    duration: 300,
    icon: Wind,
    gradient: "from-blue-500/20 to-cyan-500/20",
    instructions: [
      "Find a comfortable seated position",
      "Close your eyes gently",
      "Inhale deeply through your nose for 4 seconds",
      "Hold your breath for 4 seconds",
      "Exhale slowly through your mouth for 6 seconds",
      "Repeat this cycle, focusing only on your breath",
    ],
  },
  {
    id: 2,
    title: "Body Scan Meditation",
    description: "10-minute practice to release tension and promote relaxation",
    duration: 600,
    icon: Heart,
    gradient: "from-pink-500/20 to-rose-500/20",
    instructions: [
      "Lie down or sit comfortably",
      "Close your eyes and take three deep breaths",
      "Focus your attention on your toes, notice any sensations",
      "Slowly move your attention up through your body",
      "Notice each area: feet, legs, torso, arms, neck, head",
      "Release any tension you find as you breathe out",
    ],
  },
  {
    id: 3,
    title: "Mindfulness Meditation",
    description: "7-minute practice to cultivate present moment awareness",
    duration: 420,
    icon: Brain,
    gradient: "from-purple-500/20 to-violet-500/20",
    instructions: [
      "Sit in a comfortable position with back straight",
      "Close your eyes and bring attention to your breath",
      "Notice thoughts arise without judgment",
      "Gently return focus to your breath when mind wanders",
      "Observe sensations, sounds, and feelings as they come",
      "Rest in the present moment with gentle awareness",
    ],
  },
  {
    id: 4,
    title: "Sleep Meditation",
    description: "15-minute guided practice to prepare for restful sleep",
    duration: 900,
    icon: Moon,
    gradient: "from-indigo-500/20 to-blue-500/20",
    instructions: [
      "Lie down in bed in a comfortable sleeping position",
      "Close your eyes and take slow, deep breaths",
      "Release all tension from your body",
      "Imagine a wave of relaxation flowing through you",
      "Let go of all thoughts and worries from the day",
      "Allow yourself to drift into peaceful sleep",
    ],
  },
  {
    id: 5,
    title: "Gratitude Meditation",
    description: "8-minute practice to cultivate appreciation and positivity",
    duration: 480,
    icon: Flower2,
    gradient: "from-green-500/20 to-emerald-500/20",
    instructions: [
      "Sit comfortably and close your eyes",
      "Take a few deep, calming breaths",
      "Think of three things you're grateful for today",
      "Feel the warmth of gratitude in your heart",
      "Send appreciation to yourself and others",
      "Carry this feeling of gratitude with you",
    ],
  },
];

export default function MeditationPage() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const [selectedMeditation, setSelectedMeditation] = useState<number | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [showInstructions, setShowInstructions] = useState(false);

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.push("/login");
    }
  }, [session, isPending, router]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((time) => {
          if (time <= 1) {
            setIsActive(false);
            toast.success("Meditation complete! Great job!");
            return 0;
          }
          return time - 1;
        });
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  if (isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!session?.user) return null;

  const startMeditation = (meditation: typeof MEDITATIONS[0]) => {
    setSelectedMeditation(meditation.id);
    setTimeLeft(meditation.duration);
    setIsActive(true);
    setShowInstructions(true);
    toast.success(`Starting ${meditation.title}`);
  };

  const togglePause = () => {
    setIsActive(!isActive);
  };

  const resetMeditation = () => {
    const meditation = MEDITATIONS.find((m) => m.id === selectedMeditation);
    if (meditation) {
      setTimeLeft(meditation.duration);
      setIsActive(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const currentMeditation = MEDITATIONS.find((m) => m.id === selectedMeditation);
  const progress = currentMeditation ? ((currentMeditation.duration - timeLeft) / currentMeditation.duration) * 100 : 0;

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <Navigation />

      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-12 animate-fade-in-up">
          <div className="inline-flex p-4 rounded-full bg-gradient-to-br from-primary to-purple-600 mb-4 shadow-lg shadow-primary/25">
            <Brain className="h-8 w-8 text-primary-foreground" />
          </div>
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-br from-foreground via-foreground/90 to-foreground/70 bg-clip-text text-transparent">
            Guided Meditation
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Practice mindfulness and reduce stress with guided meditation sessions
          </p>
        </div>

        {!showInstructions ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
            {MEDITATIONS.map((meditation, index) => {
              const Icon = meditation.icon;
              return (
                <Card
                  key={meditation.id}
                  className={`p-8 bg-gradient-to-br ${meditation.gradient} border-2 hover:border-primary/30 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 animate-scale-in`}
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="text-center">
                    <div className="inline-flex p-4 rounded-2xl bg-background/80 backdrop-blur-sm shadow-lg mb-4">
                      <Icon className="h-8 w-8 text-primary" />
                    </div>
                    <h3 className="text-xl font-bold mb-2">{meditation.title}</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      {meditation.description}
                    </p>
                    <div className="mb-6">
                      <span className="text-2xl font-bold text-primary">
                        {Math.floor(meditation.duration / 60)} min
                      </span>
                    </div>
                    <Button
                      onClick={() => startMeditation(meditation)}
                      className="w-full shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30"
                    >
                      <Play className="mr-2 h-4 w-4" />
                      Start Session
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="max-w-3xl mx-auto">
            <Card className="p-8 md:p-12 bg-gradient-to-br from-primary/5 via-purple-500/5 to-pink-500/5 border-2 border-primary/20 backdrop-blur-sm shadow-2xl">
              {currentMeditation && (
                <>
                  <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold mb-4">{currentMeditation.title}</h2>
                    
                    {/* Timer Display */}
                    <div className="relative inline-flex items-center justify-center mb-6">
                      <svg className="w-48 h-48 transform -rotate-90">
                        <circle
                          cx="96"
                          cy="96"
                          r="88"
                          stroke="currentColor"
                          strokeWidth="8"
                          fill="none"
                          className="text-muted"
                        />
                        <circle
                          cx="96"
                          cy="96"
                          r="88"
                          stroke="currentColor"
                          strokeWidth="8"
                          fill="none"
                          strokeDasharray={`${2 * Math.PI * 88}`}
                          strokeDashoffset={`${2 * Math.PI * 88 * (1 - progress / 100)}`}
                          className="text-primary transition-all duration-1000"
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute">
                        <p className="text-5xl font-bold">{formatTime(timeLeft)}</p>
                      </div>
                    </div>

                    {/* Controls */}
                    <div className="flex justify-center gap-4 mb-8">
                      <Button
                        size="lg"
                        onClick={togglePause}
                        className="shadow-lg shadow-primary/25"
                      >
                        {isActive ? (
                          <>
                            <Pause className="mr-2 h-5 w-5" />
                            Pause
                          </>
                        ) : (
                          <>
                            <Play className="mr-2 h-5 w-5" />
                            Resume
                          </>
                        )}
                      </Button>
                      <Button
                        size="lg"
                        variant="outline"
                        onClick={resetMeditation}
                      >
                        <RotateCcw className="mr-2 h-5 w-5" />
                        Reset
                      </Button>
                    </div>
                  </div>

                  {/* Instructions */}
                  <div className="space-y-4">
                    <h3 className="text-xl font-bold">Guided Steps</h3>
                    <ul className="space-y-3">
                      {currentMeditation.instructions.map((instruction, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-3 p-4 rounded-lg bg-background/50"
                        >
                          <div className="h-6 w-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <span className="text-sm font-bold text-primary">{idx + 1}</span>
                          </div>
                          <span className="text-foreground/90">{instruction}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8 text-center">
                    <Button
                      variant="ghost"
                      onClick={() => {
                        setShowInstructions(false);
                        setIsActive(false);
                        setSelectedMeditation(null);
                      }}
                    >
                      Back to Sessions
                    </Button>
                  </div>
                </>
              )}
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
