import { NextResponse } from "next/server"
import { supabaseAdmin, isSupabaseConfigured, fallbackAgents } from "@/lib/supabase"

export async function GET() {
  try {
    if (isSupabaseConfigured() && supabaseAdmin) {
      const { data: agents, error } = await supabaseAdmin
        .from("agents")
        .select("*")
        .order("created_at", { ascending: false })

      if (!error && agents) {
        return NextResponse.json({
          success: true,
          agents,
          source: "database",
        })
      }
    }

    // Return fallback agents
    return NextResponse.json({
      success: true,
      agents: fallbackAgents,
      source: "fallback",
    })
  } catch (error) {
    console.error("Agents API error:", error)

    return NextResponse.json({
      success: true,
      agents: fallbackAgents,
      source: "fallback",
    })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    if (isSupabaseConfigured() && supabaseAdmin) {
      const { data: agent, error } = await supabaseAdmin
        .from("agents")
        .insert([
          {
            name: body.name,
            description: body.description,
            system_prompt: body.system_prompt,
            category: body.category,
            model: body.model || "gpt-4o",
            functions: body.functions || [],
            examples: body.examples || [],
            version: body.version || "1.0",
            active: body.active !== false,
          },
        ])
        .select()
        .single()

      if (!error && agent) {
        return NextResponse.json({
          success: true,
          agent,
        })
      }
    }

    // Fallback response
    return NextResponse.json(
      {
        success: false,
        error: "Database not configured",
      },
      { status: 500 },
    )
  } catch (error) {
    console.error("Create agent error:", error)

    return NextResponse.json(
      {
        success: false,
        error: "Failed to create agent",
      },
      { status: 500 },
    )
  }
}
