"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import Navigation from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Mic, MicOff, Loader2, Volume2, VolumeX, RefreshCcw, MessageCircle } from "lucide-react";
import { toast } from "sonner";

export default function VoiceAssistantPage() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [response, setResponse] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [conversationHistory, setConversationHistory] = useState<Array<{role: string, content: string}>>([]);
  const [interimTranscript, setInterimTranscript] = useState("");
  const recognitionRef = useRef<any>(null);
  const synthesisRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.push("/login");
    }
  }, [session, isPending, router]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = false;
        recognitionRef.current.interimResults = true;
        recognitionRef.current.lang = 'en-US';
        recognitionRef.current.maxAlternatives = 1;
        
        recognitionRef.current.onresult = (event: any) => {
          let interim = '';
          let final = '';
          
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              final += transcript;
            } else {
              interim += transcript;
            }
          }
          
          setInterimTranscript(interim);
          
          if (final) {
            setTranscript(final);
            handleVoiceCommand(final);
          }
        };

        recognitionRef.current.onerror = (event: any) => {
          console.error("Speech recognition error:", event.error);
          if (event.error === 'no-speech') {
            toast.error("No speech detected. Please try again.");
          } else if (event.error === 'audio-capture') {
            toast.error("Microphone not found. Please check your device.");
          } else if (event.error === 'not-allowed') {
            toast.error("Microphone access denied. Please enable it in settings.");
          } else {
            toast.error("Speech recognition error. Please try again.");
          }
          setIsListening(false);
          setInterimTranscript("");
        };

        recognitionRef.current.onend = () => {
          if (isListening && !isProcessing) {
            try {
              recognitionRef.current?.start();
            } catch (e) {
              setIsListening(false);
            }
          }
        };
      }
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {}
      }
      if (synthesisRef.current) {
        window.speechSynthesis?.cancel();
      }
    };
  }, [isListening, isProcessing]);

  if (isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!session?.user) return null;

  const toggleListening = () => {
    if (!recognitionRef.current) {
      toast.error("Speech recognition is not supported in your browser. Please use Chrome, Edge, or Safari.");
      return;
    }

    if (isListening) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
      setIsListening(false);
      setInterimTranscript("");
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
        setTranscript("");
        setInterimTranscript("");
        toast.success("Listening... Speak now!");
      } catch (e) {
        toast.error("Failed to start listening. Please try again.");
      }
    }
  };

  const handleVoiceCommand = async (text: string) => {
    if (!text.trim()) return;
    
    setIsProcessing(true);
    setIsListening(false);
    setInterimTranscript("");
    
    try {
      recognitionRef.current?.stop();
    } catch (e) {}

    try {
      const token = localStorage.getItem("bearer_token");
      const res = await fetch("/api/ai-chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ 
          message: text,
          userId: session?.user.id,
          conversationHistory: conversationHistory.slice(-6)
        }),
      });

      const data = await res.json();
      
      if (data.response || data.fallbackResponse) {
        const aiResponse = data.response || data.fallbackResponse;
        setResponse(aiResponse);
        setConversationHistory(prev => [
          ...prev,
          { role: 'user', content: text },
          { role: 'assistant', content: aiResponse }
        ]);
        speakResponse(aiResponse);
      } else {
        throw new Error('No response received');
      }
    } catch (error) {
      console.error('Voice command error:', error);
      const fallbackResponse = "I'm having trouble processing that right now. Could you try rephrasing your question?";
      setResponse(fallbackResponse);
      speakResponse(fallbackResponse);
      toast.error("Failed to process your request");
    } finally {
      setIsProcessing(false);
    }
  };

  const speakResponse = (text: string) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.95;
      utterance.pitch = 1.0;
      utterance.volume = 1;
      utterance.lang = 'en-US';
      
      const voices = window.speechSynthesis.getVoices();
      const preferredVoice = voices.find(v => v.lang.includes('en') && (v.name.includes('Female') || v.name.includes('Samantha')));
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }
      
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => {
        setIsSpeaking(false);
        setTimeout(() => {
          if (!isListening && !isProcessing) {
            toggleListening();
          }
        }, 500);
      };
      utterance.onerror = () => setIsSpeaking(false);
      
      synthesisRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    }
  };

  const stopSpeaking = () => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  const resetConversation = () => {
    setConversationHistory([]);
    setTranscript("");
    setResponse("");
    setInterimTranscript("");
    stopSpeaking();
    if (isListening) {
      toggleListening();
    }
    toast.success("Conversation reset");
  };

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <Navigation />

      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-12 animate-fade-in-up">
          <div className="inline-flex p-4 rounded-full bg-gradient-to-br from-primary to-purple-600 mb-4 shadow-lg shadow-primary/25">
            <Mic className="h-8 w-8 text-primary-foreground" />
          </div>
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-br from-foreground via-foreground/90 to-foreground/70 bg-clip-text text-transparent">
            Voice Assistant
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Have a natural conversation with your AI wellness companion using voice
          </p>
        </div>

        <div className="max-w-3xl mx-auto space-y-6">
          <Card className="p-12 bg-gradient-to-br from-primary/5 via-purple-500/5 to-pink-500/5 border-2 border-primary/20 backdrop-blur-sm shadow-2xl">
            <div className="flex flex-col items-center gap-8">
              {/* Microphone Button */}
              <div className="relative">
                <button
                  onClick={toggleListening}
                  disabled={isProcessing || isSpeaking}
                  className={`relative h-48 w-48 rounded-full flex items-center justify-center transition-all duration-300 shadow-2xl ${
                    isListening
                      ? "bg-gradient-to-br from-red-500 to-pink-600 scale-110"
                      : isProcessing || isSpeaking
                      ? "bg-gradient-to-br from-gray-400 to-gray-500"
                      : "bg-gradient-to-br from-primary to-purple-600 hover:scale-105"
                  }`}
                >
                  {isProcessing ? (
                    <Loader2 className="h-20 w-20 text-primary-foreground animate-spin" />
                  ) : isSpeaking ? (
                    <Volume2 className="h-20 w-20 text-primary-foreground animate-pulse" />
                  ) : isListening ? (
                    <Mic className="h-20 w-20 text-primary-foreground animate-pulse" />
                  ) : (
                    <MicOff className="h-20 w-20 text-primary-foreground" />
                  )}
                </button>
                
                {isListening && (
                  <>
                    <div className="absolute inset-0 rounded-full border-4 border-red-500 animate-ping opacity-75" />
                    <div className="absolute inset-0 rounded-full border-4 border-red-400 animate-pulse" />
                  </>
                )}
              </div>

              {/* Status Display */}
              <div className="text-center">
                <p className="text-2xl font-bold mb-2">
                  {isListening 
                    ? "Listening..." 
                    : isProcessing 
                    ? "Processing..." 
                    : isSpeaking
                    ? "Speaking..."
                    : "Tap to speak"}
                </p>
                <p className="text-muted-foreground">
                  {isListening
                    ? "I'm listening, speak your mind"
                    : isProcessing
                    ? "Understanding your message"
                    : isSpeaking
                    ? "AI is responding"
                    : "Click the microphone to start a conversation"}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                {isSpeaking && (
                  <Button variant="outline" onClick={stopSpeaking}>
                    <VolumeX className="h-4 w-4 mr-2" />
                    Stop Speaking
                  </Button>
                )}
                {conversationHistory.length > 0 && (
                  <Button variant="outline" onClick={resetConversation}>
                    <RefreshCcw className="h-4 w-4 mr-2" />
                    Reset
                  </Button>
                )}
              </div>

              {/* Real-time Transcript */}
              {(transcript || interimTranscript) && (
                <Card className="w-full p-6 bg-background/50 border-2 border-primary/30">
                  <p className="text-sm text-muted-foreground mb-2">You said:</p>
                  <p className="text-lg font-medium">
                    {transcript}
                    {interimTranscript && (
                      <span className="text-muted-foreground italic"> {interimTranscript}</span>
                    )}
                  </p>
                </Card>
              )}

              {/* AI Response */}
              {response && (
                <Card className="w-full p-6 bg-primary/10 border-2 border-primary/30">
                  <div className="flex items-start justify-between mb-4">
                    <p className="text-sm text-muted-foreground">AI Response:</p>
                    {!isSpeaking && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => speakResponse(response)}
                      >
                        <Volume2 className="h-4 w-4 mr-2" />
                        Replay
                      </Button>
                    )}
                  </div>
                  <p className="text-lg leading-relaxed whitespace-pre-wrap">{response}</p>
                </Card>
              )}
            </div>
          </Card>

          {/* Conversation History */}
          {conversationHistory.length > 0 && (
            <Card className="p-6 bg-background/50">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <MessageCircle className="h-5 w-5 text-primary" />
                  <h3 className="font-bold">Conversation History</h3>
                </div>
                <span className="text-sm text-muted-foreground">
                  {conversationHistory.length / 2} exchanges
                </span>
              </div>
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {conversationHistory.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`p-3 rounded-lg ${
                      msg.role === 'user'
                        ? 'bg-primary/10 ml-8'
                        : 'bg-muted mr-8'
                    }`}
                  >
                    <p className="text-xs text-muted-foreground mb-1">
                      {msg.role === 'user' ? 'You' : 'AI'}
                    </p>
                    <p className="text-sm">{msg.content}</p>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Tips */}
          <Card className="p-6 bg-background/50">
            <h3 className="font-semibold mb-3">Tips for best experience:</h3>
            <ul className="text-sm text-muted-foreground space-y-2">
              <li>• Speak clearly in a quiet environment</li>
              <li>• The assistant will respond and automatically listen for follow-up</li>
              <li>• You can interrupt by clicking the microphone button</li>
              <li>• Conversation context is maintained throughout the session</li>
              <li>• Use Chrome, Edge, or Safari for best compatibility</li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}