/**
 * HealthTrack AI - Complete Health Tracking Application
 * Agent ID: 695f7f58566bcffb7aeb9ed1
 */

import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import {
  Home as HomeIcon,
  MessageCircle,
  TrendingUp,
  User,
  Utensils,
  Footprints,
  Moon,
  Droplet,
  Send,
  Loader2,
  Activity,
  Calendar,
  Target,
  Award,
  Download,
  Bell,
  Scale,
  Flame,
  Heart
} from 'lucide-react'
import { callAIAgent } from '@/utils/aiAgent'
import type { NormalizedAgentResponse } from '@/utils/aiAgent'
import { cn } from '@/lib/utils'

// Agent ID
const AGENT_ID = "695f7f58566bcffb7aeb9ed1"

// TypeScript interfaces from response schema
interface AgentResult {
  response: string
  action_taken?: string
  data?: Record<string, any>
  suggestions?: string[]
}

interface AgentResponse {
  status: "success" | "error"
  result: AgentResult
  metadata?: {
    agent_name?: string
    timestamp?: string
  }
}

// Chat message type
interface ChatMessage {
  id: string
  role: 'user' | 'agent'
  content: string
  timestamp: Date
  agentData?: AgentResult
}

// Health metrics type
interface HealthMetrics {
  calories: { current: number; goal: number }
  steps: { current: number; goal: number }
  sleep: number
  water: { current: number; goal: number }
  weight?: number
}

// Trend data type
interface TrendData {
  date: string
  calories: number
  steps: number
  sleep: number
  water: number
  weight: number
}

// Progress Ring Component
function ProgressRing({
  percentage,
  size = 120,
  strokeWidth = 8,
  color = "#10b981"
}: {
  percentage: number
  size?: number
  strokeWidth?: number
  color?: string
}) {
  const radius = (size - strokeWidth) / 2
  const circumference = radius * 2 * Math.PI
  const offset = circumference - (percentage / 100) * circumference

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#e5e7eb"
          strokeWidth={strokeWidth}
          fill="none"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-500"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-2xl font-bold text-gray-900">{Math.round(percentage)}%</span>
      </div>
    </div>
  )
}

// Metric Card Component
function MetricCard({
  icon: Icon,
  title,
  current,
  goal,
  unit,
  color = "#10b981"
}: {
  icon: any
  title: string
  current: number
  goal?: number
  unit: string
  color?: string
}) {
  const percentage = goal ? Math.min((current / goal) * 100, 100) : 0

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="p-3 rounded-full" style={{ backgroundColor: `${color}20` }}>
            <Icon className="w-6 h-6" style={{ color }} />
          </div>
          {goal && <Badge variant="outline">{current}/{goal}</Badge>}
        </div>
        <h3 className="text-sm font-medium text-gray-600 mb-2">{title}</h3>
        {goal ? (
          <>
            <div className="flex items-center justify-center my-4">
              <ProgressRing percentage={percentage} color={color} />
            </div>
            <p className="text-center text-sm text-gray-500">
              {current} / {goal} {unit}
            </p>
          </>
        ) : (
          <div className="text-center py-8">
            <p className="text-3xl font-bold text-gray-900">{current}</p>
            <p className="text-sm text-gray-500">{unit}</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// Chart Component (Simple Bar/Line)
function SimpleChart({
  data,
  dataKey,
  color = "#10b981",
  type = "bar",
  label
}: {
  data: TrendData[]
  dataKey: keyof TrendData
  color?: string
  type?: "bar" | "line"
  label: string
}) {
  const maxValue = Math.max(...data.map(d => Number(d[dataKey])))

  return (
    <div className="space-y-3">
      <h4 className="text-sm font-medium text-gray-700">{label}</h4>
      <div className="flex items-end justify-between gap-2 h-32">
        {data.map((item, i) => {
          const height = (Number(item[dataKey]) / maxValue) * 100
          return (
            <div key={i} className="flex-1 flex flex-col items-center gap-2">
              <div className="relative w-full flex-1 flex items-end">
                {type === "bar" ? (
                  <div
                    className="w-full rounded-t transition-all duration-300"
                    style={{
                      height: `${height}%`,
                      backgroundColor: color
                    }}
                  />
                ) : (
                  <div className="w-full h-full relative">
                    <div
                      className="absolute bottom-0 left-1/2 w-2 h-2 rounded-full"
                      style={{
                        bottom: `${height}%`,
                        backgroundColor: color,
                        transform: 'translateX(-50%)'
                      }}
                    />
                  </div>
                )}
              </div>
              <span className="text-xs text-gray-500">
                {new Date(item.date).toLocaleDateString('en-US', { weekday: 'short' })}
              </span>
            </div>
          )
        })}
      </div>
      <div className="flex justify-between text-xs text-gray-500">
        <span>0</span>
        <span>{Math.round(maxValue)}</span>
      </div>
    </div>
  )
}

export default function Home() {
  // Current screen state
  const [currentScreen, setCurrentScreen] = useState<'dashboard' | 'chat' | 'trends' | 'profile'>('dashboard')

  // Health metrics state
  const [metrics, setMetrics] = useState<HealthMetrics>({
    calories: { current: 1200, goal: 2000 },
    steps: { current: 6500, goal: 10000 },
    sleep: 7.5,
    water: { current: 5, goal: 8 },
    weight: 68.5
  })

  // Goals state
  const [goals, setGoals] = useState({
    calories: 2000,
    steps: 10000,
    sleep: 8,
    water: 8
  })

  // Settings state
  const [settings, setSettings] = useState({
    notifications: true,
    units: 'metric' as 'metric' | 'imperial'
  })

  // Chat state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'agent',
      content: 'Hello! I\'m your Health Assistant. I can help you track your nutrition, exercise, sleep, and hydration. How can I assist you today?',
      timestamp: new Date(),
      agentData: {
        response: 'Hello! I\'m your Health Assistant. I can help you track your nutrition, exercise, sleep, and hydration. How can I assist you today?'
      }
    }
  ])
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const chatScrollRef = useRef<HTMLDivElement>(null)

  // Modal states
  const [mealModalOpen, setMealModalOpen] = useState(false)
  const [exerciseModalOpen, setExerciseModalOpen] = useState(false)
  const [waterModalOpen, setWaterModalOpen] = useState(false)

  // Form states
  const [mealForm, setMealForm] = useState({ name: '', calories: '' })
  const [exerciseForm, setExerciseForm] = useState({ activity: '', duration: '' })

  // Trend data (7 days sample)
  const [trendPeriod, setTrendPeriod] = useState<'week' | 'month' | 'year'>('week')
  const [trendData] = useState<TrendData[]>([
    { date: '2026-01-02', calories: 1800, steps: 8500, sleep: 7, water: 6, weight: 69.0 },
    { date: '2026-01-03', calories: 2100, steps: 9200, sleep: 6.5, water: 7, weight: 68.8 },
    { date: '2026-01-04', calories: 1900, steps: 7800, sleep: 8, water: 8, weight: 68.7 },
    { date: '2026-01-05', calories: 2200, steps: 10500, sleep: 7.5, water: 6, weight: 68.6 },
    { date: '2026-01-06', calories: 1700, steps: 6200, sleep: 7, water: 5, weight: 68.5 },
    { date: '2026-01-07', calories: 2000, steps: 9100, sleep: 8, water: 7, weight: 68.5 },
    { date: '2026-01-08', calories: 1200, steps: 6500, sleep: 7.5, water: 5, weight: 68.5 }
  ])

  // Health tip state
  const [healthTip, setHealthTip] = useState("Stay hydrated! Drinking water helps maintain energy levels throughout the day.")

  // Auto-scroll chat to bottom
  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight
    }
  }, [chatMessages])

  // Send chat message to agent
  const sendChatMessage = async () => {
    if (!chatInput.trim() || chatLoading) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: chatInput,
      timestamp: new Date()
    }

    setChatMessages(prev => [...prev, userMessage])
    setChatInput('')
    setChatLoading(true)

    try {
      const result = await callAIAgent(chatInput, AGENT_ID)

      const agentMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'agent',
        content: result.response?.result?.response || result.response?.message || 'I received your message.',
        timestamp: new Date(),
        agentData: result.response?.result
      }

      setChatMessages(prev => [...prev, agentMessage])
    } catch (error) {
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'agent',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date()
      }
      setChatMessages(prev => [...prev, errorMessage])
    } finally {
      setChatLoading(false)
    }
  }

  // Quick log meal
  const handleLogMeal = () => {
    const calories = parseInt(mealForm.calories)
    if (mealForm.name && !isNaN(calories)) {
      setMetrics(prev => ({
        ...prev,
        calories: { ...prev.calories, current: prev.calories.current + calories }
      }))
      setMealForm({ name: '', calories: '' })
      setMealModalOpen(false)
    }
  }

  // Quick log exercise
  const handleLogExercise = () => {
    const duration = parseInt(exerciseForm.duration)
    if (exerciseForm.activity && !isNaN(duration)) {
      const estimatedSteps = duration * 100 // rough estimate
      setMetrics(prev => ({
        ...prev,
        steps: { ...prev.steps, current: prev.steps.current + estimatedSteps }
      }))
      setExerciseForm({ activity: '', duration: '' })
      setExerciseModalOpen(false)
    }
  }

  // Quick log water
  const handleLogWater = () => {
    setMetrics(prev => ({
      ...prev,
      water: { ...prev.water, current: Math.min(prev.water.current + 1, prev.water.goal) }
    }))
    setWaterModalOpen(false)
  }

  // Suggested prompts
  const suggestedPrompts = [
    "Log breakfast: 2 eggs and toast",
    "How's my progress today?",
    "Give me sleep tips",
    "What should I eat for lunch?"
  ]

  // Navigation bar
  const navItems = [
    { id: 'dashboard', label: 'Home', icon: HomeIcon },
    { id: 'chat', label: 'Chat', icon: MessageCircle },
    { id: 'trends', label: 'Trends', icon: TrendingUp },
    { id: 'profile', label: 'Profile', icon: User }
  ] as const

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Dashboard Screen */}
      {currentScreen === 'dashboard' && (
        <div className="max-w-4xl mx-auto p-4 space-y-6">
          {/* Header */}
          <div className="pt-4">
            <h1 className="text-3xl font-bold text-gray-900">Good Morning!</h1>
            <p className="text-gray-600 flex items-center gap-2 mt-1">
              <Calendar className="w-4 h-4" />
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </p>
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-2 gap-4">
            <MetricCard
              icon={Flame}
              title="Calories"
              current={metrics.calories.current}
              goal={metrics.calories.goal}
              unit="kcal"
              color="#ef4444"
            />
            <MetricCard
              icon={Footprints}
              title="Steps"
              current={metrics.steps.current}
              goal={metrics.steps.goal}
              unit="steps"
              color="#3b82f6"
            />
            <MetricCard
              icon={Moon}
              title="Sleep"
              current={metrics.sleep}
              unit="hours"
              color="#8b5cf6"
            />
            <MetricCard
              icon={Droplet}
              title="Water"
              current={metrics.water.current}
              goal={metrics.water.goal}
              unit="glasses"
              color="#10b981"
            />
          </div>

          {/* Quick Log Buttons */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Log</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-3 gap-3">
              <Button
                variant="outline"
                className="flex flex-col gap-2 h-auto py-4"
                onClick={() => setMealModalOpen(true)}
              >
                <Utensils className="w-5 h-5 text-emerald-600" />
                <span className="text-sm">Log Meal</span>
              </Button>
              <Button
                variant="outline"
                className="flex flex-col gap-2 h-auto py-4"
                onClick={() => setExerciseModalOpen(true)}
              >
                <Activity className="w-5 h-5 text-blue-600" />
                <span className="text-sm">Log Exercise</span>
              </Button>
              <Button
                variant="outline"
                className="flex flex-col gap-2 h-auto py-4"
                onClick={() => setWaterModalOpen(true)}
              >
                <Droplet className="w-5 h-5 text-emerald-600" />
                <span className="text-sm">Log Water</span>
              </Button>
            </CardContent>
          </Card>

          {/* Health Tip Card */}
          <Card className="bg-gradient-to-br from-emerald-50 to-blue-50 border-emerald-200">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-emerald-600" />
                <CardTitle className="text-lg">Health Tip of the Day</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700">{healthTip}</p>
            </CardContent>
          </Card>

          {/* Chat CTA */}
          <Button
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white h-14 text-lg"
            onClick={() => setCurrentScreen('chat')}
          >
            <MessageCircle className="w-5 h-5 mr-2" />
            Chat with Health Assistant
          </Button>
        </div>
      )}

      {/* Chat Screen */}
      {currentScreen === 'chat' && (
        <div className="h-screen flex flex-col bg-white">
          {/* Chat Header */}
          <div className="bg-emerald-600 text-white p-4 shadow-md">
            <h2 className="text-xl font-bold">Health Assistant</h2>
            <p className="text-sm text-emerald-100">Ask me anything about your health</p>
          </div>

          {/* Messages Area */}
          <ScrollArea className="flex-1 p-4" ref={chatScrollRef}>
            <div className="space-y-4 max-w-3xl mx-auto">
              {chatMessages.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    "flex",
                    message.role === 'user' ? 'justify-end' : 'justify-start'
                  )}
                >
                  <div
                    className={cn(
                      "max-w-[80%] rounded-2xl px-4 py-3 shadow-sm",
                      message.role === 'user'
                        ? 'bg-emerald-600 text-white rounded-tr-none'
                        : 'bg-white border border-gray-200 text-gray-900 rounded-tl-none'
                    )}
                  >
                    <p className="text-sm whitespace-pre-wrap">{message.content}</p>

                    {/* Display agent data if available */}
                    {message.agentData?.data && (
                      <div className="mt-3 pt-3 border-t border-gray-200 space-y-2">
                        {Object.entries(message.agentData.data).map(([key, value]) => (
                          <div key={key} className="text-xs">
                            <span className="font-medium capitalize">{key.replace(/_/g, ' ')}: </span>
                            <span>{String(value)}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Display suggestions if available */}
                    {message.agentData?.suggestions && message.agentData.suggestions.length > 0 && (
                      <div className="mt-3 space-y-1">
                        <p className="text-xs font-medium">Suggestions:</p>
                        {message.agentData.suggestions.map((suggestion, i) => (
                          <p key={i} className="text-xs bg-gray-50 rounded px-2 py-1">
                            {suggestion}
                          </p>
                        ))}
                      </div>
                    )}

                    <p className={cn(
                      "text-xs mt-2",
                      message.role === 'user' ? 'text-emerald-100' : 'text-gray-400'
                    )}>
                      {message.timestamp.toLocaleTimeString('en-US', {
                        hour: 'numeric',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                </div>
              ))}

              {chatLoading && (
                <div className="flex justify-start">
                  <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-none px-4 py-3 shadow-sm">
                    <Loader2 className="w-5 h-5 animate-spin text-emerald-600" />
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          {/* Suggested Prompts */}
          {chatMessages.length <= 1 && (
            <div className="px-4 pb-2">
              <ScrollArea className="w-full">
                <div className="flex gap-2 pb-2">
                  {suggestedPrompts.map((prompt, i) => (
                    <Button
                      key={i}
                      variant="outline"
                      size="sm"
                      className="whitespace-nowrap"
                      onClick={() => {
                        setChatInput(prompt)
                        sendChatMessage()
                      }}
                    >
                      {prompt}
                    </Button>
                  ))}
                </div>
              </ScrollArea>
            </div>
          )}

          {/* Input Bar */}
          <div className="border-t bg-white p-4">
            <div className="flex gap-2 max-w-3xl mx-auto">
              <Input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    sendChatMessage()
                  }
                }}
                placeholder="Ask about nutrition, exercise, sleep..."
                className="flex-1"
                disabled={chatLoading}
              />
              <Button
                onClick={sendChatMessage}
                disabled={!chatInput.trim() || chatLoading}
                className="bg-emerald-600 hover:bg-emerald-700"
              >
                {chatLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Trends Screen */}
      {currentScreen === 'trends' && (
        <div className="max-w-4xl mx-auto p-4 space-y-6">
          {/* Header */}
          <div className="pt-4">
            <h1 className="text-3xl font-bold text-gray-900">Health Trends</h1>
            <p className="text-gray-600">Track your progress over time</p>
          </div>

          {/* Period Selector */}
          <Tabs value={trendPeriod} onValueChange={(v) => setTrendPeriod(v as any)}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="week">Week</TabsTrigger>
              <TabsTrigger value="month">Month</TabsTrigger>
              <TabsTrigger value="year">Year</TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Charts */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Scale className="w-5 h-5 text-purple-600" />
                  Weight Progress
                </CardTitle>
              </CardHeader>
              <CardContent>
                <SimpleChart
                  data={trendData}
                  dataKey="weight"
                  color="#8b5cf6"
                  type="line"
                  label="Weight (kg)"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Flame className="w-5 h-5 text-red-600" />
                  Calorie Intake
                </CardTitle>
              </CardHeader>
              <CardContent>
                <SimpleChart
                  data={trendData}
                  dataKey="calories"
                  color="#ef4444"
                  type="bar"
                  label="Calories (kcal)"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Footprints className="w-5 h-5 text-blue-600" />
                  Daily Steps
                </CardTitle>
              </CardHeader>
              <CardContent>
                <SimpleChart
                  data={trendData}
                  dataKey="steps"
                  color="#3b82f6"
                  type="bar"
                  label="Steps"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Moon className="w-5 h-5 text-indigo-600" />
                  Sleep Duration
                </CardTitle>
              </CardHeader>
              <CardContent>
                <SimpleChart
                  data={trendData}
                  dataKey="sleep"
                  color="#6366f1"
                  type="line"
                  label="Hours"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Droplet className="w-5 h-5 text-emerald-600" />
                  Water Intake
                </CardTitle>
              </CardHeader>
              <CardContent>
                <SimpleChart
                  data={trendData}
                  dataKey="water"
                  color="#10b981"
                  type="bar"
                  label="Glasses"
                />
              </CardContent>
            </Card>
          </div>

          {/* AI Insights */}
          <Card className="bg-gradient-to-br from-emerald-50 to-blue-50 border-emerald-200">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Award className="w-5 h-5 text-emerald-600" />
                AI Insights
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-sm text-gray-700">
                <span className="font-medium">Great job!</span> Your average daily steps increased by 15% this week.
              </p>
              <p className="text-sm text-gray-700">
                <span className="font-medium">Sleep pattern:</span> You're consistently getting 7-8 hours of sleep. Keep it up!
              </p>
              <p className="text-sm text-gray-700">
                <span className="font-medium">Hydration tip:</span> Try to drink more water. You're averaging 6 glasses per day.
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Profile Screen */}
      {currentScreen === 'profile' && (
        <div className="max-w-4xl mx-auto p-4 space-y-6">
          {/* Header */}
          <div className="pt-4">
            <h1 className="text-3xl font-bold text-gray-900">Profile</h1>
            <p className="text-gray-600">Manage your settings and goals</p>
          </div>

          {/* Profile Header */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center">
                  <User className="w-10 h-10 text-emerald-600" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Health User</h2>
                  <p className="text-gray-600">Member since January 2026</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Goals Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5 text-emerald-600" />
                Daily Goals
              </CardTitle>
              <CardDescription>Set your daily health targets</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label className="text-sm font-medium">Calorie Target</Label>
                  <span className="text-sm text-gray-600">{goals.calories} kcal</span>
                </div>
                <Input
                  type="number"
                  value={goals.calories}
                  onChange={(e) => setGoals(prev => ({ ...prev, calories: parseInt(e.target.value) || 0 }))}
                  className="w-full"
                />
              </div>

              <Separator />

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label className="text-sm font-medium">Step Goal</Label>
                  <span className="text-sm text-gray-600">{goals.steps} steps</span>
                </div>
                <Input
                  type="number"
                  value={goals.steps}
                  onChange={(e) => setGoals(prev => ({ ...prev, steps: parseInt(e.target.value) || 0 }))}
                  className="w-full"
                />
              </div>

              <Separator />

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label className="text-sm font-medium">Sleep Target</Label>
                  <span className="text-sm text-gray-600">{goals.sleep} hours</span>
                </div>
                <Input
                  type="number"
                  value={goals.sleep}
                  onChange={(e) => setGoals(prev => ({ ...prev, sleep: parseInt(e.target.value) || 0 }))}
                  className="w-full"
                  step="0.5"
                />
              </div>

              <Separator />

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label className="text-sm font-medium">Water Goal</Label>
                  <span className="text-sm text-gray-600">{goals.water} glasses</span>
                </div>
                <Input
                  type="number"
                  value={goals.water}
                  onChange={(e) => setGoals(prev => ({ ...prev, water: parseInt(e.target.value) || 0 }))}
                  className="w-full"
                />
              </div>

              <Button
                className="w-full bg-emerald-600 hover:bg-emerald-700"
                onClick={() => {
                  setMetrics(prev => ({
                    ...prev,
                    calories: { ...prev.calories, goal: goals.calories },
                    steps: { ...prev.steps, goal: goals.steps },
                    water: { ...prev.water, goal: goals.water }
                  }))
                }}
              >
                Save Goals
              </Button>
            </CardContent>
          </Card>

          {/* Settings Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-emerald-600" />
                Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-sm font-medium">Notifications</Label>
                  <p className="text-xs text-gray-500">Receive health reminders</p>
                </div>
                <Switch
                  checked={settings.notifications}
                  onCheckedChange={(checked) => setSettings(prev => ({ ...prev, notifications: checked }))}
                />
              </div>

              <Separator />

              <div className="space-y-2">
                <Label className="text-sm font-medium">Units</Label>
                <div className="flex gap-2">
                  <Button
                    variant={settings.units === 'metric' ? 'default' : 'outline'}
                    className={settings.units === 'metric' ? 'bg-emerald-600 hover:bg-emerald-700' : ''}
                    onClick={() => setSettings(prev => ({ ...prev, units: 'metric' }))}
                  >
                    Metric
                  </Button>
                  <Button
                    variant={settings.units === 'imperial' ? 'default' : 'outline'}
                    className={settings.units === 'imperial' ? 'bg-emerald-600 hover:bg-emerald-700' : ''}
                    onClick={() => setSettings(prev => ({ ...prev, units: 'imperial' }))}
                  >
                    Imperial
                  </Button>
                </div>
              </div>

              <Separator />

              <Button variant="outline" className="w-full">
                <Download className="w-4 h-4 mr-2" />
                Export Health Data
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg">
        <div className="max-w-4xl mx-auto flex justify-around">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = currentScreen === item.id
            return (
              <button
                key={item.id}
                onClick={() => setCurrentScreen(item.id)}
                className={cn(
                  "flex flex-col items-center gap-1 py-3 px-4 transition-colors flex-1",
                  isActive
                    ? "text-emerald-600"
                    : "text-gray-500 hover:text-gray-700"
                )}
              >
                <Icon className="w-6 h-6" />
                <span className="text-xs font-medium">{item.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Log Meal Modal */}
      <Dialog open={mealModalOpen} onOpenChange={setMealModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Log Meal</DialogTitle>
            <DialogDescription>Enter your meal details</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Meal Name</Label>
              <Input
                value={mealForm.name}
                onChange={(e) => setMealForm(prev => ({ ...prev, name: e.target.value }))}
                placeholder="e.g., Chicken salad"
              />
            </div>
            <div className="space-y-2">
              <Label>Calories</Label>
              <Input
                type="number"
                value={mealForm.calories}
                onChange={(e) => setMealForm(prev => ({ ...prev, calories: e.target.value }))}
                placeholder="e.g., 450"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setMealModalOpen(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleLogMeal}
              className="flex-1 bg-emerald-600 hover:bg-emerald-700"
            >
              Log Meal
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Log Exercise Modal */}
      <Dialog open={exerciseModalOpen} onOpenChange={setExerciseModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Log Exercise</DialogTitle>
            <DialogDescription>Enter your activity details</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Activity</Label>
              <Input
                value={exerciseForm.activity}
                onChange={(e) => setExerciseForm(prev => ({ ...prev, activity: e.target.value }))}
                placeholder="e.g., Running"
              />
            </div>
            <div className="space-y-2">
              <Label>Duration (minutes)</Label>
              <Input
                type="number"
                value={exerciseForm.duration}
                onChange={(e) => setExerciseForm(prev => ({ ...prev, duration: e.target.value }))}
                placeholder="e.g., 30"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setExerciseModalOpen(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleLogExercise}
              className="flex-1 bg-emerald-600 hover:bg-emerald-700"
            >
              Log Exercise
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Log Water Modal */}
      <Dialog open={waterModalOpen} onOpenChange={setWaterModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Log Water</DialogTitle>
            <DialogDescription>Add one glass of water to your daily intake</DialogDescription>
          </DialogHeader>
          <div className="py-6 text-center">
            <Droplet className="w-16 h-16 mx-auto text-emerald-600 mb-4" />
            <p className="text-lg font-medium">
              Current: {metrics.water.current} / {metrics.water.goal} glasses
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setWaterModalOpen(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleLogWater}
              className="flex-1 bg-emerald-600 hover:bg-emerald-700"
            >
              Add Water
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
