"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import Navigation from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Gamepad2, Loader2, RotateCcw, Trophy, Zap, Star, Flame, Settings } from "lucide-react";
import { toast } from "sonner";

const COLORS = [
  { name: "red", class: "bg-red-500", active: "bg-red-600", sound: 261.63 },
  { name: "blue", class: "bg-blue-500", active: "bg-blue-600", sound: 329.63 },
  { name: "green", class: "bg-green-500", active: "bg-green-600", sound: 392.00 },
  { name: "yellow", class: "bg-yellow-500", active: "bg-yellow-600", sound: 523.25 },
];

const DIFFICULTY_LEVELS = [
  { name: "Easy", speed: 600, label: "Relaxed pace" },
  { name: "Medium", speed: 450, label: "Moderate challenge" },
  { name: "Hard", speed: 300, label: "Fast and focused" },
];

export default function GamePage() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const [sequence, setSequence] = useState<number[]>([]);
  const [playerSequence, setPlayerSequence] = useState<number[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isShowingSequence, setIsShowingSequence] = useState(false);
  const [activeColor, setActiveColor] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [difficulty, setDifficulty] = useState(1);
  const [showSettings, setShowSettings] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.push("/login");
    }
  }, [session, isPending, router]);

  useEffect(() => {
    const savedHighScore = localStorage.getItem("memoryGameHighScore");
    const savedBestStreak = localStorage.getItem("memoryGameBestStreak");
    if (savedHighScore) setHighScore(parseInt(savedHighScore));
    if (savedBestStreak) setBestStreak(parseInt(savedBestStreak));

    // Initialize Web Audio API
    if (typeof window !== 'undefined') {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }

    return () => {
      audioContextRef.current?.close();
    };
  }, []);

  if (isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!session?.user) return null;

  const playSound = (frequency: number, duration: number = 200) => {
    if (!audioContextRef.current) return;

    const oscillator = audioContextRef.current.createOscillator();
    const gainNode = audioContextRef.current.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContextRef.current.destination);

    oscillator.frequency.value = frequency;
    oscillator.type = 'sine';

    gainNode.gain.setValueAtTime(0.3, audioContextRef.current.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContextRef.current.currentTime + duration / 1000);

    oscillator.start(audioContextRef.current.currentTime);
    oscillator.stop(audioContextRef.current.currentTime + duration / 1000);
  };

  const playSuccessSound = () => {
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      setTimeout(() => playSound(freq, 150), i * 100);
    });
  };

  const playErrorSound = () => {
    playSound(200, 400);
  };

  const startGame = () => {
    setSequence([]);
    setPlayerSequence([]);
    setScore(0);
    setStreak(0);
    setGameOver(false);
    setIsPlaying(true);
    nextRound([]);
  };

  const nextRound = (currentSequence: number[]) => {
    const newSequence = [...currentSequence, Math.floor(Math.random() * 4)];
    setSequence(newSequence);
    setPlayerSequence([]);
    showSequence(newSequence);
  };

  const showSequence = async (seq: number[]) => {
    setIsShowingSequence(true);
    const speed = DIFFICULTY_LEVELS[difficulty].speed;
    
    await new Promise((resolve) => setTimeout(resolve, 800));
    
    for (let i = 0; i < seq.length; i++) {
      await new Promise((resolve) => setTimeout(resolve, speed - 200));
      setActiveColor(seq[i]);
      playSound(COLORS[seq[i]].sound, speed - 100);
      await new Promise((resolve) => setTimeout(resolve, speed - 100));
      setActiveColor(null);
    }
    
    setIsShowingSequence(false);
  };

  const handleColorClick = (colorIndex: number) => {
    if (isShowingSequence || !isPlaying || gameOver) return;

    setActiveColor(colorIndex);
    playSound(COLORS[colorIndex].sound);
    setTimeout(() => setActiveColor(null), 200);

    const newPlayerSequence = [...playerSequence, colorIndex];
    setPlayerSequence(newPlayerSequence);

    if (newPlayerSequence[newPlayerSequence.length - 1] !== sequence[newPlayerSequence.length - 1]) {
      playErrorSound();
      endGame();
      return;
    }

    if (newPlayerSequence.length === sequence.length) {
      const newScore = score + 1;
      const newStreak = streak + 1;
      
      setScore(newScore);
      setStreak(newStreak);
      playSuccessSound();
      
      if (newScore > highScore) {
        setHighScore(newScore);
        localStorage.setItem("memoryGameHighScore", newScore.toString());
        toast.success("🎉 New high score!");
      }
      
      if (newStreak > bestStreak) {
        setBestStreak(newStreak);
        localStorage.setItem("memoryGameBestStreak", newStreak.toString());
      }
      
      if (newScore % 5 === 0 && newScore > 0) {
        toast.success(`🔥 Amazing! ${newScore} levels completed!`);
      }
      
      setTimeout(() => {
        nextRound(sequence);
      }, 1000);
    }
  };

  const endGame = () => {
    setGameOver(true);
    setIsPlaying(false);
    if (score >= highScore && score > 0) {
      toast.success(`🏆 Incredible! You matched your best score of ${score}!`);
    } else {
      toast.error(`Game Over! You reached level ${score}. Keep practicing!`);
    }
  };

  const resetGame = () => {
    startGame();
  };

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <Navigation />

      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-12 animate-fade-in-up">
          <div className="inline-flex p-4 rounded-full bg-gradient-to-br from-primary to-purple-600 mb-4 shadow-lg shadow-primary/25">
            <Gamepad2 className="h-8 w-8 text-primary-foreground" />
          </div>
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-br from-foreground via-foreground/90 to-foreground/70 bg-clip-text text-transparent">
            Memory Challenge
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Train your focus and memory with this engaging pattern game - great for reducing stress!
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Card className="p-4 bg-primary/10 border-2 border-primary/30">
              <div className="text-center">
                <Star className="h-5 w-5 text-primary mx-auto mb-2" />
                <p className="text-2xl font-bold text-primary">{score}</p>
                <p className="text-xs text-muted-foreground">Current Score</p>
              </div>
            </Card>
            <Card className="p-4 bg-gradient-to-br from-amber-500/10 to-yellow-500/10 border-2 border-amber-500/30">
              <div className="text-center">
                <Trophy className="h-5 w-5 text-amber-500 mx-auto mb-2" />
                <p className="text-2xl font-bold text-amber-500">{highScore}</p>
                <p className="text-xs text-muted-foreground">High Score</p>
              </div>
            </Card>
            <Card className="p-4 bg-gradient-to-br from-orange-500/10 to-red-500/10 border-2 border-orange-500/30">
              <div className="text-center">
                <Flame className="h-5 w-5 text-orange-500 mx-auto mb-2" />
                <p className="text-2xl font-bold text-orange-500">{streak}</p>
                <p className="text-xs text-muted-foreground">Current Streak</p>
              </div>
            </Card>
            <Card className="p-4 bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-2 border-purple-500/30">
              <div className="text-center">
                <Zap className="h-5 w-5 text-purple-500 mx-auto mb-2" />
                <p className="text-2xl font-bold text-purple-500">{bestStreak}</p>
                <p className="text-xs text-muted-foreground">Best Streak</p>
              </div>
            </Card>
          </div>

          {/* Game Board */}
          <Card className="p-8 md:p-12 bg-gradient-to-br from-primary/5 via-purple-500/5 to-pink-500/5 border-2 border-primary/20 backdrop-blur-sm shadow-2xl">
            {!isPlaying && !gameOver ? (
              <div className="text-center">
                <Zap className="h-16 w-16 text-primary mx-auto mb-6 animate-pulse" />
                <h2 className="text-3xl font-bold mb-4">Memory Challenge</h2>
                <p className="text-muted-foreground mb-8 max-w-md mx-auto leading-relaxed">
                  Watch the sequence of colors light up with musical tones, then repeat them in the same order. Each round adds one more!
                </p>

                {/* Difficulty Selector */}
                <div className="mb-8">
                  <p className="text-sm font-semibold mb-3">Select Difficulty:</p>
                  <div className="flex gap-3 justify-center flex-wrap">
                    {DIFFICULTY_LEVELS.map((level, idx) => (
                      <Button
                        key={idx}
                        variant={difficulty === idx ? "default" : "outline"}
                        onClick={() => setDifficulty(idx)}
                        className="flex-col h-auto py-3"
                      >
                        <span className="font-bold">{level.name}</span>
                        <span className="text-xs opacity-75">{level.label}</span>
                      </Button>
                    ))}
                  </div>
                </div>

                <Button
                  size="lg"
                  onClick={startGame}
                  className="shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30"
                >
                  <Gamepad2 className="mr-2 h-5 w-5" />
                  Start Game
                </Button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-4 mb-8 max-w-2xl mx-auto">
                  {COLORS.map((color, index) => (
                    <button
                      key={color.name}
                      onClick={() => handleColorClick(index)}
                      disabled={isShowingSequence || gameOver}
                      className={`h-32 md:h-40 rounded-2xl transition-all duration-150 transform shadow-xl ${
                        activeColor === index 
                          ? `${color.active} scale-95 shadow-2xl` 
                          : color.class
                      } ${
                        isShowingSequence || gameOver 
                          ? "opacity-50 cursor-not-allowed" 
                          : "hover:brightness-110 hover:scale-105 active:scale-95"
                      }`}
                      style={{
                        boxShadow: activeColor === index 
                          ? `0 0 30px ${color.class.replace('bg-', 'rgba(').replace('-500', ', 0.6)')}` 
                          : undefined
                      }}
                    />
                  ))}
                </div>

                {gameOver && (
                  <div className="text-center space-y-4 animate-fade-in">
                    <div className="space-y-2">
                      <h3 className="text-3xl font-bold text-destructive">Game Over!</h3>
                      <p className="text-xl text-muted-foreground">
                        Level {score} completed
                      </p>
                      {score >= highScore && score > 0 && (
                        <p className="text-lg text-amber-500 font-semibold animate-pulse">
                          🏆 New Personal Best!
                        </p>
                      )}
                      {streak >= 5 && (
                        <p className="text-primary">
                          🔥 {streak} perfect rounds in a row!
                        </p>
                      )}
                    </div>
                    <Button
                      size="lg"
                      onClick={resetGame}
                      className="shadow-lg shadow-primary/25"
                    >
                      <RotateCcw className="mr-2 h-5 w-5" />
                      Play Again
                    </Button>
                  </div>
                )}

                {isShowingSequence && (
                  <div className="text-center animate-fade-in">
                    <Loader2 className="h-10 w-10 animate-spin text-primary mx-auto mb-3" />
                    <p className="text-lg font-semibold">Watch carefully...</p>
                    <p className="text-sm text-muted-foreground">Level {score + 1}</p>
                  </div>
                )}

                {isPlaying && !isShowingSequence && !gameOver && (
                  <div className="text-center">
                    <p className="text-lg font-semibold mb-2">Your Turn!</p>
                    <div className="flex items-center justify-center gap-2">
                      <div className="flex gap-1">
                        {Array.from({ length: sequence.length }).map((_, i) => (
                          <div
                            key={i}
                            className={`h-3 w-3 rounded-full ${
                              i < playerSequence.length
                                ? 'bg-primary'
                                : 'bg-muted'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {playerSequence.length}/{sequence.length}
                      </span>
                    </div>
                  </div>
                )}
              </>
            )}
          </Card>

          {/* Instructions */}
          <Card className="mt-8 p-6 bg-background/50">
            <h3 className="font-bold mb-4 flex items-center gap-2">
              <Zap className="h-5 w-5 text-primary" />
              How to Play:
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>1. Watch and listen as the sequence lights up with musical tones</li>
              <li>2. Click the colors in the exact same order</li>
              <li>3. Each level adds one more color to remember</li>
              <li>4. Build streaks for bonus satisfaction!</li>
              <li>5. Choose your difficulty level for the perfect challenge</li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}