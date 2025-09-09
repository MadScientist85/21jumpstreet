import { NextResponse } from "next/server"
import { dbOperations } from "@/lib/supabase"

export async function GET() {
  try {
    // Try to get tasks from database first
    const { data: dbTasks, error } = await dbOperations.getTasks()

    if (error) {
      console.warn("Database error, using fallback tasks:", error)
    }

    // Always return success with data (fallback if needed)
    return NextResponse.json({
      success: true,
      data: dbTasks || [],
      source: error ? "fallback" : "database",
    })
  } catch (error) {
    console.error("Tasks API error:", error)

    // Always return fallback tasks
    return NextResponse.json({
      success: true,
      data: [],
      source: "fallback",
      error: error instanceof Error ? error.message : "Unknown error",
    })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    // Validate required fields
    if (!body.title || !body.description) {
      return NextResponse.json(
        {
          success: false,
          error: "Missing required fields: title, description",
        },
        { status: 400 },
      )
    }

    // Try to create task in database
    const { data: task, error } = await dbOperations.createTask({
      title: body.title,
      description: body.description,
      status: body.status || "pending",
      priority: body.priority || "medium",
      agent_id: body.agent_id,
    })

    if (error) {
      return NextResponse.json(
        {
          success: false,
          error: error.message || "Failed to create task",
        },
        { status: 500 },
      )
    }

    return NextResponse.json({
      success: true,
      data: task,
    })
  } catch (error) {
    console.error("POST /api/tasks error:", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
