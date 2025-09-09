import { NextResponse } from "next/server"
import { dbOperations } from "@/lib/supabase"
import { getAgentById } from "@/lib/agents.config"

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const { id } = params

    if (!id) {
      return NextResponse.json(
        {
          success: false,
          error: "Agent ID is required",
        },
        { status: 400 },
      )
    }

    // Try to get agent from database first
    const { data: dbAgent, error } = await dbOperations.getAgentById(id)

    if (error) {
      console.warn("Database error, using default agent:", error)
    }

    // Fallback to default agents if database fails
    const agent = dbAgent || getAgentById(id)

    if (!agent) {
      return NextResponse.json(
        {
          success: false,
          error: "Agent not found",
        },
        { status: 404 },
      )
    }

    return NextResponse.json({
      success: true,
      data: agent,
      source: dbAgent ? "database" : "default",
    })
  } catch (error) {
    console.error("GET /api/agents/[id] error:", error)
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
          error: "Agent ID is required",
        },
        { status: 400 },
      )
    }

    // For now, return success without actually updating (since we're using default agents)
    return NextResponse.json({
      success: true,
      message: "Agent update not implemented yet",
      data: { id, ...body },
    })
  } catch (error) {
    console.error("PUT /api/agents/[id] error:", error)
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
          error: "Agent ID is required",
        },
        { status: 400 },
      )
    }

    // For now, return success without actually deleting (since we're using default agents)
    return NextResponse.json({
      success: true,
      message: "Agent deletion not implemented yet",
      data: { id },
    })
  } catch (error) {
    console.error("DELETE /api/agents/[id] error:", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
