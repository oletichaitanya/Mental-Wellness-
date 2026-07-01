"use client";

import ChatInterface from '@/components/ChatInterface';
import Navigation from '@/components/Navigation';

export default function ChatPage() {
  return (
    <div className="flex flex-col h-screen bg-background">
      <Navigation />
      <div className="flex-1 overflow-hidden">
        <ChatInterface />
      </div>
    </div>
  );
}