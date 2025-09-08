import { NextResponse } from "next/server"
import { aiRouter } from "@/lib/ai-router"
import { fallbackAgents } from "@/lib/supabase"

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

    // Find the agent
    const agent = fallbackAgents.find((a) => a.id === agentId) || fallbackAgents[0]

    // Prepare messages for AI
    const messages = [
      {
        role: "system",
        content: agent.system_prompt,
      },
      ...conversationHistory.map((msg: any) => ({
        role: msg.role,
        content: msg.content,
      })),
      {
        role: "user",
        content: message,
      },
    ]

    // Generate response using AI router
    const response = await aiRouter.generateResponse(messages, {
      category: agent.category,
      maxTokens: 1000,
      temperature: 0.7,
    })

    return NextResponse.json({
      success: true,
      response: response.content,
      agent: {
        id: agent.id,
        name: agent.name,
        category: agent.category,
      },
      provider: response.provider,
      model: response.model,
    })
  } catch (error) {
    console.error("Chat API error:", error)

    // Fallback response
    return NextResponse.json({
      success: true,
      response:
        "I apologize, but I'm currently experiencing technical difficulties. Please try again in a moment. In the meantime, I'm here to help with any questions about legal services, financial planning, or business operations.",
      agent: {
        id: "fallback",
        name: "LEGACORE Assistant",
        category: "general",
      },
      provider: "fallback",
      model: "fallback",
    })
  }
}
