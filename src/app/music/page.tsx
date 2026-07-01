"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import Navigation from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Music, Play, Pause, Loader2, Heart, Brain, Zap, Moon, Volume2, SkipForward, SkipBack } from "lucide-react";
import { toast } from "sonner";

// Audio generation using Web Audio API
class AudioTherapy {
  private audioContext: AudioContext;
  private mainGain: GainNode;
  private oscillators: OscillatorNode[] = [];
  private isPlaying: boolean = false;

  constructor() {
    this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    this.mainGain = this.audioContext.createGain();
    this.mainGain.connect(this.audioContext.destination);
    this.mainGain.gain.value = 0.3;
  }

  playFocusMusic() {
    this.stopAll();
    this.isPlaying = true;
    
    // Binaural beats for focus (40 Hz gamma waves)
    const baseFreq = 200;
    const beatFreq = 40;
    
    this.createTone(baseFreq, 0.15);
    this.createTone(baseFreq + beatFreq, 0.15);
    
    // Ambient pad
    this.createTone(261.63, 0.1, 'sine'); // C4
    this.createTone(329.63, 0.08, 'sine'); // E4
    this.createTone(392.00, 0.06, 'sine'); // G4
  }

  playStressReliefMusic() {
    this.stopAll();
    this.isPlaying = true;
    
    // Alpha waves (8-12 Hz) for relaxation
    const baseFreq = 256;
    
    this.createTone(baseFreq, 0.12);
    this.createTone(baseFreq + 10, 0.12);
    
    // Soothing harmonics
    this.createTone(174, 0.08, 'sine'); // Healing frequency
    this.createTone(285, 0.06, 'sine');
    this.createTone(396, 0.05, 'sine');
  }

  playEnergyMusic() {
    this.stopAll();
    this.isPlaying = true;
    
    // Beta waves (14-30 Hz) for energy
    const baseFreq = 300;
    
    this.createTone(baseFreq, 0.15);
    this.createTone(baseFreq + 20, 0.15);
    
    // Uplifting harmonics
    this.createTone(523.25, 0.1, 'triangle');
    this.createTone(659.25, 0.08, 'triangle');
    this.createTone(783.99, 0.06, 'triangle');
  }

  playSleepMusic() {
    this.stopAll();
    this.isPlaying = true;
    
    // Delta waves (0.5-4 Hz) for deep sleep
    const baseFreq = 100;
    
    this.createTone(baseFreq, 0.1);
    this.createTone(baseFreq + 2, 0.1);
    
    // Deep, calming tones
    this.createTone(110, 0.08, 'sine');
    this.createTone(146.83, 0.06, 'sine');
  }

  private createTone(frequency: number, volume: number, type: OscillatorType = 'sine') {
    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();
    
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    
    gainNode.gain.value = volume;
    
    oscillator.connect(gainNode);
    gainNode.connect(this.mainGain);
    
    oscillator.start();
    this.oscillators.push(oscillator);
  }

  stopAll() {
    this.oscillators.forEach(osc => {
      try {
        osc.stop();
        osc.disconnect();
      } catch (e) {}
    });
    this.oscillators = [];
    this.isPlaying = false;
  }

  setVolume(volume: number) {
    this.mainGain.gain.value = volume;
  }

  getIsPlaying() {
    return this.isPlaying;
  }

  close() {
    this.stopAll();
    this.audioContext.close();
  }
}

const PLAYLISTS = [
  {
    id: 1,
    title: "Focus & Study",
    description: "Binaural beats and ambient tones to enhance concentration",
    icon: Brain,
    gradient: "from-blue-500/20 to-cyan-500/20",
    audioType: 'focus' as const,
  },
  {
    id: 2,
    title: "Stress Relief",
    description: "Alpha wave therapy for deep relaxation and calm",
    icon: Heart,
    gradient: "from-pink-500/20 to-rose-500/20",
    audioType: 'stress' as const,
  },
  {
    id: 3,
    title: "Energy Boost",
    description: "Beta waves and uplifting frequencies to energize",
    icon: Zap,
    gradient: "from-orange-500/20 to-amber-500/20",
    audioType: 'energy' as const,
  },
  {
    id: 4,
    title: "Sleep & Rest",
    description: "Delta waves for deep, restorative sleep",
    icon: Moon,
    gradient: "from-purple-500/20 to-indigo-500/20",
    audioType: 'sleep' as const,
  },
];

export default function MusicPage() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const [selectedPlaylist, setSelectedPlaylist] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState([30]);
  const audioTherapyRef = useRef<AudioTherapy | null>(null);

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.push("/login");
    }
  }, [session, isPending, router]);

  useEffect(() => {
    // Initialize audio therapy
    if (typeof window !== 'undefined') {
      audioTherapyRef.current = new AudioTherapy();
    }

    return () => {
      audioTherapyRef.current?.close();
    };
  }, []);

  useEffect(() => {
    if (audioTherapyRef.current) {
      audioTherapyRef.current.setVolume(volume[0] / 100);
    }
  }, [volume]);

  if (isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!session?.user) return null;

  const handlePlayPause = (playlistId: number, audioType: string) => {
    if (!audioTherapyRef.current) return;

    if (selectedPlaylist === playlistId && isPlaying) {
      audioTherapyRef.current.stopAll();
      setIsPlaying(false);
    } else {
      audioTherapyRef.current.stopAll();
      
      switch (audioType) {
        case 'focus':
          audioTherapyRef.current.playFocusMusic();
          break;
        case 'stress':
          audioTherapyRef.current.playStressReliefMusic();
          break;
        case 'energy':
          audioTherapyRef.current.playEnergyMusic();
          break;
        case 'sleep':
          audioTherapyRef.current.playSleepMusic();
          break;
      }
      
      setSelectedPlaylist(playlistId);
      setIsPlaying(true);
      toast.success(`Now playing: ${PLAYLISTS.find(p => p.id === playlistId)?.title}`);
    }
  };

  const currentPlaylist = PLAYLISTS.find(p => p.id === selectedPlaylist);

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <Navigation />
      
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-12 animate-fade-in-up">
          <div className="inline-flex p-4 rounded-full bg-gradient-to-br from-primary to-purple-600 mb-4 shadow-lg shadow-primary/25">
            <Music className="h-8 w-8 text-primary-foreground" />
          </div>
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-br from-foreground via-foreground/90 to-foreground/70 bg-clip-text text-transparent">
            Music Therapy
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Therapeutic sound frequencies using binaural beats to improve mood, focus, and wellbeing
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 max-w-6xl mx-auto mb-8">
          {PLAYLISTS.map((playlist, index) => {
            const Icon = playlist.icon;
            const isCurrentlyPlaying = selectedPlaylist === playlist.id && isPlaying;
            
            return (
              <Card
                key={playlist.id}
                className={`p-8 bg-gradient-to-br ${playlist.gradient} border-2 hover:border-primary/30 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 animate-scale-in ${
                  isCurrentlyPlaying ? 'ring-2 ring-primary' : ''
                }`}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="flex items-start gap-4 mb-6">
                  <div className="p-4 rounded-2xl bg-background/80 backdrop-blur-sm shadow-lg">
                    <Icon className={`h-8 w-8 text-primary ${isCurrentlyPlaying ? 'animate-pulse' : ''}`} />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold mb-2">{playlist.title}</h3>
                    <p className="text-muted-foreground text-sm">{playlist.description}</p>
                  </div>
                </div>

                <button
                  onClick={() => handlePlayPause(playlist.id, playlist.audioType)}
                  className="w-full flex items-center justify-center gap-3 p-4 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground transition-all shadow-lg hover:shadow-xl hover:scale-105"
                >
                  {isCurrentlyPlaying ? (
                    <>
                      <Pause className="h-5 w-5" />
                      <span className="font-semibold">Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-5 w-5 ml-0.5" />
                      <span className="font-semibold">Play Now</span>
                    </>
                  )}
                </button>

                {isCurrentlyPlaying && (
                  <div className="mt-4 flex items-center gap-2 animate-fade-in">
                    <div className="flex gap-1 flex-1">
                      <div className="w-1 h-8 bg-primary rounded-full animate-pulse" style={{ animationDelay: '0ms' }} />
                      <div className="w-1 h-8 bg-primary rounded-full animate-pulse" style={{ animationDelay: '150ms' }} />
                      <div className="w-1 h-8 bg-primary rounded-full animate-pulse" style={{ animationDelay: '300ms' }} />
                      <div className="w-1 h-8 bg-primary rounded-full animate-pulse" style={{ animationDelay: '450ms' }} />
                    </div>
                    <span className="text-sm text-primary font-medium">Playing...</span>
                  </div>
                )}
              </Card>
            );
          })}
        </div>

        {/* Volume Control */}
        {isPlaying && (
          <Card className="max-w-md mx-auto p-6 bg-background/80 backdrop-blur-sm animate-fade-in">
            <div className="flex items-center gap-4">
              <Volume2 className="h-5 w-5 text-primary" />
              <Slider
                value={volume}
                onValueChange={setVolume}
                max={100}
                step={1}
                className="flex-1"
              />
              <span className="text-sm text-muted-foreground w-12 text-right">{volume[0]}%</span>
            </div>
          </Card>
        )}

        {/* Now Playing Card */}
        {isPlaying && currentPlaylist && (
          <Card className="fixed bottom-24 md:bottom-6 left-6 right-6 p-6 bg-gradient-to-r from-primary to-purple-600 text-primary-foreground shadow-2xl border-2 border-primary/30 animate-scale-in">
            <div className="flex items-center gap-4">
              <button
                onClick={() => audioTherapyRef.current?.stopAll() || setIsPlaying(false)}
                className="h-12 w-12 rounded-full bg-primary-foreground/20 hover:bg-primary-foreground/30 flex items-center justify-center transition-all flex-shrink-0"
              >
                <Pause className="h-5 w-5" />
              </button>
              <div className="flex-1 min-w-0">
                <p className="font-bold truncate">{currentPlaylist.title}</p>
                <p className="text-sm opacity-90 truncate">Therapeutic Sound Frequencies</p>
              </div>
              <Music className="h-6 w-6 animate-pulse flex-shrink-0" />
            </div>
          </Card>
        )}

        {/* Info Card */}
        <Card className="max-w-4xl mx-auto mt-8 p-6 bg-background/50">
          <h3 className="font-bold mb-4 flex items-center gap-2">
            <Music className="h-5 w-5 text-primary" />
            How Music Therapy Works:
          </h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>• <strong>Binaural Beats:</strong> Different frequencies in each ear create a perceived third tone that influences brainwave patterns</li>
            <li>• <strong>Focus (Gamma Waves):</strong> 40 Hz promotes concentration and cognitive performance</li>
            <li>• <strong>Relaxation (Alpha Waves):</strong> 8-12 Hz reduces stress and promotes calm alertness</li>
            <li>• <strong>Energy (Beta Waves):</strong> 14-30 Hz increases alertness and active thinking</li>
            <li>• <strong>Sleep (Delta Waves):</strong> 0.5-4 Hz facilitates deep, restorative sleep</li>
            <li>• <strong>Best Results:</strong> Use headphones for full binaural effect, listen for 15-30 minutes</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}