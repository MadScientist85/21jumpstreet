import { NextResponse } from "next/server"
import { supabaseAdmin, fallbackTasks, fallbackActivityLogs, isSupabaseConfigured } from "@/lib/supabase"

export async function GET() {
  try {
    let tasks, activityLogs

    if (isSupabaseConfigured() && supabaseAdmin) {
      // Try to fetch from database
      const [tasksResult, logsResult] = await Promise.all([
        supabaseAdmin.from("tasks").select("*"),
        supabaseAdmin.from("activity_logs").select("*").order("created_at", { ascending: false }).limit(10),
      ])

      tasks = tasksResult.data || fallbackTasks
      activityLogs = logsResult.data || fallbackActivityLogs
    } else {
      // Use fallback data
      tasks = fallbackTasks
      activityLogs = fallbackActivityLogs
    }

    // Calculate analytics
    const totalTasks = tasks.length
    const completedTasks = tasks.filter((task: any) => task.status === "completed").length
    const pendingTasks = tasks.filter((task: any) => task.status === "pending").length
    const inProgressTasks = tasks.filter((task: any) => task.status === "in_progress").length

    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

    // Task distribution by category
    const tasksByCategory = tasks.reduce((acc: any, task: any) => {
      const category = task.category || "general"
      acc[category] = (acc[category] || 0) + 1
      return acc
    }, {})

    // Recent activity
    const recentActivity = activityLogs.slice(0, 5).map((log: any) => ({
      id: log.id,
      action: log.action,
      details: log.details,
      timestamp: log.created_at,
    }))

    return NextResponse.json({
      success: true,
      data: {
        overview: {
          totalTasks,
          completedTasks,
          pendingTasks,
          inProgressTasks,
          completionRate,
        },
        tasksByCategory,
        recentActivity,
        systemStatus: {
          database: isSupabaseConfigured() ? "connected" : "fallback",
          aiProviders: ["openai", "groq", "xai"].filter((provider) => process.env[`${provider.toUpperCase()}_API_KEY`]),
        },
      },
    })
  } catch (error) {
    console.error("Analytics API error:", error)

    // Return fallback analytics
    return NextResponse.json({
      success: true,
      data: {
        overview: {
          totalTasks: 2,
          completedTasks: 1,
          pendingTasks: 0,
          inProgressTasks: 1,
          completionRate: 50,
        },
        tasksByCategory: {
          "surplus-funds": 1,
          "credit-repair": 1,
        },
        recentActivity: [
          {
            id: "1",
            action: "task_created",
            details: { task_title: "Research surplus funds" },
            timestamp: new Date().toISOString(),
          },
        ],
        systemStatus: {
          database: "fallback",
          aiProviders: ["openai"],
        },
      },
    })
  }
}
