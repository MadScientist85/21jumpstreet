import { type NextRequest, NextResponse } from "next/server"
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase"

export async function GET(request: NextRequest) {
  try {
    // If Supabase is not configured, return fallback data
    if (!isSupabaseConfigured()) {
      console.log("📊 Analytics API: Using fallback data (Supabase not configured)")
      return NextResponse.json({
        totalAgents: 5,
        activeAgents: 4,
        totalTasks: 23,
        completedTasks: 18,
        pendingTasks: 5,
        successRate: 78.3,
        recentActivity: [
          {
            id: "1",
            action: "Agent Created",
            agent_name: "Surplus Funds Specialist",
            timestamp: new Date().toISOString(),
          },
          {
            id: "2",
            action: "Task Completed",
            agent_name: "Credit Repair Expert",
            timestamp: new Date(Date.now() - 3600000).toISOString(),
          },
          {
            id: "3",
            action: "Chat Session",
            agent_name: "Trust Management AI",
            timestamp: new Date(Date.now() - 7200000).toISOString(),
          },
        ],
        usage: {
          daily: [
            { date: "2024-01-01", requests: 45 },
            { date: "2024-01-02", requests: 52 },
            { date: "2024-01-03", requests: 38 },
            { date: "2024-01-04", requests: 61 },
            { date: "2024-01-05", requests: 47 },
          ],
        },
      })
    }

    // Fetch real data from Supabase
    const [agentsResult, tasksResult, logsResult] = await Promise.allSettled([
      supabaseAdmin.from("agents").select("id, active"),
      supabaseAdmin.from("tasks").select("id, status"),
      supabaseAdmin.from("activity_logs").select("*").order("created_at", { ascending: false }).limit(10),
    ])

    // Process agents data
    const agents = agentsResult.status === "fulfilled" ? agentsResult.value.data || [] : []
    const totalAgents = agents.length
    const activeAgents = agents.filter((agent: any) => agent.active).length

    // Process tasks data
    const tasks = tasksResult.status === "fulfilled" ? tasksResult.value.data || [] : []
    const totalTasks = tasks.length
    const completedTasks = tasks.filter((task: any) => task.status === "completed").length
    const pendingTasks = tasks.filter((task: any) => task.status === "pending").length
    const successRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0

    // Process activity logs
    const recentActivity = logsResult.status === "fulfilled" ? logsResult.value.data || [] : []

    return NextResponse.json({
      totalAgents,
      activeAgents,
      totalTasks,
      completedTasks,
      pendingTasks,
      successRate: Math.round(successRate * 10) / 10,
      recentActivity: recentActivity.slice(0, 5),
      usage: {
        daily: [
          { date: "2024-01-01", requests: 45 },
          { date: "2024-01-02", requests: 52 },
          { date: "2024-01-03", requests: 38 },
          { date: "2024-01-04", requests: 61 },
          { date: "2024-01-05", requests: 47 },
        ],
      },
    })
  } catch (error) {
    console.error("❌ Analytics API Error:", error)
    return NextResponse.json(
      {
        error: "Failed to fetch analytics data",
        totalAgents: 0,
        activeAgents: 0,
        totalTasks: 0,
        completedTasks: 0,
        pendingTasks: 0,
        successRate: 0,
        recentActivity: [],
        usage: { daily: [] },
      },
      { status: 500 },
    )
  }
}
