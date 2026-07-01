"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import Navigation from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Brain, Loader2, CheckCircle2, ArrowRight, ArrowLeft } from "lucide-react";
import { toast } from "sonner";

const QUESTIONS = [
  {
    id: 1,
    question: "How often do you feel overwhelmed by academic responsibilities?",
    options: ["Rarely", "Sometimes", "Often", "Very Often"],
    category: "stress",
  },
  {
    id: 2,
    question: "Do you prefer studying alone or in groups?",
    options: ["Strongly prefer alone", "Prefer alone", "Prefer groups", "Strongly prefer groups"],
    category: "social",
  },
  {
    id: 3,
    question: "How do you typically handle stressful situations?",
    options: ["Talk to someone", "Exercise", "Listen to music", "Take a break and relax"],
    category: "coping",
  },
  {
    id: 4,
    question: "Rate your sleep quality over the past month",
    options: ["Poor", "Fair", "Good", "Excellent"],
    category: "wellness",
  },
  {
    id: 5,
    question: "How comfortable are you sharing your feelings with others?",
    options: ["Very uncomfortable", "Uncomfortable", "Comfortable", "Very comfortable"],
    category: "emotional",
  },
  {
    id: 6,
    question: "How often do you engage in physical activity?",
    options: ["Rarely", "1-2 times/week", "3-4 times/week", "Daily"],
    category: "wellness",
  },
  {
    id: 7,
    question: "When facing a problem, do you prefer to:",
    options: ["Think it through alone", "Seek advice immediately", "Research solutions", "Distract yourself"],
    category: "problem-solving",
  },
  {
    id: 8,
    question: "How do you recharge after a stressful day?",
    options: ["Solitude and rest", "Social interaction", "Creative activities", "Physical activity"],
    category: "coping",
  },
  {
    id: 9,
    question: "Rate your overall mood in the past two weeks",
    options: ["Very low", "Low", "Moderate", "High"],
    category: "emotional",
  },
  {
    id: 10,
    question: "How organized are you with your daily tasks?",
    options: ["Not organized", "Somewhat organized", "Organized", "Very organized"],
    category: "lifestyle",
  },
];

const RECOMMENDATIONS = {
  high_stress: {
    title: "High Stress Profile",
    description: "You're experiencing elevated stress levels. It's important to prioritize self-care and stress management.",
    recommendations: [
      "Practice daily meditation for 10-15 minutes",
      "Try our guided relaxation exercises",
      "Consider speaking with a counselor",
      "Use our mood tracker to identify stress patterns",
    ],
    features: ["meditation", "mood", "chat"],
  },
  social_learner: {
    title: "Social Learner",
    description: "You thrive in collaborative environments and benefit from social interaction.",
    recommendations: [
      "Join study groups and peer support communities",
      "Use our AI chat for social wellness tips",
      "Practice group meditation sessions",
      "Connect with campus wellness groups",
    ],
    features: ["chat", "goals", "meditation"],
  },
  independent_learner: {
    title: "Independent Learner",
    description: "You prefer solitary activities and self-directed learning.",
    recommendations: [
      "Explore solo meditation practices",
      "Use music therapy for focus and relaxation",
      "Track your personal wellness goals",
      "Try our breathing exercises for stress relief",
    ],
    features: ["music", "meditation", "goals"],
  },
  wellness_focused: {
    title: "Wellness Champion",
    description: "You're already prioritizing your health! Keep up the great work.",
    recommendations: [
      "Continue your exercise routine",
      "Explore advanced meditation techniques",
      "Help others by sharing your wellness journey",
      "Set new challenge goals for personal growth",
    ],
    features: ["goals", "meditation", "game"],
  },
  needs_support: {
    title: "Needing Extra Support",
    description: "You might benefit from additional wellness resources and professional support.",
    recommendations: [
      "Reach out to campus counseling services",
      "Use our AI chat for 24/7 support",
      "Start with gentle activities like music therapy",
      "Track your mood daily to identify patterns",
    ],
    features: ["chat", "mood", "resources"],
  },
};

export default function PsychometricPage() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState<any>(null);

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

  const handleAnswer = (optionIndex: number) => {
    setAnswers({ ...answers, [currentQuestion]: optionIndex });
  };

  const handleNext = () => {
    if (currentQuestion < QUESTIONS.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      calculateResults();
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const calculateResults = () => {
    // Simple algorithm to determine profile
    const categories = {
      stress: 0,
      social: 0,
      wellness: 0,
      emotional: 0,
    };

    QUESTIONS.forEach((q, idx) => {
      const answer = answers[idx] || 0;
      if (q.category in categories) {
        categories[q.category as keyof typeof categories] += answer;
      }
    });

    let profile = "wellness_focused";
    
    if (categories.stress > 8) {
      profile = "high_stress";
    } else if (categories.emotional < 4) {
      profile = "needs_support";
    } else if (categories.social > 5) {
      profile = "social_learner";
    } else if (categories.social < 3) {
      profile = "independent_learner";
    }

    setResults(RECOMMENDATIONS[profile as keyof typeof RECOMMENDATIONS]);
    setShowResults(true);
    toast.success("Assessment complete!");
  };

  const progress = ((currentQuestion + 1) / QUESTIONS.length) * 100;

  if (showResults && results) {
    return (
      <div className="min-h-screen bg-background pb-20 md:pb-0">
        <Navigation />
        <div className="container mx-auto px-4 py-16 max-w-4xl">
          <Card className="p-8 md:p-12 bg-gradient-to-br from-primary/5 via-purple-500/5 to-pink-500/5 border-2 border-primary/20 backdrop-blur-sm shadow-2xl">
            <div className="text-center mb-8">
              <div className="inline-flex p-4 rounded-full bg-gradient-to-br from-primary to-purple-600 mb-4 shadow-lg shadow-primary/25">
                <CheckCircle2 className="h-8 w-8 text-primary-foreground" />
              </div>
              <h1 className="text-4xl font-bold mb-4">{results.title}</h1>
              <p className="text-lg text-muted-foreground">{results.description}</p>
            </div>

            <div className="space-y-6 mb-8">
              <h2 className="text-2xl font-bold">Personalized Recommendations</h2>
              <ul className="space-y-3">
                {results.recommendations.map((rec: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-3 p-4 rounded-lg bg-background/50">
                    <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-4">
              <h3 className="text-xl font-bold">Suggested Features</h3>
              <div className="flex flex-wrap gap-3">
                {results.features.map((feature: string) => (
                  <Button
                    key={feature}
                    asChild
                    variant="outline"
                    className="border-2 border-primary/30 hover:bg-primary/10"
                  >
                    <a href={`/${feature}`}>
                      Explore {feature.charAt(0).toUpperCase() + feature.slice(1)}
                    </a>
                  </Button>
                ))}
              </div>
            </div>

            <div className="mt-8 flex justify-center">
              <Button onClick={() => { setShowResults(false); setCurrentQuestion(0); setAnswers({}); }}>
                Retake Assessment
              </Button>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  const question = QUESTIONS[currentQuestion];

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <Navigation />
      <div className="container mx-auto px-4 py-16 max-w-3xl">
        <div className="text-center mb-8">
          <div className="inline-flex p-4 rounded-full bg-gradient-to-br from-primary to-purple-600 mb-4 shadow-lg shadow-primary/25">
            <Brain className="h-8 w-8 text-primary-foreground" />
          </div>
          <h1 className="text-4xl font-bold mb-4">Psychometric Assessment</h1>
          <p className="text-muted-foreground mb-6">
            Answer these questions to receive personalized wellness recommendations
          </p>
          
          {/* Progress Bar */}
          <div className="w-full bg-muted rounded-full h-3 mb-2">
            <div
              className="bg-gradient-to-r from-primary to-purple-600 h-3 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-sm text-muted-foreground">
            Question {currentQuestion + 1} of {QUESTIONS.length}
          </p>
        </div>

        <Card className="p-8 shadow-2xl border-2 border-primary/20">
          <h2 className="text-2xl font-bold mb-6">{question.question}</h2>
          
          <div className="space-y-3">
            {question.options.map((option, idx) => (
              <button
                key={idx}
                onClick={() => handleAnswer(idx)}
                className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
                  answers[currentQuestion] === idx
                    ? "border-primary bg-primary/10 shadow-lg"
                    : "border-border hover:border-primary/50 hover:bg-accent"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${
                      answers[currentQuestion] === idx
                        ? "border-primary bg-primary"
                        : "border-muted-foreground"
                    }`}
                  >
                    {answers[currentQuestion] === idx && (
                      <div className="h-2 w-2 rounded-full bg-primary-foreground" />
                    )}
                  </div>
                  <span className="font-medium">{option}</span>
                </div>
              </button>
            ))}
          </div>

          <div className="flex justify-between mt-8">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentQuestion === 0}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Previous
            </Button>
            
            <Button
              onClick={handleNext}
              disabled={answers[currentQuestion] === undefined}
              className="shadow-lg shadow-primary/25"
            >
              {currentQuestion === QUESTIONS.length - 1 ? "View Results" : "Next"}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
