import { NextResponse } from "next/server"
import { supabaseAdmin, fallbackTasks, isSupabaseConfigured } from "@/lib/supabase"

export async function GET() {
  try {
    let tasks

    if (isSupabaseConfigured() && supabaseAdmin) {
      const { data, error } = await supabaseAdmin.from("tasks").select("*").order("created_at", { ascending: false })

      if (error) {
        console.error("Database error:", error)
        tasks = fallbackTasks
      } else {
        tasks = data || fallbackTasks
      }
    } else {
      tasks = fallbackTasks
    }

    return NextResponse.json({
      success: true,
      data: tasks,
    })
  } catch (error) {
    console.error("Tasks API error:", error)

    return NextResponse.json({
      success: true,
      data: fallbackTasks,
    })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    const newTask = {
      id: Date.now().toString(),
      title: body.title,
      description: body.description,
      agent_id: body.agent_id,
      user_id: body.user_id || "admin",
      status: body.status || "pending",
      priority: body.priority || "medium",
      input_data: body.input_data || {},
      output_data: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      completed_at: null,
    }

    if (isSupabaseConfigured() && supabaseAdmin) {
      const { data, error } = await supabaseAdmin.from("tasks").insert([newTask]).select().single()

      if (error) {
        console.error("Database insert error:", error)
        return NextResponse.json({
          success: true,
          data: newTask,
          message: "Task created (fallback mode)",
        })
      }

      return NextResponse.json({
        success: true,
        data: data,
        message: "Task created successfully",
      })
    } else {
      return NextResponse.json({
        success: true,
        data: newTask,
        message: "Task created (fallback mode)",
      })
    }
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
