import { NextResponse } from "next/server"
import { supabaseAdmin, isSupabaseConfigured, fallbackTasks } from "@/lib/supabase"

export async function GET() {
  try {
    if (isSupabaseConfigured() && supabaseAdmin) {
      const { data: tasks, error } = await supabaseAdmin
        .from("tasks")
        .select("*")
        .order("created_at", { ascending: false })

      if (!error && tasks) {
        return NextResponse.json({
          success: true,
          tasks,
          source: "database",
        })
      }
    }

    // Return fallback tasks
    return NextResponse.json({
      success: true,
      tasks: fallbackTasks,
      source: "fallback",
    })
  } catch (error) {
    console.error("Tasks API error:", error)

    return NextResponse.json({
      success: true,
      tasks: fallbackTasks,
      source: "fallback",
    })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    if (isSupabaseConfigured() && supabaseAdmin) {
      const { data: task, error } = await supabaseAdmin
        .from("tasks")
        .insert([
          {
            title: body.title,
            description: body.description,
            status: body.status || "pending",
            priority: body.priority || "medium",
            agent_id: body.agent_id,
          },
        ])
        .select()
        .single()

      if (!error && task) {
        return NextResponse.json({
          success: true,
          task,
        })
      }
    }

    // Fallback response
    return NextResponse.json(
      {
        success: false,
        error: "Database not configured",
      },
      { status: 500 },
    )
  } catch (error) {
    console.error("Create task error:", error)

    return NextResponse.json(
      {
        success: false,
        error: "Failed to create task",
      },
      { status: 500 },
    )
  }
}
