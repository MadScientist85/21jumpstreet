import { NextResponse } from "next/server"
import { supabaseAdmin, fallbackAgents, isSupabaseConfigured } from "@/lib/supabase"

export async function GET() {
  try {
    let agents

    if (isSupabaseConfigured() && supabaseAdmin) {
      const { data, error } = await supabaseAdmin
        .from("agents")
        .select("*")
        .eq("active", true)
        .order("created_at", { ascending: false })

      if (error) {
        console.error("Database error:", error)
        agents = fallbackAgents
      } else {
        agents = data || fallbackAgents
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

    const newAgent = {
      id: Date.now().toString(),
      name: body.name,
      description: body.description,
      system_prompt: body.system_prompt,
      category: body.category,
      model: body.model || "gpt-4o",
      functions: body.functions || [],
      examples: body.examples || [],
      version: "1.0",
      active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    if (isSupabaseConfigured() && supabaseAdmin) {
      const { data, error } = await supabaseAdmin.from("agents").insert([newAgent]).select().single()

      if (error) {
        console.error("Database insert error:", error)
        return NextResponse.json({
          success: true,
          data: newAgent,
          message: "Agent created (fallback mode)",
        })
      }

      return NextResponse.json({
        success: true,
        data: data,
        message: "Agent created successfully",
      })
    } else {
      return NextResponse.json({
        success: true,
        data: newAgent,
        message: "Agent created (fallback mode)",
      })
    }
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
