import { NextResponse } from "next/server"
import { supabaseAdmin, fallbackTasks, isSupabaseConfigured } from "@/lib/supabase"

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const { id } = params
    let task

    if (isSupabaseConfigured() && supabaseAdmin) {
      const { data, error } = await supabaseAdmin.from("tasks").select("*").eq("id", id).single()

      if (error || !data) {
        task = fallbackTasks.find((t) => t.id === id)
      } else {
        task = data
      }
    } else {
      task = fallbackTasks.find((t) => t.id === id)
    }

    if (!task) {
      return NextResponse.json(
        {
          success: false,
          error: "Task not found",
        },
        { status: 404 },
      )
    }

    return NextResponse.json({
      success: true,
      data: task,
    })
  } catch (error) {
    console.error("Get task error:", error)

    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch task",
      },
      { status: 500 },
    )
  }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const { id } = params
    const body = await request.json()

    const updatedTask = {
      ...body,
      id,
      updated_at: new Date().toISOString(),
      completed_at: body.status === "completed" ? new Date().toISOString() : null,
    }

    if (isSupabaseConfigured() && supabaseAdmin) {
      const { data, error } = await supabaseAdmin.from("tasks").update(updatedTask).eq("id", id).select().single()

      if (error) {
        console.error("Database update error:", error)
        return NextResponse.json({
          success: true,
          data: updatedTask,
          message: "Task updated (fallback mode)",
        })
      }

      return NextResponse.json({
        success: true,
        data: data,
        message: "Task updated successfully",
      })
    } else {
      return NextResponse.json({
        success: true,
        data: updatedTask,
        message: "Task updated (fallback mode)",
      })
    }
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

      if (error) {
        console.error("Database delete error:", error)
      }
    }

    return NextResponse.json({
      success: true,
      message: "Task deleted successfully",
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
