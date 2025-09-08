"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { QuickChat } from "@/components/quick-chat"
import { AIStatusMonitor } from "@/components/ai-status-monitor"
import { Bot, TrendingUp, Clock, MessageSquare, BarChart3, Users, Zap, ArrowRight } from "lucide-react"

interface DashboardData {
  totalAgents: number
  activeAgents: number
  totalTasks: number
  completedTasks: number
  pendingTasks: number
  inProgressTasks: number
  successRate: number
  recentActivity: Array<{
    id: string
    action: string
    details: any
    timestamp: string
  }>
}

export function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await fetch("/api/analytics")
        if (response.ok) {
          const result = await response.json()
          if (result.success && result.data) {
            setData(result.data)
          } else {
            setError("Failed to load dashboard data")
          }
        } else {
          setError("Failed to fetch dashboard data")
        }
      } catch (err) {
        console.error("Error fetching dashboard data:", err)
        setError("Network error occurred")
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div className="h-4 w-24 bg-muted animate-pulse rounded" />
                <div className="h-4 w-4 bg-muted animate-pulse rounded" />
              </CardHeader>
              <CardContent>
                <div className="h-8 w-16 bg-muted animate-pulse rounded mb-2" />
                <div className="h-3 w-32 bg-muted animate-pulse rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="flex items-center justify-center h-32">
            <div className="text-center">
              <p className="text-muted-foreground mb-2">{error || "Unable to load dashboard data"}</p>
              <Button onClick={() => window.location.reload()} variant="outline">
                Retry
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Welcome to LEGACORE™</h2>
          <p className="text-muted-foreground">Your AI-powered business automation platform</p>
        </div>
        <div className="flex gap-2">
          <Button asChild>
            <a href="/chat">
              <MessageSquare className="w-4 h-4 mr-2" />
              Start Chat
            </a>
          </Button>
          <Button variant="outline" asChild>
            <a href="/agents">
              <Bot className="w-4 h-4 mr-2" />
              View Agents
            </a>
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Agents</CardTitle>
            <Bot className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.totalAgents || 0}</div>
            <p className="text-xs text-muted-foreground">{data.activeAgents || 0} active agents</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tasks</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.totalTasks || 0}</div>
            <p className="text-xs text-muted-foreground">{data.completedTasks || 0} completed</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.successRate || 0}%</div>
            <Progress value={data.successRate || 0} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Tasks</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.pendingTasks || 0}</div>
            <p className="text-xs text-muted-foreground">Awaiting processing</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Get started with common tasks</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button asChild className="w-full justify-start">
              <a href="/chat">
                <MessageSquare className="w-4 h-4 mr-2" />
                Start AI Chat Session
                <ArrowRight className="w-4 h-4 ml-auto" />
              </a>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start bg-transparent">
              <a href="/agents">
                <Users className="w-4 h-4 mr-2" />
                Browse AI Agents
                <ArrowRight className="w-4 h-4 ml-auto" />
              </a>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start bg-transparent">
              <a href="/admin">
                <Zap className="w-4 h-4 mr-2" />
                System Administration
                <ArrowRight className="w-4 h-4 ml-auto" />
              </a>
            </Button>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest system events and updates</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data.recentActivity && data.recentActivity.length > 0 ? (
                data.recentActivity.slice(0, 5).map((activity) => (
                  <div key={activity.id} className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-primary rounded-full" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{activity.action}</p>
                      {activity.details && (
                        <p className="text-xs text-muted-foreground">
                          {typeof activity.details === "object" ? JSON.stringify(activity.details) : activity.details}
                        </p>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(activity.timestamp).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-4">
                  <p className="text-sm text-muted-foreground">No recent activity</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* System Status */}
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <h3 className="text-lg font-semibold mb-4">System Status</h3>
          <AIStatusMonitor />
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-4">Quick Chat Demo</h3>
          <QuickChat
            agentId="surplus-funds-specialist"
            agentName="Surplus Funds Specialist"
            agentCategory="surplus-funds"
          />
        </div>
      </div>
    </div>
  )
}
