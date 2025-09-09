import { NextResponse } from "next/server"
import { dbOperations } from "@/lib/supabase"

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const { id } = params

    if (!id) {
      return NextResponse.json(
        {
          success: false,
          error: "Task ID is required",
        },
        { status: 400 },
      )
    }

    // For now, return a mock task since we don't have a getTaskById method yet
    return NextResponse.json({
      success: true,
      data: {
        id,
        title: "Sample Task",
        description: "This is a sample task",
        status: "pending",
        priority: "medium",
        created_at: new Date().toISOString(),
      },
      source: "mock",
    })
  } catch (error) {
    console.error("GET /api/tasks/[id] error:", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const { id } = params
    const body = await request.json()

    if (!id) {
      return NextResponse.json(
        {
          success: false,
          error: "Task ID is required",
        },
        { status: 400 },
      )
    }

    // Try to update task in database
    const { data: task, error } = await dbOperations.updateTask(id, body)

    if (error) {
      return NextResponse.json(
        {
          success: false,
          error: error.message || "Failed to update task",
        },
        { status: 500 },
      )
    }

    return NextResponse.json({
      success: true,
      data: task,
    })
  } catch (error) {
    console.error("PUT /api/tasks/[id] error:", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const { id } = params

    if (!id) {
      return NextResponse.json(
        {
          success: false,
          error: "Task ID is required",
        },
        { status: 400 },
      )
    }

    // For now, return success without actually deleting
    return NextResponse.json({
      success: true,
      message: "Task deleted successfully",
      data: { id },
    })
  } catch (error) {
    console.error("DELETE /api/tasks/[id] error:", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
