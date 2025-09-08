import { NextResponse } from "next/server"
import { supabase, isSupabaseConfigured, fallbackTasks } from "@/lib/supabase"

export async function GET() {
  try {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from("tasks").select("*").order("created_at", { ascending: false })

      if (!error && data) {
        return NextResponse.json({
          success: true,
          data: data,
          source: "database",
        })
      }
    }

    // Fallback to static data
    return NextResponse.json({
      success: true,
      data: fallbackTasks,
      source: "fallback",
    })
  } catch (error) {
    console.error("Tasks API error:", error)

    return NextResponse.json({
      success: true,
      data: fallbackTasks,
      source: "fallback",
    })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from("tasks").insert([body]).select().single()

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
      data: { ...body, id: `task-${Date.now()}` },
      message: "Task created (fallback mode)",
    })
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
