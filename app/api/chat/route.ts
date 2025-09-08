import { NextResponse } from "next/server"
import { generateTextWithFallback } from "@/lib/ai-router"
import { supabaseAdmin, fallbackAgents, isSupabaseConfigured } from "@/lib/supabase"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { message, agentId, conversationHistory = [] } = body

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
    if (isSupabaseConfigured() && supabaseAdmin) {
      const { data } = await supabaseAdmin.from("agents").select("*").eq("id", agentId).single()

      agent = data || fallbackAgents.find((a) => a.id === agentId)
    } else {
      agent = fallbackAgents.find((a) => a.id === agentId)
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

    // Build conversation context
    let conversationContext = ""
    if (conversationHistory.length > 0) {
      conversationContext = conversationHistory
        .slice(-5) // Last 5 messages for context
        .map((msg: any) => `${msg.role}: ${msg.content}`)
        .join("\n")
    }

    // Create full prompt
    const fullPrompt = conversationContext
      ? `Previous conversation:\n${conversationContext}\n\nUser: ${message}`
      : `User: ${message}`

    // Generate response using AI router
    const result = await generateTextWithFallback(fullPrompt, agent.system_prompt, agent.category)

    // Log the interaction
    if (isSupabaseConfigured() && supabaseAdmin) {
      try {
        await supabaseAdmin.from("activity_logs").insert([
          {
            agent_id: agentId,
            action: "chat_interaction",
            details: {
              user_message: message,
              ai_response: result.text.substring(0, 200),
              provider: result.provider,
              model: result.model,
            },
          },
        ])
      } catch (logError) {
        console.error("Failed to log interaction:", logError)
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        message: result.text,
        agent: {
          id: agent.id,
          name: agent.name,
          category: agent.category,
        },
        metadata: {
          provider: result.provider,
          model: result.model,
          timestamp: new Date().toISOString(),
        },
      },
    })
  } catch (error) {
    console.error("Chat API error:", error)

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to process chat message",
      },
      { status: 500 },
    )
  }
}
