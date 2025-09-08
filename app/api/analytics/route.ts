import { NextResponse } from "next/server"
import { supabase, isSupabaseConfigured, fallbackAnalytics } from "@/lib/supabase"

export async function GET() {
  try {
    if (isSupabaseConfigured && supabase) {
      // Try to get real data from Supabase
      const [agentsResult, tasksResult] = await Promise.all([
        supabase.from("agents").select("*"),
        supabase.from("tasks").select("*"),
      ])

      if (!agentsResult.error && !tasksResult.error) {
        const agents = agentsResult.data || []
        const tasks = tasksResult.data || []

        const completedTasks = tasks.filter((task) => task.status === "completed")
        const activeTasks = tasks.filter((task) => task.status !== "completed")

        return NextResponse.json({
          success: true,
          data: {
            totalAgents: agents.length,
            activeTasks: activeTasks.length,
            completedTasks: completedTasks.length,
            totalRevenue: 125000, // This would come from a revenue table
            monthlyGrowth: 15.2,
            taskCompletionRate: tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0,
            averageResponseTime: 2.3,
            clientSatisfaction: 94,
            recentTasks: tasks.slice(0, 5),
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
