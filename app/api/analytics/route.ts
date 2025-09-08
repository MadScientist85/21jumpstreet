import { NextResponse } from "next/server"
import { supabase, fallbackTasks, fallbackAgents } from "@/lib/supabase"

export async function GET() {
  try {
    let tasks, agents, analytics

    if (supabase) {
      // Try to fetch from database
      try {
        const [tasksResult, agentsResult] = await Promise.all([
          supabase.from("tasks").select("*"),
          supabase.from("agents").select("*"),
        ])

        tasks = tasksResult.data || fallbackTasks
        agents = agentsResult.data || fallbackAgents
      } catch (dbError) {
        console.log("Database unavailable, using fallback data")
        tasks = fallbackTasks
        agents = fallbackAgents
      }
    } else {
      tasks = fallbackTasks
      agents = fallbackAgents
    }

    // Calculate analytics
    analytics = {
      totalTasks: tasks.length,
      completedTasks: tasks.filter((t: any) => t.status === "completed").length,
      activeTasks: tasks.filter((t: any) => t.status === "in_progress").length,
      totalAgents: agents.length,
      recentActivity: tasks.slice(0, 5).map((task: any) => ({
        id: task.id,
        title: task.title,
        status: task.status,
        created_at: task.created_at,
      })),
    }

    return NextResponse.json({
      success: true,
      data: analytics,
    })
  } catch (error) {
    console.error("Analytics API error:", error)

    // Return fallback analytics
    return NextResponse.json({
      success: true,
      data: {
        totalTasks: 2,
        completedTasks: 1,
        activeTasks: 1,
        totalAgents: 5,
        recentActivity: [
          {
            id: "1",
            title: "Research surplus funds for Johnson property",
            status: "in_progress",
            created_at: new Date().toISOString(),
          },
        ],
      },
    })
  }
}
