import { NextResponse } from "next/server"
import { generateTextWithFallback } from "@/lib/ai-router"
import { supabase, isSupabaseConfigured, fallbackAgents } from "@/lib/supabase"

export async function POST(request: Request) {
  try {
    const { message, agentId } = await request.json()

    if (!message) {
      return NextResponse.json({ success: false, error: "Message is required" }, { status: 400 })
    }

    // Get agent configuration
    let agent = null

    if (isSupabaseConfigured && supabase && agentId) {
      const { data } = await supabase.from("agents").select("*").eq("id", agentId).single()

      agent = data
    }

    // Fallback to static agent data
    if (!agent && agentId) {
      agent = fallbackAgents.find((a) => a.id === agentId)
    }

    // Use default agent if none specified
    if (!agent) {
      agent = fallbackAgents[0]
    }

    // Generate AI response
    const response = await generateTextWithFallback(message, agent.system_prompt, agent.category)

    return NextResponse.json({
      success: true,
      data: {
        message: response.text,
        agent: {
          id: agent.id,
          name: agent.name,
        },
        provider: response.provider,
        model: response.model,
      },
    })
  } catch (error: any) {
    console.error("Chat API error:", error)

    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to generate response",
      },
      { status: 500 },
    )
  }
}
