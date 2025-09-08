import { NextResponse } from "next/server"
import { supabase, isSupabaseConfigured, fallbackAgents } from "@/lib/supabase"

export async function GET() {
  try {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from("agents").select("*").order("created_at", { ascending: false })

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
      data: fallbackAgents,
      source: "fallback",
    })
  } catch (error) {
    console.error("Agents API error:", error)

    return NextResponse.json({
      success: true,
      data: fallbackAgents,
      source: "fallback",
    })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from("agents").insert([body]).select().single()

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
      data: { ...body, id: `agent-${Date.now()}` },
      message: "Agent created (fallback mode)",
    })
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
