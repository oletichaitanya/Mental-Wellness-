"use client";

import { useState, useEffect } from 'react';
import { useSession } from '@/lib/auth-client';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Loader2, TrendingUp, Smile, Meh, Frown, X, Trash2 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { format, parseISO } from 'date-fns';
import { toast } from 'sonner';

interface MoodEntry {
  id: number;
  mood: string;
  intensity: number;
  activities: string[];
  notes: string | null;
  createdAt: string;
}

const MOODS = [
  { value: 'great', label: 'Great', emoji: '😄', color: 'bg-green-500' },
  { value: 'good', label: 'Good', emoji: '🙂', color: 'bg-blue-500' },
  { value: 'okay', label: 'Okay', emoji: '😐', color: 'bg-yellow-500' },
  { value: 'bad', label: 'Bad', emoji: '😔', color: 'bg-orange-500' },
  { value: 'terrible', label: 'Terrible', emoji: '😢', color: 'bg-red-500' },
];

const ACTIVITIES = [
  'studying', 'attending classes', 'exercise', 'meditation', 'socializing',
  'gaming', 'reading', 'sleeping in', 'partying', 'working',
  'relaxing', 'hobbies', 'volunteering'
];

export default function MoodTracker() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const [entries, setEntries] = useState<MoodEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  
  // Form state
  const [selectedMood, setSelectedMood] = useState('');
  const [intensity, setIntensity] = useState(5);
  const [selectedActivities, setSelectedActivities] = useState<string[]>([]);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.push('/login?redirect=/mood');
    }
  }, [session, isPending, router]);

  useEffect(() => {
    if (session?.user?.id) {
      fetchEntries();
    }
  }, [session?.user?.id]);

  const fetchEntries = async () => {
    if (!session?.user?.id) return;
    
    try {
      const token = localStorage.getItem("bearer_token");
      const response = await fetch(`/api/moods?userId=${session.user.id}&limit=30`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        // Ensure activities is always an array
        const normalizedData = data.map((entry: MoodEntry) => ({
          ...entry,
          activities: Array.isArray(entry.activities) 
            ? entry.activities 
            : typeof entry.activities === 'string' 
              ? JSON.parse(entry.activities) 
              : []
        }));
        setEntries(normalizedData);
      }
    } catch (error) {
      console.error('Failed to fetch mood entries:', error);
      toast.error('Failed to load mood entries');
    } finally {
      setIsLoading(false);
    }
  };

  const submitMoodEntry = async () => {
    if (!selectedMood || !session?.user?.id) return;

    setIsSubmitting(true);
    try {
      const token = localStorage.getItem("bearer_token");
      const response = await fetch('/api/moods', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          userId: session.user.id,
          mood: selectedMood,
          intensity,
          activities: selectedActivities,
          notes: notes.trim() || null,
        }),
      });

      if (response.ok) {
        const newEntry = await response.json();
        setEntries(prev => [newEntry, ...prev]);
        // Reset form
        setSelectedMood('');
        setIntensity(5);
        setSelectedActivities([]);
        setNotes('');
        setShowForm(false);
        toast.success('Mood entry saved successfully');
      } else {
        toast.error('Failed to save mood entry');
      }
    } catch (error) {
      console.error('Failed to submit mood entry:', error);
      toast.error('Failed to save mood entry');
    } finally {
      setIsSubmitting(false);
    }
  };

  const clearAllMoods = async () => {
    if (!session?.user?.id) return;
    
    if (!confirm('Are you sure you want to delete all your mood entries? This action cannot be undone.')) {
      return;
    }

    setIsDeleting(true);
    try {
      const token = localStorage.getItem("bearer_token");
      const response = await fetch(`/api/moods?userId=${session.user.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        setEntries([]);
        toast.success('All mood entries cleared successfully');
      } else {
        toast.error('Failed to clear mood entries');
      }
    } catch (error) {
      console.error('Failed to clear mood entries:', error);
      toast.error('Failed to clear mood entries');
    } finally {
      setIsDeleting(false);
    }
  };

  const toggleActivity = (activity: string) => {
    setSelectedActivities(prev =>
      prev.includes(activity)
        ? prev.filter(a => a !== activity)
        : [...prev, activity]
    );
  };

  if (isPending || isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!session?.user) return null;

  // Prepare chart data
  const chartData = entries
    .slice(0, 14)
    .reverse()
    .map(entry => ({
      date: format(parseISO(entry.createdAt), 'MMM d'),
      intensity: entry.intensity,
      mood: entry.mood,
    }));

  // Calculate stats
  const avgIntensity = entries.length > 0
    ? (entries.reduce((sum, e) => sum + e.intensity, 0) / entries.length).toFixed(1)
    : '0';

  const moodCounts = entries.reduce((acc, entry) => {
    acc[entry.mood] = (acc[entry.mood] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const mostCommonMood = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0]?.[0];

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <TrendingUp className="h-8 w-8 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">Average Intensity</p>
                <p className="text-2xl font-bold">{avgIntensity}/10</p>
              </div>
            </div>
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center gap-3">
            <Smile className="h-8 w-8 text-primary" />
            <div>
              <p className="text-sm text-muted-foreground">Most Common Mood</p>
              <p className="text-2xl font-bold capitalize">{mostCommonMood || 'N/A'}</p>
            </div>
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Meh className="h-8 w-8 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">Total Entries</p>
                <p className="text-2xl font-bold">{entries.length}</p>
              </div>
            </div>
            {entries.length > 0 && (
              <Button 
                variant="ghost" 
                size="sm"
                onClick={clearAllMoods}
                disabled={isDeleting}
              >
                {isDeleting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4" />
                )}
              </Button>
            )}
          </div>
        </Card>
      </div>

      {/* Chart */}
      {chartData.length > 0 && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Mood Trends (Last 14 Days)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis domain={[1, 10]} />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="intensity"
                stroke="hsl(var(--primary))"
                fill="hsl(var(--primary))"
                fillOpacity={0.3}
              />
            </AreaChart>
          </ResponsiveContainer>
        </Card>
      )}

      {/* Add New Entry */}
      <Card className="p-6">
        {!showForm ? (
          <Button onClick={() => setShowForm(true)} className="w-full">
            Log Today's Mood
          </Button>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">How are you feeling?</h3>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowForm(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* Mood Selection */}
            <div className="space-y-3">
              <Label>Select Your Mood</Label>
              <div className="grid grid-cols-5 gap-2">
                {MOODS.map((mood) => (
                  <button
                    key={mood.value}
                    onClick={() => setSelectedMood(mood.value)}
                    className={`p-4 rounded-lg border-2 transition-all hover:scale-105 ${
                      selectedMood === mood.value
                        ? 'border-primary bg-primary/10'
                        : 'border-border'
                    }`}
                  >
                    <div className="text-3xl mb-1">{mood.emoji}</div>
                    <div className="text-xs font-medium">{mood.label}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Intensity Slider */}
            <div className="space-y-3">
              <Label>Intensity: {intensity}/10</Label>
              <input
                type="range"
                min="1"
                max="10"
                value={intensity}
                onChange={(e) => setIntensity(Number(e.target.value))}
                className="w-full"
              />
            </div>

            {/* Activities */}
            <div className="space-y-3">
              <Label>What did you do today? (Optional)</Label>
              <div className="flex flex-wrap gap-2">
                {ACTIVITIES.map((activity) => (
                  <Badge
                    key={activity}
                    variant={selectedActivities.includes(activity) ? 'default' : 'outline'}
                    className="cursor-pointer"
                    onClick={() => toggleActivity(activity)}
                  >
                    {activity}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Notes */}
            <div className="space-y-3">
              <Label>Notes (Optional)</Label>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="How are you feeling? What's on your mind?"
                rows={4}
              />
            </div>

            <Button
              onClick={submitMoodEntry}
              disabled={!selectedMood || isSubmitting}
              className="w-full"
            >
              {isSubmitting ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</>
              ) : (
                'Save Mood Entry'
              )}
            </Button>
          </div>
        )}
      </Card>

      {/* Recent Entries */}
      <div className="space-y-3">
        <h3 className="text-lg font-semibold">Recent Entries</h3>
        {entries.slice(0, 5).map((entry) => {
          const moodData = MOODS.find(m => m.value === entry.mood);
          const activities = Array.isArray(entry.activities) 
            ? entry.activities 
            : typeof entry.activities === 'string' && entry.activities
              ? JSON.parse(entry.activities)
              : [];
          
          return (
            <Card key={entry.id} className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="text-3xl">{moodData?.emoji}</div>
                  <div>
                    <p className="font-semibold capitalize">{entry.mood}</p>
                    <p className="text-sm text-muted-foreground">
                      Intensity: {entry.intensity}/10
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {format(parseISO(entry.createdAt), 'MMM d, yyyy')}
                    </p>
                  </div>
                </div>
              </div>
              {activities && activities.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1">
                  {activities.map((activity: string, idx: number) => (
                    <Badge key={idx} variant="secondary" className="text-xs">
                      {activity}
                    </Badge>
                  ))}
                </div>
              )}
              {entry.notes && (
                <p className="mt-3 text-sm text-muted-foreground">{entry.notes}</p>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}