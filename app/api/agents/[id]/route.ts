import { NextResponse } from "next/server"
import { supabaseAdmin, isSupabaseConfigured, fallbackAgents } from "@/lib/supabase"

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const { id } = params

    if (isSupabaseConfigured() && supabaseAdmin) {
      const { data: agent, error } = await supabaseAdmin.from("agents").select("*").eq("id", id).single()

      if (!error && agent) {
        return NextResponse.json({
          success: true,
          agent,
        })
      }
    }

    // Fallback to static agent
    const fallbackAgent = fallbackAgents.find((agent) => agent.id === id)

    if (fallbackAgent) {
      return NextResponse.json({
        success: true,
        agent: fallbackAgent,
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

    if (isSupabaseConfigured() && supabaseAdmin) {
      const { data: agent, error } = await supabaseAdmin
        .from("agents")
        .update({
          name: body.name,
          description: body.description,
          system_prompt: body.system_prompt,
          category: body.category,
          model: body.model,
          functions: body.functions,
          examples: body.examples,
          version: body.version,
          active: body.active,
          updated_at: new Date().toISOString(),
        })
        .eq("id", id)
        .select()
        .single()

      if (!error && agent) {
        return NextResponse.json({
          success: true,
          agent,
        })
      }
    }

    return NextResponse.json(
      {
        success: false,
        error: "Database not configured",
      },
      { status: 500 },
    )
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

      if (!error) {
        return NextResponse.json({
          success: true,
        })
      }
    }

    return NextResponse.json(
      {
        success: false,
        error: "Database not configured",
      },
      { status: 500 },
    )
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
