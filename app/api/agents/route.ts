import { NextResponse } from "next/server"
import { supabase, fallbackAgents } from "@/lib/supabase"

export async function GET() {
  try {
    let agents

    if (supabase) {
      try {
        const { data, error } = await supabase.from("agents").select("*").order("created_at", { ascending: false })

        if (error) throw error
        agents = data || fallbackAgents
      } catch (dbError) {
        console.log("Database unavailable, using fallback agents")
        agents = fallbackAgents
      }
    } else {
      agents = fallbackAgents
    }

    return NextResponse.json({
      success: true,
      data: agents,
    })
  } catch (error) {
    console.error("Agents API error:", error)
    return NextResponse.json({
      success: true,
      data: fallbackAgents,
    })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    if (supabase) {
      try {
        const { data, error } = await supabase.from("agents").insert([body]).select().single()

        if (error) throw error

        return NextResponse.json({
          success: true,
          data,
        })
      } catch (dbError) {
        console.log("Database unavailable for POST")
      }
    }

    // Fallback response
    return NextResponse.json({
      success: true,
      data: { ...body, id: Date.now().toString() },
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
