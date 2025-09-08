import { type NextRequest, NextResponse } from "next/server"
import { aiRouter } from "@/lib/ai-router"
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { message, agentId } = body

    if (!message || !agentId) {
      return NextResponse.json({ error: "Message and agentId are required" }, { status: 400 })
    }

    // Get agent configuration
    let agentConfig = null

    if (isSupabaseConfigured()) {
      try {
        const { data: agent, error } = await supabaseAdmin.from("agents").select("*").eq("id", agentId).single()

        if (!error && agent) {
          agentConfig = {
            id: agent.id,
            name: agent.name,
            description: agent.description,
            systemPrompt: agent.system_prompt,
            category: agent.category,
            model: agent.model,
            functions: agent.functions || [],
            examples: agent.examples || [],
            version: agent.version,
          }
        }
      } catch (error) {
        console.error("❌ Error fetching agent from database:", error)
      }
    }

    // Fallback to default agent config if not found in database
    if (!agentConfig) {
      const fallbackAgents: Record<string, any> = {
        "agent-1": {
          id: "agent-1",
          name: "Surplus Funds Specialist",
          description: "Expert in surplus funds recovery",
          systemPrompt:
            "You are a specialized AI assistant for surplus funds recovery. Help users identify opportunities, research properties, and navigate the legal process of claiming surplus funds from tax sales and foreclosures. Provide detailed, actionable advice while ensuring compliance with relevant laws.",
          category: "surplus-funds",
          model: "auto",
          functions: [],
          examples: [],
          version: "1.0",
        },
        "agent-2": {
          id: "agent-2",
          name: "Credit Repair Expert",
          description: "Specialized in credit analysis and repair",
          systemPrompt:
            "You are a credit repair specialist AI. Provide expert guidance on credit analysis, dispute strategies, credit optimization techniques, and compliance with credit repair regulations. Help users understand their credit reports and develop effective improvement strategies.",
          category: "credit-repair",
          model: "auto",
          functions: [],
          examples: [],
          version: "1.0",
        },
        "agent-3": {
          id: "agent-3",
          name: "Trust Management AI",
          description: "Expert in trust creation and management",
          systemPrompt:
            "You are a trust management specialist. Help users understand trust structures, asset protection strategies, and trust administration best practices while ensuring compliance with relevant laws. Provide guidance on trust creation, management, and optimization.",
          category: "trust-management",
          model: "auto",
          functions: [],
          examples: [],
          version: "1.0",
        },
        "agent-4": {
          id: "agent-4",
          name: "Government Contracts Advisor",
          description: "Specialized in government contracting",
          systemPrompt:
            "You are a government contracting expert. Assist users with understanding federal procurement processes, GSA schedules, proposal writing, and compliance requirements for government contracts. Provide step-by-step guidance for getting started with government contracting.",
          category: "government-contracts",
          model: "auto",
          functions: [],
          examples: [],
          version: "1.0",
        },
        "agent-5": {
          id: "agent-5",
          name: "Debt Collection Strategist",
          description: "Expert in debt collection strategies",
          systemPrompt:
            "You are a debt collection specialist. Provide guidance on ethical debt collection practices, compliance with FDCPA regulations, negotiation strategies, and debt recovery techniques. Help users understand their rights and responsibilities in debt collection.",
          category: "debt-collection",
          model: "auto",
          functions: [],
          examples: [],
          version: "1.0",
        },
      }

      agentConfig = fallbackAgents[agentId] || fallbackAgents["agent-1"]
    }

    console.log(`🤖 Chat request for agent: ${agentConfig.name}`)

    // Generate AI response
    const aiResponse = await aiRouter.generateResponse(agentConfig, message, false)

    // Log activity if database is available
    if (isSupabaseConfigured()) {
      try {
        await supabaseAdmin.from("activity_logs").insert([
          {
            agent_id: agentId,
            action: "chat_message",
            details: {
              message: message.substring(0, 100),
              response: aiResponse.text?.substring(0, 100),
              provider: aiResponse.provider,
              model: aiResponse.model,
            },
          },
        ])
      } catch (error) {
        console.error("❌ Error logging activity:", error)
      }
    }

    return NextResponse.json({
      response:
        aiResponse.text || "I apologize, but I'm having trouble generating a response right now. Please try again.",
      provider: aiResponse.provider,
      model: aiResponse.model,
      usage: aiResponse.usage,
    })
  } catch (error) {
    console.error("❌ Chat API Error:", error)
    return NextResponse.json(
      {
        response: "I apologize, but I'm experiencing technical difficulties. Please try again in a moment.",
        error: "Internal server error",
      },
      { status: 500 },
    )
  }
}
