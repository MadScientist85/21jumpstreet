import { NextResponse } from "next/server"
import { supabaseAdmin, isSupabaseConfigured, fallbackTasks } from "@/lib/supabase"

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const { id } = params

    if (isSupabaseConfigured() && supabaseAdmin) {
      const { data: task, error } = await supabaseAdmin.from("tasks").select("*").eq("id", id).single()

      if (!error && task) {
        return NextResponse.json({
          success: true,
          task,
        })
      }
    }

    // Fallback to static task
    const fallbackTask = fallbackTasks.find((task) => task.id === id)

    if (fallbackTask) {
      return NextResponse.json({
        success: true,
        task: fallbackTask,
        source: "fallback",
      })
    }

    return NextResponse.json(
      {
        success: false,
        error: "Task not found",
      },
      { status: 404 },
    )
  } catch (error) {
    console.error("Get task error:", error)

    return NextResponse.json(
      {
        success: false,
        error: "Failed to get task",
      },
      { status: 500 },
    )
  }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const { id } = params
    const body = await request.json()

    if (isSupabaseConfigured() && supabaseAdmin) {
      const { data: task, error } = await supabaseAdmin
        .from("tasks")
        .update({
          title: body.title,
          description: body.description,
          status: body.status,
          priority: body.priority,
          agent_id: body.agent_id,
          updated_at: new Date().toISOString(),
          completed_at: body.status === "completed" ? new Date().toISOString() : null,
        })
        .eq("id", id)
        .select()
        .single()

      if (!error && task) {
        return NextResponse.json({
          success: true,
          task,
        })
      }
    }

    return NextResponse.json(
      {
        success: false,
        error: "Database not configured",
      },
      { status: 500 },
    )
  } catch (error) {
    console.error("Update task error:", error)

    return NextResponse.json(
      {
        success: false,
        error: "Failed to update task",
      },
      { status: 500 },
    )
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const { id } = params

    if (isSupabaseConfigured() && supabaseAdmin) {
      const { error } = await supabaseAdmin.from("tasks").delete().eq("id", id)

      if (!error) {
        return NextResponse.json({
          success: true,
        })
      }
    }

    return NextResponse.json(
      {
        success: false,
        error: "Database not configured",
      },
      { status: 500 },
    )
  } catch (error) {
    console.error("Delete task error:", error)

    return NextResponse.json(
      {
        success: false,
        error: "Failed to delete task",
      },
      { status: 500 },
    )
  }
}
