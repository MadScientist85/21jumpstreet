import { type NextRequest, NextResponse } from "next/server"
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params

    if (!isSupabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 })
    }

    const { data: task, error } = await supabaseAdmin.from("tasks").select("*").eq("id", id).single()

    if (error) {
      console.error("❌ Task fetch error:", error)
      return NextResponse.json({ error: "Task not found" }, { status: 404 })
    }

    return NextResponse.json(task)
  } catch (error) {
    console.error("❌ Task fetch error:", error)
    return NextResponse.json({ error: "Failed to fetch task" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params
    const body = await request.json()

    if (!isSupabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 })
    }

    const updateData: any = {
      title: body.title,
      description: body.description,
      status: body.status,
      priority: body.priority,
      input_data: body.input_data,
      output_data: body.output_data,
      updated_at: new Date().toISOString(),
    }

    // Set completed_at if status is completed
    if (body.status === "completed") {
      updateData.completed_at = new Date().toISOString()
    }

    const { data: task, error } = await supabaseAdmin.from("tasks").update(updateData).eq("id", id).select().single()

    if (error) {
      console.error("❌ Task update error:", error)
      return NextResponse.json({ error: "Failed to update task" }, { status: 500 })
    }

    return NextResponse.json(task)
  } catch (error) {
    console.error("❌ Task update error:", error)
    return NextResponse.json({ error: "Failed to update task" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params

    if (!isSupabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 })
    }

    const { error } = await supabaseAdmin.from("tasks").delete().eq("id", id)

    if (error) {
      console.error("❌ Task deletion error:", error)
      return NextResponse.json({ error: "Failed to delete task" }, { status: 500 })
    }

    return NextResponse.json({ message: "Task deleted successfully" })
  } catch (error) {
    console.error("❌ Task deletion error:", error)
    return NextResponse.json({ error: "Failed to delete task" }, { status: 500 })
  }
}
