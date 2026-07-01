"use client";

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Send, Bot, User, Loader2, Trash2, Sparkles, AlertCircle, Zap } from 'lucide-react';
import { useSession } from '@/lib/auth-client';
import { toast } from 'sonner';
import { getLocalAIResponse, hasEmergencyKeywords } from '@/lib/local-ai';

interface Message {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

export default function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [useLocalAI, setUseLocalAI] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { data: session, isPending } = useSession();
  const router = useRouter();

  // Redirect if not authenticated
  useEffect(() => {
    if (!isPending && !session?.user) {
      router.push('/login?redirect=/chat');
    }
  }, [session, isPending, router]);

  // Fetch chat history
  useEffect(() => {
    if (session?.user) {
      fetchChatHistory();
    }
  }, [session]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchChatHistory = async () => {
    try {
      const token = localStorage.getItem("bearer_token");
      const response = await fetch(`/api/chat?userId=${session?.user.id}&limit=100`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setMessages(data);
      }
    } catch (error) {
      console.error('Failed to fetch chat history:', error);
    } finally {
      setIsFetching(false);
    }
  };

  const clearChat = async () => {
    if (!confirm('Are you sure you want to clear all messages?')) return;
    
    setMessages([]);
    toast.success('Chat cleared successfully');
  };

  const sendMessage = async () => {
    if (!input.trim() || isLoading || !session?.user) return;

    const userMessage = input.trim();
    setInput('');
    setIsLoading(true);

    // Add user message to UI immediately
    const tempUserMsg: Message = {
      id: Date.now(),
      role: 'user',
      content: userMessage,
      createdAt: new Date().toISOString(),
    };
    setMessages(prev => [...prev, tempUserMsg]);

    try {
      let aiResponse: string;

      if (useLocalAI) {
        // Use enhanced local AI with conversation history
        await new Promise(resolve => setTimeout(resolve, 300 + Math.random() * 400));
        
        // Pass conversation history for context-aware responses
        aiResponse = getLocalAIResponse(userMessage, messages.slice(-10));
        
        // Check for emergency keywords
        if (hasEmergencyKeywords(userMessage)) {
          toast.error("Please seek immediate help if you're in crisis. Call 988 or visit your campus counseling center.", {
            duration: 10000,
          });
        }
      } else {
        // Use external API
        const token = localStorage.getItem("bearer_token");
        const response = await fetch('/api/ai-chat', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            message: userMessage,
            userId: session.user.id,
            conversationHistory: messages.slice(-10),
          }),
        });

        const data = await response.json();

        if (response.ok) {
          aiResponse = data.response;
        } else {
          if (response.status === 429) {
            toast.error('API rate limit reached. Switching to local AI mode.');
            setUseLocalAI(true);
            aiResponse = getLocalAIResponse(userMessage, messages.slice(-10));
          } else {
            throw new Error(data.error || 'Failed to get response');
          }
        }
      }

      const aiMessage: Message = {
        id: Date.now() + 1,
        role: 'assistant',
        content: aiResponse,
        createdAt: new Date().toISOString(),
      };
      setMessages(prev => [...prev, aiMessage]);

    } catch (error) {
      console.error('Failed to send message:', error);
      // Fallback to enhanced local AI on error
      const fallbackResponse = getLocalAIResponse(userMessage, messages.slice(-10));
      const fallbackMessage: Message = {
        id: Date.now() + 1,
        role: 'assistant',
        content: fallbackResponse,
        createdAt: new Date().toISOString(),
      };
      setMessages(prev => [...prev, fallbackMessage]);
      
      if (!useLocalAI) {
        toast.error('Switched to offline AI mode');
        setUseLocalAI(true);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const suggestPrompt = (prompt: string) => {
    setInput(prompt);
  };

  if (isPending || isFetching) {
    return (
      <div className="flex items-center justify-center h-full bg-gradient-to-br from-purple-50/50 via-background to-blue-50/50 dark:from-purple-950/20 dark:via-background dark:to-blue-950/20">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading your conversation...</p>
        </div>
      </div>
    );
  }

  if (!session?.user) return null;

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-purple-50/30 via-background to-blue-50/30 dark:from-purple-950/10 dark:via-background dark:to-blue-950/10">
      {/* Header */}
      <div className="border-b bg-background/80 backdrop-blur-sm px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center shadow-lg">
              <Bot className="h-6 w-6 text-white" />
            </div>
            <div className="absolute -bottom-1 -right-1 h-4 w-4 bg-green-500 border-2 border-background rounded-full animate-pulse"></div>
          </div>
          <div>
            <h2 className="font-bold text-lg flex items-center gap-2">
              MindSpace AI
              {useLocalAI && (
                <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-normal">
                  Offline Mode
                </span>
              )}
            </h2>
            <p className="text-xs text-muted-foreground">Your empathetic wellness companion 💜</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {messages.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearChat}
              className="text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Clear Chat
            </Button>
          )}
        </div>
      </div>

      {/* AI Mode Info Banner */}
      {useLocalAI && (
        <div className="bg-gradient-to-r from-primary/10 to-purple-500/10 border-b border-primary/20 px-6 py-2.5 flex items-center gap-3">
          <Sparkles className="h-4 w-4 text-primary flex-shrink-0 animate-pulse" />
          <p className="text-xs">
            <strong className="text-foreground">Enhanced Offline AI:</strong> Context-aware responses that understand your situation and adapt to your needs. No API required!
          </p>
        </div>
      )}

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-8 animate-fade-in">
            <div className="relative mb-6">
              <div className="h-24 w-24 rounded-full bg-gradient-to-br from-purple-500/20 to-blue-500/20 flex items-center justify-center backdrop-blur-sm border border-purple-200 dark:border-purple-800">
                <Bot className="h-12 w-12 text-primary" />
              </div>
              <Sparkles className="h-6 w-6 text-purple-500 absolute -top-2 -right-2 animate-pulse" />
            </div>
            <h3 className="text-2xl font-bold mb-3 bg-gradient-to-r from-purple-600 to-blue-600 dark:from-purple-400 dark:to-blue-400 bg-clip-text text-transparent">
              I'm Here For You
            </h3>
            <p className="text-muted-foreground max-w-md mb-2 leading-relaxed">
              I'm a safe space where you can share anything. I understand college struggles, I listen without judgment, and I'll help you work through whatever's on your mind.
            </p>
            <p className="text-sm text-primary mb-8 font-medium">
              ✨ Now with context-aware AI that truly understands you
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl w-full">
              <Button
                variant="outline"
                onClick={() => suggestPrompt("I'm feeling overwhelmed with my coursework and deadlines.")}
                className="text-left justify-start h-auto p-4 hover:bg-purple-50 dark:hover:bg-purple-950/30 hover:border-purple-300 dark:hover:border-purple-700 transition-all group"
              >
                <div className="flex items-start gap-3">
                  <span className="text-2xl">📚</span>
                  <div className="flex-1">
                    <div className="font-semibold mb-1 group-hover:text-purple-600 dark:group-hover:text-purple-400">Academic Stress</div>
                    <div className="text-xs text-muted-foreground">Talk about coursework and deadlines</div>
                  </div>
                </div>
              </Button>
              <Button
                variant="outline"
                onClick={() => suggestPrompt("I'm having trouble connecting with people and making friends.")}
                className="text-left justify-start h-auto p-4 hover:bg-blue-50 dark:hover:bg-blue-950/30 hover:border-blue-300 dark:hover:border-blue-700 transition-all group"
              >
                <div className="flex items-start gap-3">
                  <span className="text-2xl">🤝</span>
                  <div className="flex-1">
                    <div className="font-semibold mb-1 group-hover:text-blue-600 dark:group-hover:text-blue-400">Social Connection</div>
                    <div className="text-xs text-muted-foreground">Discuss friendships and relationships</div>
                  </div>
                </div>
              </Button>
              <Button
                variant="outline"
                onClick={() => suggestPrompt("I'm feeling anxious and struggling to manage my emotions.")}
                className="text-left justify-start h-auto p-4 hover:bg-green-50 dark:hover:bg-green-950/30 hover:border-green-300 dark:hover:border-green-700 transition-all group"
              >
                <div className="flex items-start gap-3">
                  <span className="text-2xl">💭</span>
                  <div className="flex-1">
                    <div className="font-semibold mb-1 group-hover:text-green-600 dark:group-hover:text-green-400">Mental Wellbeing</div>
                    <div className="text-xs text-muted-foreground">Share your feelings and concerns</div>
                  </div>
                </div>
              </Button>
              <Button
                variant="outline"
                onClick={() => suggestPrompt("I'm missing home and feeling disconnected from my family.")}
                className="text-left justify-start h-auto p-4 hover:bg-pink-50 dark:hover:bg-pink-950/30 hover:border-pink-300 dark:hover:border-pink-700 transition-all group"
              >
                <div className="flex items-start gap-3">
                  <span className="text-2xl">🏠</span>
                  <div className="flex-1">
                    <div className="font-semibold mb-1 group-hover:text-pink-600 dark:group-hover:text-pink-400">Homesickness</div>
                    <div className="text-xs text-muted-foreground">Talk about missing home</div>
                  </div>
                </div>
              </Button>
            </div>
          </div>
        ) : (
          <>
            {messages.map((message, index) => (
              <div
                key={message.id}
                className={`flex gap-4 animate-scale-in ${
                  message.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                {message.role === 'assistant' && (
                  <div className="flex-shrink-0">
                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center shadow-lg">
                      <Bot className="h-5 w-5 text-white" />
                    </div>
                  </div>
                )}
                <Card
                  className={`p-4 max-w-[75%] shadow-md ${
                    message.role === 'user'
                      ? 'bg-gradient-to-br from-primary to-purple-600 text-primary-foreground border-none'
                      : 'bg-card border-2'
                  }`}
                >
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
                  <p className={`text-xs mt-2 ${message.role === 'user' ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>
                    {new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </Card>
                {message.role === 'user' && (
                  <div className="flex-shrink-0">
                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-green-500 to-teal-500 flex items-center justify-center shadow-lg">
                      <User className="h-5 w-5 text-white" />
                    </div>
                  </div>
                )}
              </div>
            ))}
            {isLoading && (
              <div className="flex gap-4 justify-start animate-scale-in">
                <div className="flex-shrink-0">
                  <div className="h-10 w-10 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center shadow-lg">
                    <Bot className="h-5 w-5 text-white" />
                  </div>
                </div>
                <Card className="p-4 bg-card border-2">
                  <div className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin text-primary" />
                    <span className="text-sm text-muted-foreground">Understanding your situation...</span>
                  </div>
                </Card>
              </div>
            )}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Input Area */}
      <div className="border-t bg-background/80 backdrop-blur-sm px-6 py-4">
        <div className="flex gap-3">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="Share what's on your mind... I'm here to listen and help 💜"
            className="resize-none min-h-[60px] bg-background"
            disabled={isLoading}
          />
          <Button
            onClick={sendMessage}
            disabled={!input.trim() || isLoading}
            size="lg"
            className="h-auto bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 shadow-lg disabled:opacity-50"
          >
            {isLoading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Send className="h-5 w-5" />
            )}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-3 flex items-center gap-2">
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
            {useLocalAI ? 'Context-Aware AI' : 'AI Support'}
          </span>
          <span className="text-muted-foreground/50">•</span>
          <span>Safe, confidential, and understanding</span>
          <span className="text-muted-foreground/50">•</span>
          <span className="text-muted-foreground/70">Press Enter to send</span>
        </p>
      </div>
    </div>
  );
}