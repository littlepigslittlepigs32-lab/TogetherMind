'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Calendar, Heart, Brain, Target, BookOpen, TrendingUp, Plus, LogOut, User, Settings } from 'lucide-react'
import Link from 'next/link'
import { Database } from '@/types/database'

type MoodEntry = Database['public']['Tables']['mood_entries']['Row']
type Goal = Database['public']['Tables']['goals']['Row']
type Article = Database['public']['Tables']['articles']['Row']
type Profile = Database['public']['Tables']['profiles']['Row']

export default function Dashboard() {
  const [currentMood, setCurrentMood] = useState(7)
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [moodData, setMoodData] = useState<MoodEntry[]>([])
  const [goals, setGoals] = useState<Goal[]>([])
  const [recentArticles, setRecentArticles] = useState<Article[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const supabase = createClientComponentClient<Database>()

  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
        return
      }
      setUser(user)
      await loadDashboardData(user.id)
    }
    checkUser()
  }, [router, supabase])

  const loadDashboardData = async (userId: string) => {
    setLoading(true)
    
    // Load user profile
    const { data: profileData } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()
    
    if (profileData) setProfile(profileData)
    
    // Load mood entries for the last 7 days
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
    
    const { data: moodEntries } = await supabase
      .from('mood_entries')
      .select('*')
      .eq('user_id', userId)
      .gte('created_at', sevenDaysAgo.toISOString())
      .order('created_at', { ascending: false })
    
    if (moodEntries) setMoodData(moodEntries)
    
    // Load goals
    const { data: userGoals } = await supabase
      .from('goals')
      .select('*')
      .eq('user_id', userId)
      .limit(3)
    
    if (userGoals) setGoals(userGoals)
    
    // Load articles
    const { data: articles } = await supabase
      .from('articles')
      .select('*')
      .limit(3)
    
    if (articles) setRecentArticles(articles)
    
    setLoading(false)
  }

  const handleLogMood = async () => {
    if (!user) return
    
    const { error } = await supabase
      .from('mood_entries')
      .insert({
        user_id: user.id,
        mood_value: currentMood,
        notes: null
      })
    
    if (!error) {
      await loadDashboardData(user.id)
    }
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  const getInitials = (name: string | null | undefined, email: string | undefined) => {
    if (name) {
      return name
        .split(' ')
        .map(word => word[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    }
    return email?.charAt(0).toUpperCase() || 'U'
  }

  // Process mood data for weekly view
  const weeklyMoodData = () => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    return days.map(day => {
      const dayMood = moodData.find(entry => {
        const entryDay = new Date(entry.created_at).toLocaleDateString('en-US', { weekday: 'short' })
        return entryDay === day
      })
      return {
        day,
        mood: dayMood?.mood_value || 0
      }
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header with User Menu */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Welcome back!</h1>
            <p className="text-gray-600">Track your wellness journey</p>
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                <Avatar>
                  <AvatarImage src={profile?.avatar_url || ''} alt={user?.email} />
                  <AvatarFallback className="bg-indigo-100 text-indigo-600">
                    {getInitials(profile?.full_name, user?.email)}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">{profile?.full_name || 'User'}</p>
                  <p className="text-xs leading-none text-muted-foreground">
                    {user?.email}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/profile" className="cursor-pointer">
                  <User className="mr-2 h-4 w-4" />
                  <span>Profile</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/profile" className="cursor-pointer">
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Settings</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleSignOut}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Navigation */}
        <div className="flex flex-wrap gap-2">
          <Button variant="default" asChild>
            <Link href="/dashboard">
              <Heart className="w-4 h-4 mr-2" />
              Dashboard
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/mood-tracker">
              <Calendar className="w-4 h-4 mr-2" />
              Mood Tracker
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/journal">
              <Brain className="w-4 h-4 mr-2" />
              Journal
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/goals">
              <Target className="w-4 h-4 mr-2" />
              Goals
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/articles">
              <BookOpen className="w-4 h-4 mr-2" />
              Articles
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/insights">
              <TrendingUp className="w-4 h-4 mr-2" />
              Insights
            </Link>
          </Button>
        </div>

        {/* Quick Mood Check */}
        <Card className="bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-pink-500" />
              How are you feeling today?
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">😢 Very Low</span>
                <span className="text-sm text-gray-600">😊 Very High</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={currentMood}
                onChange={(e) => setCurrentMood(Number(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
              <div className="text-center">
                <span className="text-2xl font-bold text-indigo-600">{currentMood}/10</span>
                <Button className="ml-4" size="sm" onClick={handleLogMood}>
                  <Plus className="w-4 h-4 mr-2" />
                  Log Mood
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Weekly Mood Trend */}
          <Card className="bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle>This Week's Mood</CardTitle>
              <CardDescription>Your emotional journey</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {weeklyMoodData().map((day, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <span className="text-sm font-medium">{day.day}</span>
                    <div className="flex items-center gap-2">
                      <Progress value={day.mood * 10} className="w-20" />
                      <span className="text-sm text-gray-600">{day.mood}/10</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Wellness Goals */}
          <Card className="bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle>Wellness Goals</CardTitle>
              <CardDescription>Your progress this week</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {goals.length > 0 ? goals.map((goal, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{goal.title}</span>
                      <Badge variant="secondary">{goal.streak} day streak</Badge>
                    </div>
                    <Progress value={goal.progress} className="h-2" />
                    <span className="text-xs text-gray-600">{goal.progress}% complete</span>
                  </div>
                )) : (
                  <div className="text-center text-gray-500">
                    <p>No goals set yet</p>
                    <Button size="sm" variant="outline" className="mt-2" asChild>
                      <Link href="/goals">
                        <Plus className="w-4 h-4 mr-2" />
                        Add Goal
                      </Link>
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Recent Articles */}
          <Card className="bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle>Recommended Reading</CardTitle>
              <CardDescription>Articles for your wellness journey</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentArticles.length > 0 ? recentArticles.map((article, index) => (
                  <div
                    key={index}
                    className="p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors"
                  >
                    <h4 className="font-medium text-sm mb-1">{article.title}</h4>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        {article.category}
                      </Badge>
                      <span className="text-xs text-gray-500">{article.read_time} min read</span>
                    </div>
                  </div>
                )) : (
                  <p className="text-center text-gray-500">No articles available</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Button variant="outline" className="h-20 flex-col gap-2" asChild>
            <Link href="/mood-tracker">
              <Calendar className="w-6 h-6" />
              <span className="text-sm">Log Mood</span>
            </Link>
          </Button>
          <Button variant="outline" className="h-20 flex-col gap-2" asChild>
            <Link href="/journal">
              <Brain className="w-6 h-6" />
              <span className="text-sm">Write Journal</span>
            </Link>
          </Button>
          <Button variant="outline" className="h-20 flex-col gap-2" asChild>
            <Link href="/goals">
              <Target className="w-6 h-6" />
              <span className="text-sm">Check Goals</span>
            </Link>
          </Button>
          <Button variant="outline" className="h-20 flex-col gap-2" asChild>
            <Link href="/articles">
              <BookOpen className="w-6 h-6" />
              <span className="text-sm">Read Articles</span>
            </Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
