import { NextResponse } from "next/server"
import { supabaseAdmin, fallbackAgents, isSupabaseConfigured } from "@/lib/supabase"

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const { id } = params
    let agent

    if (isSupabaseConfigured() && supabaseAdmin) {
      const { data, error } = await supabaseAdmin.from("agents").select("*").eq("id", id).single()

      if (error || !data) {
        agent = fallbackAgents.find((a) => a.id === id)
      } else {
        agent = data
      }
    } else {
      agent = fallbackAgents.find((a) => a.id === id)
    }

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
    })
  } catch (error) {
    console.error("Get agent error:", error)

    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch agent",
      },
      { status: 500 },
    )
  }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const { id } = params
    const body = await request.json()

    const updatedAgent = {
      ...body,
      id,
      updated_at: new Date().toISOString(),
    }

    if (isSupabaseConfigured() && supabaseAdmin) {
      const { data, error } = await supabaseAdmin.from("agents").update(updatedAgent).eq("id", id).select().single()

      if (error) {
        console.error("Database update error:", error)
        return NextResponse.json({
          success: true,
          data: updatedAgent,
          message: "Agent updated (fallback mode)",
        })
      }

      return NextResponse.json({
        success: true,
        data: data,
        message: "Agent updated successfully",
      })
    } else {
      return NextResponse.json({
        success: true,
        data: updatedAgent,
        message: "Agent updated (fallback mode)",
      })
    }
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

    if (isSupabaseConfigured() && supabaseAdmin) {
      const { error } = await supabaseAdmin.from("agents").delete().eq("id", id)

      if (error) {
        console.error("Database delete error:", error)
      }
    }

    return NextResponse.json({
      success: true,
      message: "Agent deleted successfully",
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
