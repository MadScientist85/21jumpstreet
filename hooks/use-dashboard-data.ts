"use client"

import { useState, useEffect } from "react"
import { toast } from "sonner"

export interface DashboardStats {
  totalChats: number
  activeAgents: number
  completedTasks: number
  successRate: number
  avgResponseTime: number
}

export interface RecentActivity {
  id: string
  type: "chat" | "task" | "agent" | "system"
  title: string
  description: string
  timestamp: string
  status?: "success" | "error" | "pending"
}

export interface TopAgent {
  id: string
  name: string
  category: string
  usage: number
  successRate: number
}

export interface DashboardData {
  stats: DashboardStats
  recentActivity: RecentActivity[]
  topAgents: TopAgent[]
  systemHealth: {
    aiProviders: Record<string, boolean>
    database: boolean
    googleIntegrations: boolean
  }
}

export function useDashboardData() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)

      // Fetch analytics data
      const analyticsResponse = await fetch("/api/analytics")
      const analyticsData = await analyticsResponse.json()

      if (!analyticsResponse.ok) {
        throw new Error(analyticsData.error || "Failed to fetch analytics")
      }

      // Fetch system health
      const healthResponse = await fetch("/api/ai-status")
      const healthData = await healthResponse.json()

      if (!healthResponse.ok) {
        throw new Error(healthData.error || "Failed to fetch system health")
      }

      // Fetch recent activity
      const activityResponse = await fetch("/api/activity")
      const activityData = await activityResponse.json()

      const recentActivity: RecentActivity[] = activityData.success
        ? activityData.data.map((item: any) => ({
            id: item.id,
            type: item.type,
            title: item.title,
            description: item.description,
            timestamp: item.created_at,
            status: item.metadata?.status || "success",
          }))
        : [
            {
              id: "1",
              type: "system",
              title: "System Started",
              description: "LEGACORE platform initialized successfully",
              timestamp: new Date().toISOString(),
              status: "success",
            },
            {
              id: "2",
              type: "agent",
              title: "Agents Loaded",
              description: "6 specialized agents ready for deployment",
              timestamp: new Date(Date.now() - 300000).toISOString(),
              status: "success",
            },
          ]

      const dashboardData: DashboardData = {
        stats: {
          totalChats: analyticsData.data?.totalChats || 0,
          activeAgents: analyticsData.data?.activeAgents || 6,
          completedTasks: analyticsData.data?.completedTasks || 0,
          successRate: analyticsData.data?.successRate || 95.5,
          avgResponseTime: analyticsData.data?.avgResponseTime || 1.2,
        },
        recentActivity,
        topAgents: analyticsData.data?.topAgents || [
          {
            id: "manifesting-specialist",
            name: "Manifesting Specialist",
            category: "personal-development",
            usage: 25,
            successRate: 98,
          },
          {
            id: "credit-repair-expert",
            name: "Credit Repair Expert",
            category: "credit-repair",
            usage: 22,
            successRate: 96,
          },
          {
            id: "surplus-funds-specialist",
            name: "Surplus Funds Specialist",
            category: "surplus-funds",
            usage: 18,
            successRate: 94,
          },
        ],
        systemHealth: {
          aiProviders: healthData.data?.ai?.providers || {},
          database: healthData.data?.database?.connected || false,
          googleIntegrations: healthData.data?.google?.status?.hasAnyAuth || false,
        },
      }

      setData(dashboardData)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to fetch dashboard data"
      setError(errorMessage)
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const refreshData = () => {
    fetchDashboardData()
  }

  useEffect(() => {
    fetchDashboardData()

    // Set up auto-refresh every 30 seconds
    const interval = setInterval(fetchDashboardData, 30000)

    return () => clearInterval(interval)
  }, [])

  return {
    data,
    loading,
    error,
    refreshData,
  }
}

export default useDashboardData
