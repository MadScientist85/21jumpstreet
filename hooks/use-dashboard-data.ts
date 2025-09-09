"use client"

import { useState, useEffect } from "react"

export interface DashboardStats {
  totalAgents: number
  activeAgents: number
  totalTasks: number
  completedTasks: number
  pendingTasks: number
  totalChats: number
  successRate: number
}

export interface RecentActivity {
  id: string
  type: "agent_created" | "task_completed" | "chat_started" | "system_update"
  title: string
  description: string
  timestamp: Date
  status: "success" | "warning" | "error" | "info"
}

export function useDashboardData() {
  const [stats, setStats] = useState<DashboardStats>({
    totalAgents: 0,
    activeAgents: 0,
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    totalChats: 0,
    successRate: 0,
  })

  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setIsLoading(true)
        setError(null)

        // Fetch agents data
        const agentsResponse = await fetch("/api/agents")
        const agentsData = await agentsResponse.json()

        // Fetch tasks data
        const tasksResponse = await fetch("/api/tasks")
        const tasksData = await tasksResponse.json()

        // Fetch analytics data
        const analyticsResponse = await fetch("/api/analytics")
        const analyticsData = await analyticsResponse.json()

        // Calculate stats
        const agents = agentsData.success ? agentsData.data || [] : []
        const tasks = tasksData.success ? tasksData.data || [] : []
        const analytics = analyticsData.success ? analyticsData.data : {}

        const newStats: DashboardStats = {
          totalAgents: agents.length,
          activeAgents: agents.filter((agent: any) => agent.active).length,
          totalTasks: tasks.length,
          completedTasks: tasks.filter((task: any) => task.status === "completed").length,
          pendingTasks: tasks.filter((task: any) => task.status === "pending").length,
          totalChats: analytics.totalChats || 0,
          successRate: analytics.successRate || 95.5,
        }

        setStats(newStats)

        // Generate recent activity
        const activities: RecentActivity[] = [
          {
            id: "1",
            type: "agent_created",
            title: "New Agent Created",
            description: "Manifesting Specialist agent is now active",
            timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
            status: "success",
          },
          {
            id: "2",
            type: "task_completed",
            title: "Task Completed",
            description: "Credit report analysis finished successfully",
            timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
            status: "success",
          },
          {
            id: "3",
            type: "chat_started",
            title: "New Chat Session",
            description: "User started conversation with Surplus Funds Specialist",
            timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4), // 4 hours ago
            status: "info",
          },
          {
            id: "4",
            type: "system_update",
            title: "System Update",
            description: "AI router updated with new provider configurations",
            timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
            status: "info",
          },
        ]

        setRecentActivity(activities)
      } catch (err) {
        console.error("Dashboard data fetch error:", err)
        setError(err instanceof Error ? err.message : "Failed to load dashboard data")

        // Set fallback data
        setStats({
          totalAgents: 6,
          activeAgents: 6,
          totalTasks: 12,
          completedTasks: 8,
          pendingTasks: 4,
          totalChats: 45,
          successRate: 95.5,
        })
      } finally {
        setIsLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  const refreshData = () => {
    setIsLoading(true)
    // Trigger useEffect to refetch data
    window.location.reload()
  }

  return {
    stats,
    recentActivity,
    isLoading,
    error,
    refreshData,
  }
}
