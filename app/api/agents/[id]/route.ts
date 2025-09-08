import { NextResponse } from "next/server"
import { supabase, isSupabaseConfigured, fallbackAgents } from "@/lib/supabase"

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const { id } = params

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from("agents").select("*").eq("id", id).single()

      if (!error && data) {
        return NextResponse.json({
          success: true,
          data: data,
        })
      }
    }

    // Fallback to static data
    const agent = fallbackAgents.find((a) => a.id === id)

    if (agent) {
      return NextResponse.json({
        success: true,
        data: agent,
        source: "fallback",
      })
    }

    return NextResponse.json(
      {
        success: false,
        error: "Agent not found",
      },
      { status: 404 },
    )
  } catch (error) {
    console.error("Get agent error:", error)

    return NextResponse.json(
      {
        success: false,
        error: "Failed to get agent",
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
      const { data, error } = await supabase.from("agents").update(body).eq("id", id).select().single()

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
      message: "Agent updated (fallback mode)",
    })
  } catch (error) {
    console.error("Update agent error:", error)

    return NextResponse.json(
      {
        success: false,
        error: "Failed to update agent",
      },
      { status: 500 },
    )
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const { id } = params

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from("agents").delete().eq("id", id)

      if (!error) {
        return NextResponse.json({
          success: true,
          message: "Agent deleted successfully",
        })
      }
    }

    // Fallback response
    return NextResponse.json({
      success: true,
      message: "Agent deleted (fallback mode)",
    })
  } catch (error) {
    console.error("Delete agent error:", error)

    return NextResponse.json(
      {
        success: false,
        error: "Failed to delete agent",
      },
      { status: 500 },
    )
  }
}
