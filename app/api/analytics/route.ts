import { NextResponse } from "next/server"
import { supabaseAdmin, isSupabaseConfigured, fallbackAnalytics } from "@/lib/supabase"

export async function GET() {
  try {
    if (isSupabaseConfigured() && supabaseAdmin) {
      // Try to get real data from Supabase
      const [agentsResult, tasksResult] = await Promise.all([
        supabaseAdmin.from("agents").select("*"),
        supabaseAdmin.from("tasks").select("*"),
      ])

      if (!agentsResult.error && !tasksResult.error) {
        const agents = agentsResult.data || []
        const tasks = tasksResult.data || []

        const completedTasks = tasks.filter((task) => task.status === "completed")
        const pendingTasks = tasks.filter((task) => task.status === "pending")
        const inProgressTasks = tasks.filter((task) => task.status === "in-progress")
        const activeAgents = agents.filter((agent) => agent.active)

        return NextResponse.json({
          success: true,
          data: {
            totalAgents: agents.length,
            activeAgents: activeAgents.length,
            totalTasks: tasks.length,
            completedTasks: completedTasks.length,
            pendingTasks: pendingTasks.length,
            inProgressTasks: inProgressTasks.length,
            successRate: tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0,
            recentActivity: tasks.slice(0, 5).map((task) => ({
              id: task.id,
              action: `Task ${task.status}`,
              details: { task: task.title },
              timestamp: task.updated_at,
            })),
            agentPerformance: agents.map((agent) => ({
              id: agent.id,
              name: agent.name,
              tasksCompleted: completedTasks.filter((task) => task.agent_id === agent.id).length,
              category: agent.category,
            })),
          },
        })
      }
    }

    // Fallback to static data
    return NextResponse.json({
      success: true,
      data: fallbackAnalytics,
      source: "fallback",
    })
  } catch (error) {
    console.error("Analytics API error:", error)

    // Return fallback data on error
    return NextResponse.json({
      success: true,
      data: fallbackAnalytics,
      source: "fallback",
    })
  }
}
