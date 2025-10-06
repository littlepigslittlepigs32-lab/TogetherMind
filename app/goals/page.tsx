'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { ArrowLeft, Plus, Check, Target, Calendar, Bell, Edit2, Trash2, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { Database } from '@/types/database'

type Goal = Database['public']['Tables']['goals']['Row']

export default function Goals() {
  const [goals, setGoals] = useState<Goal[]>([])
  const [showAddGoal, setShowAddGoal] = useState(false)
  const [newGoal, setNewGoal] = useState({
    title: '',
    description: '',
    category: 'Mindfulness',
    target: 30,
  })
  const [loading, setLoading] = useState(false)
  const [loadingGoals, setLoadingGoals] = useState(true)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [user, setUser] = useState<any>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [todayCompleted, setTodayCompleted] = useState<string[]>([])
  
  const router = useRouter()
  const supabase = createClientComponentClient<Database>()

  const categories = ['Mindfulness', 'Journaling', 'Physical Health', 'Learning', 'Social', 'Sleep']

  useEffect(() => {
    const initializeData = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
        return
      }
      setUser(user)
      await loadGoals(user.id)
    }
    initializeData()
  }, [router, supabase])

  const loadGoals = async (userId: string) => {
    setLoadingGoals(true)
    const { data, error } = await supabase
      .from('goals')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    
    if (!error && data) {
      setGoals(data)
    }
    setLoadingGoals(false)
  }

  const handleSaveGoal = async () => {
    if (!user || !newGoal.title) {
      setError('Please provide a goal title')
      return
    }
    
    setLoading(true)
    setError(null)
    setSuccess(false)

    try {
      if (editingId) {
        const { error } = await supabase
          .from('goals')
          .update({
            title: newGoal.title,
            description: newGoal.description,
            category: newGoal.category,
            target: newGoal.target,
            updated_at: new Date().toISOString()
          })
          .eq('id', editingId)
          .eq('user_id', user.id)

        if (error) {
          setError(error.message)
        } else {
          setSuccess(true)
          setEditingId(null)
          resetForm()
          await loadGoals(user.id)
        }
      } else {
        const { error } = await supabase
          .from('goals')
          .insert({
            user_id: user.id,
            title: newGoal.title,
            description: newGoal.description || null,
            category: newGoal.category,
            target: newGoal.target,
            progress: 0,
            streak: 0
          })

        if (error) {
          setError(error.message)
        } else {
          setSuccess(true)
          resetForm()
          await loadGoals(user.id)
        }
      }
    } catch (err) {
      setError('An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  const toggleGoalCompletion = async (goalId: string) => {
    if (!user) return
    
    const goal = goals.find(g => g.id === goalId)
    if (!goal) return
    
    const isCompleted = todayCompleted.includes(goalId)
    
    if (isCompleted) {
      // Remove from completed
      setTodayCompleted(todayCompleted.filter(id => id !== goalId))
      
      // Decrease progress
      const { error } = await supabase
        .from('goals')
        .update({
          progress: Math.max(0, goal.progress - 1),
          updated_at: new Date().toISOString()
        })
        .eq('id', goalId)
        .eq('user_id', user.id)
    } else {
      // Add to completed
      setTodayCompleted([...todayCompleted, goalId])
      
      // Increase progress and streak
      const { error } = await supabase
        .from('goals')
        .update({
          progress: Math.min(goal.target, goal.progress + 1),
          streak: goal.streak + 1,
          updated_at: new Date().toISOString()
        })
        .eq('id', goalId)
        .eq('user_id', user.id)
    }
    
    await loadGoals(user.id)
  }

  const handleDelete = async (id: string) => {
    if (!user) return
    
    if (confirm('Are you sure you want to delete this goal?')) {
      const { error } = await supabase
        .from('goals')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id)
      
      if (!error) {
        await loadGoals(user.id)
      }
    }
  }

  const handleEdit = (goal: Goal) => {
    setNewGoal({
      title: goal.title,
      description: goal.description || '',
      category: goal.category,
      target: goal.target
    })
    setEditingId(goal.id)
    setShowAddGoal(true)
  }

  const resetForm = () => {
    setNewGoal({
      title: '',
      description: '',
      category: 'Mindfulness',
      target: 30,
    })
    setShowAddGoal(false)
    setEditingId(null)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" asChild>
            <Link href="/dashboard">
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </Button>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900">Wellness Goals</h1>
            <p className="text-gray-600">Track your mental health objectives</p>
          </div>
          <Button onClick={() => setShowAddGoal(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Goal
          </Button>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert>
            <AlertDescription className="text-green-600">
              {editingId ? 'Goal updated successfully!' : 'Goal created successfully!'}
            </AlertDescription>
          </Alert>
        )}

        {/* Today's Goals */}
        {loadingGoals ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
            <p className="ml-4 text-gray-500">Loading goals...</p>
          </div>
        ) : goals.length > 0 && (
          <Card className="bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Today's Goals
              </CardTitle>
              <CardDescription>Complete your daily wellness activities</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                {goals.map((goal) => {
                  const isCompleted = todayCompleted.includes(goal.id)
                  return (
                    <div key={goal.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                      <Button
                        variant={isCompleted ? "default" : "outline"}
                        size="icon"
                        onClick={() => toggleGoalCompletion(goal.id)}
                      >
                        <Check className="w-4 h-4" />
                      </Button>
                      <div className="flex-1">
                        <h3 className={`font-medium ${isCompleted ? "line-through text-gray-500" : ""}`}>
                          {goal.title}
                        </h3>
                        <p className="text-sm text-gray-600">{goal.description}</p>
                      </div>
                      <Badge variant="outline">{goal.category}</Badge>
                      <div className="text-right">
                        <div className="text-sm font-medium">{goal.streak} day streak</div>
                        <div className="text-xs text-gray-500">🔥</div>
                      </div>
                      <div className="flex gap-1">
                        <Button size="sm" variant="ghost" onClick={() => handleEdit(goal)}>
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => handleDelete(goal.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Goal Progress */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {goals.map((goal) => {
            const progressPercentage = Math.min(Math.round((goal.progress / goal.target) * 100), 100)
            return (
              <Card key={goal.id} className="bg-white/80 backdrop-blur-sm">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{goal.title}</CardTitle>
                      <CardDescription>{goal.description}</CardDescription>
                    </div>
                    <Badge variant="outline">{goal.category}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Progress</span>
                      <span>
                        {goal.progress}/{goal.target} days
                      </span>
                    </div>
                    <Progress value={progressPercentage} className="h-2" />
                    <div className="text-center text-sm font-medium">{progressPercentage}% Complete</div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Target className="w-4 h-4 text-orange-500" />
                      <span className="text-sm">{goal.streak} day streak</span>
                    </div>
                    <Badge variant="secondary">{goal.category}</Badge>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Add Goal Modal */}
        {showAddGoal && (
          <Card className="bg-white/90 backdrop-blur-sm border-2 border-indigo-200">
            <CardHeader>
              <CardTitle>{editingId ? 'Edit Goal' : 'Add New Goal'}</CardTitle>
              <CardDescription>{editingId ? 'Update your wellness objective' : 'Create a new wellness objective'}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="text-sm font-medium">Goal Title</div>
                  <Input
                    id="goal-title"
                    placeholder="e.g., Daily Meditation"
                    value={newGoal.title}
                    onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <div className="text-sm font-medium">Category</div>
                  <select
                    value={newGoal.category}
                    onChange={(e) => setNewGoal({ ...newGoal, category: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-sm font-medium">Description</div>
                <Input
                  id="goal-description"
                  placeholder="Describe your goal..."
                  value={newGoal.description}
                  onChange={(e) => setNewGoal({ ...newGoal, description: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <div className="text-sm font-medium">Target (days)</div>
                <Input
                  id="goal-target"
                  type="number"
                  min="1"
                  value={newGoal.target}
                  onChange={(e) => setNewGoal({ ...newGoal, target: Number(e.target.value) })}
                />
              </div>

              <div className="flex gap-4 pt-4">
                <Button onClick={handleSaveGoal} className="flex-1" disabled={loading || !newGoal.title}>
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      {editingId ? 'Updating...' : 'Creating...'}
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4 mr-2" />
                      {editingId ? 'Update Goal' : 'Add Goal'}
                    </>
                  )}
                </Button>
                <Button variant="outline" onClick={resetForm} disabled={loading}>
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
