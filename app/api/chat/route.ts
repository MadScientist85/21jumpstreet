import { NextResponse } from "next/server"
import { aiRouter } from "@/lib/ai-router"
import { supabase, fallbackAgents } from "@/lib/supabase"

export async function POST(request: Request) {
  try {
    const { message, agentId, conversationHistory = [] } = await request.json()

    if (!message) {
      return NextResponse.json(
        {
          success: false,
          error: "Message is required",
        },
        { status: 400 },
      )
    }

    // Get agent details
    let agent
    if (supabase && agentId) {
      try {
        const { data } = await supabase.from("agents").select("*").eq("id", agentId).single()
        agent = data
      } catch (dbError) {
        console.log("Database unavailable, using fallback agent")
      }
    }

    // Fallback to first agent if not found
    if (!agent) {
      agent = fallbackAgents.find((a) => a.id === agentId) || fallbackAgents[0]
    }

    // Build conversation context
    let conversationContext = ""
    if (conversationHistory.length > 0) {
      conversationContext = conversationHistory
        .slice(-5) // Last 5 messages for context
        .map((msg: any) => `${msg.role}: ${msg.content}`)
        .join("\n")
    }

    const fullPrompt = conversationContext
      ? `Previous conversation:\n${conversationContext}\n\nUser: ${message}`
      : message

    // Generate AI response
    const response = await aiRouter.generateResponse(fullPrompt, agent.system_prompt, agent.category)

    return NextResponse.json({
      success: true,
      data: {
        message: response.text,
        agent: {
          id: agent.id,
          name: agent.name,
          category: agent.category,
        },
        provider: response.provider,
        usage: response.usage,
      },
    })
  } catch (error) {
    console.error("Chat API error:", error)

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to generate response",
        fallback: {
          message:
            "I'm currently experiencing technical difficulties. Please try again in a moment. In the meantime, I'm here to help with legal and financial services including surplus funds recovery, credit repair, debt collection, government contracts, and trust management.",
          agent: { id: "1", name: "LEGACORE Assistant", category: "general" },
        },
      },
      { status: 500 },
    )
  }
}
