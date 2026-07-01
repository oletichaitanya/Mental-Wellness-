"use client";

import { useState, useEffect } from 'react';
import { useSession } from '@/lib/auth-client';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2, Target, Plus, X, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

interface Goal {
  id: number;
  title: string;
  description: string | null;
  completed: boolean;
  createdAt: string;
}

export default function WellnessGoals() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.push('/login?redirect=/goals');
    }
  }, [session, isPending, router]);

  useEffect(() => {
    if (session?.user?.id) {
      fetchGoals();
    }
  }, [session?.user?.id]);

  const fetchGoals = async () => {
    if (!session?.user?.id) return;
    
    try {
      const token = localStorage.getItem("bearer_token");
      const response = await fetch(`/api/goals?userId=${session.user.id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setGoals(data);
      }
    } catch (error) {
      console.error('Failed to fetch goals:', error);
      toast.error('Failed to load goals');
    } finally {
      setIsLoading(false);
    }
  };

  const createGoal = async () => {
    if (!title.trim() || !session?.user?.id) return;

    setIsSubmitting(true);
    try {
      const token = localStorage.getItem("bearer_token");
      const response = await fetch('/api/goals', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          userId: session.user.id,
          title: title.trim(),
          description: description.trim() || null,
          completed: false,
        }),
      });

      if (response.ok) {
        const newGoal = await response.json();
        setGoals(prev => [newGoal, ...prev]);
        setTitle('');
        setDescription('');
        setShowForm(false);
        toast.success('Goal created successfully');
      } else {
        toast.error('Failed to create goal');
      }
    } catch (error) {
      console.error('Failed to create goal:', error);
      toast.error('Failed to create goal');
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleGoal = async (goalId: number, currentStatus: boolean) => {
    try {
      const token = localStorage.getItem("bearer_token");
      const response = await fetch(`/api/goals/${goalId}`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ completed: !currentStatus }),
      });

      if (response.ok) {
        setGoals(prev =>
          prev.map(goal =>
            goal.id === goalId ? { ...goal, completed: !currentStatus } : goal
          )
        );
        toast.success(!currentStatus ? 'Goal completed!' : 'Goal reopened');
      } else {
        toast.error('Failed to update goal');
      }
    } catch (error) {
      console.error('Failed to update goal:', error);
      toast.error('Failed to update goal');
    }
  };

  const clearAllGoals = async () => {
    if (!session?.user?.id) return;
    
    if (!confirm('Are you sure you want to delete all your wellness goals? This action cannot be undone.')) {
      return;
    }

    setIsDeleting(true);
    try {
      const token = localStorage.getItem("bearer_token");
      const response = await fetch(`/api/goals?userId=${session.user.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        setGoals([]);
        toast.success('All goals cleared successfully');
      } else {
        toast.error('Failed to clear goals');
      }
    } catch (error) {
      console.error('Failed to clear goals:', error);
      toast.error('Failed to clear goals');
    } finally {
      setIsDeleting(false);
    }
  };

  if (isPending || isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!session?.user) return null;

  const activeGoals = goals.filter(g => !g.completed);
  const completedGoals = goals.filter(g => g.completed);

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Target className="h-8 w-8 text-primary" />
            <div>
              <h2 className="text-2xl font-bold">Wellness Goals</h2>
              <p className="text-sm text-muted-foreground">
                {activeGoals.length} active, {completedGoals.length} completed
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            {goals.length > 0 && (
              <Button 
                variant="outline" 
                size="sm"
                onClick={clearAllGoals}
                disabled={isDeleting}
              >
                {isDeleting ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Clearing...</>
                ) : (
                  <><Trash2 className="mr-2 h-4 w-4" /> Clear All</>
                )}
              </Button>
            )}
            {!showForm && (
              <Button onClick={() => setShowForm(true)}>
                <Plus className="mr-2 h-4 w-4" />
                New Goal
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Add Goal Form */}
      {showForm && (
        <Card className="p-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Create New Goal</h3>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  setShowForm(false);
                  setTitle('');
                  setDescription('');
                }}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="space-y-3">
              <div>
                <Label>Goal Title</Label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Get 8 hours of sleep each night"
                  maxLength={100}
                />
              </div>

              <div>
                <Label>Description (Optional)</Label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Add more details about your goal..."
                  rows={3}
                />
              </div>

              <Button
                onClick={createGoal}
                disabled={!title.trim() || isSubmitting}
                className="w-full"
              >
                {isSubmitting ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Creating...</>
                ) : (
                  'Create Goal'
                )}
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Active Goals */}
      {activeGoals.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-lg font-semibold">Active Goals</h3>
          {activeGoals.map((goal) => (
            <Card key={goal.id} className="p-4">
              <div className="flex items-start gap-3">
                <Checkbox
                  checked={goal.completed}
                  onCheckedChange={() => toggleGoal(goal.id, goal.completed)}
                  className="mt-1"
                />
                <div className="flex-1">
                  <h4 className="font-semibold">{goal.title}</h4>
                  {goal.description && (
                    <p className="text-sm text-muted-foreground mt-1">
                      {goal.description}
                    </p>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Completed Goals */}
      {completedGoals.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-lg font-semibold">Completed Goals</h3>
          {completedGoals.map((goal) => (
            <Card key={goal.id} className="p-4 opacity-60">
              <div className="flex items-start gap-3">
                <Checkbox
                  checked={goal.completed}
                  onCheckedChange={() => toggleGoal(goal.id, goal.completed)}
                  className="mt-1"
                />
                <div className="flex-1">
                  <h4 className="font-semibold line-through">{goal.title}</h4>
                  {goal.description && (
                    <p className="text-sm text-muted-foreground mt-1">
                      {goal.description}
                    </p>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Empty State */}
      {goals.length === 0 && (
        <Card className="p-12 text-center">
          <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Goals Yet</h3>
          <p className="text-muted-foreground mb-4">
            Start setting wellness goals to track your progress!
          </p>
          <Button onClick={() => setShowForm(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Create Your First Goal
          </Button>
        </Card>
      )}
    </div>
  );
}