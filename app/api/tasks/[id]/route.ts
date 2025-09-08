import { NextResponse } from "next/server"
import { supabase, isSupabaseConfigured, fallbackTasks } from "@/lib/supabase"

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const { id } = params

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from("tasks").select("*").eq("id", id).single()

      if (!error && data) {
        return NextResponse.json({
          success: true,
          data: data,
        })
      }
    }

    // Fallback to static data
    const task = fallbackTasks.find((t) => t.id === id)

    if (task) {
      return NextResponse.json({
        success: true,
        data: task,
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

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from("tasks").update(body).eq("id", id).select().single()

      if (!error && data) {
        return NextResponse.json({
          success: true,
          data: data,
        })
      }
    }

    // Fallback response
    return NextResponse.json({
      success: true,
      data: { ...body, id },
      message: "Task updated (fallback mode)",
    })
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

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from("tasks").delete().eq("id", id)

      if (!error) {
        return NextResponse.json({
          success: true,
          message: "Task deleted successfully",
        })
      }
    }

    // Fallback response
    return NextResponse.json({
      success: true,
      message: "Task deleted (fallback mode)",
    })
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
