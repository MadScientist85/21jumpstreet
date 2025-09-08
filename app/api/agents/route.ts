import { type NextRequest, NextResponse } from "next/server"
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase"

// Fallback agents data
const fallbackAgents = [
  {
    id: "agent-1",
    name: "Surplus Funds Specialist",
    description:
      "Expert in surplus funds recovery, property research, and legal documentation for unclaimed property cases.",
    system_prompt:
      "You are a specialized AI assistant for surplus funds recovery. Help users identify opportunities, research properties, and navigate the legal process of claiming surplus funds from tax sales and foreclosures.",
    category: "surplus-funds",
    model: "auto",
    functions: [],
    examples: ["How do I find surplus funds opportunities?", "What documents do I need for a surplus funds claim?"],
    version: "1.0",
    active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "agent-2",
    name: "Credit Repair Expert",
    description:
      "Specialized in credit analysis, dispute strategies, and credit optimization techniques for individuals and businesses.",
    system_prompt:
      "You are a credit repair specialist AI. Provide expert guidance on credit analysis, dispute letters, credit optimization strategies, and compliance with credit repair regulations.",
    category: "credit-repair",
    model: "auto",
    functions: [],
    examples: [
      "How do I dispute incorrect items on my credit report?",
      "What's the best strategy for improving my credit score?",
    ],
    version: "1.0",
    active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "agent-3",
    name: "Trust Management AI",
    description: "Expert in trust creation, management, and administration for asset protection and estate planning.",
    system_prompt:
      "You are a trust management specialist. Help users understand trust structures, asset protection strategies, and trust administration best practices while ensuring compliance with relevant laws.",
    category: "trust-management",
    model: "auto",
    functions: [],
    examples: ["What type of trust should I create for asset protection?", "How do I manage a family trust?"],
    version: "1.0",
    active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "agent-4",
    name: "Government Contracts Advisor",
    description: "Specialized in government contracting, GSA schedules, and federal procurement processes.",
    system_prompt:
      "You are a government contracting expert. Assist users with understanding federal procurement processes, GSA schedules, proposal writing, and compliance requirements for government contracts.",
    category: "government-contracts",
    model: "auto",
    functions: [],
    examples: [
      "How do I get started with government contracting?",
      "What are the requirements for GSA schedule registration?",
    ],
    version: "1.0",
    active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "agent-5",
    name: "Debt Collection Strategist",
    description:
      "Expert in debt collection strategies, compliance, and negotiation techniques for businesses and individuals.",
    system_prompt:
      "You are a debt collection specialist. Provide guidance on ethical debt collection practices, compliance with FDCPA regulations, negotiation strategies, and debt recovery techniques.",
    category: "debt-collection",
    model: "auto",
    functions: [],
    examples: [
      "What are the legal requirements for debt collection?",
      "How do I negotiate a payment plan with debtors?",
    ],
    version: "1.0",
    active: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
]

export async function GET(request: NextRequest) {
  try {
    // If Supabase is not configured, return fallback data
    if (!isSupabaseConfigured()) {
      console.log("🤖 Agents API: Using fallback data (Supabase not configured)")
      return NextResponse.json(fallbackAgents)
    }

    // Fetch real data from Supabase
    const { data: agents, error } = await supabaseAdmin
      .from("agents")
      .select("*")
      .order("created_at", { ascending: false })

    if (error) {
      console.error("❌ Supabase error:", error)
      return NextResponse.json(fallbackAgents)
    }

    return NextResponse.json(agents || fallbackAgents)
  } catch (error) {
    console.error("❌ Agents API Error:", error)
    return NextResponse.json(fallbackAgents)
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    if (!isSupabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured. Agent creation not available." }, { status: 503 })
    }

    const { data: agent, error } = await supabaseAdmin
      .from("agents")
      .insert([
        {
          name: body.name,
          description: body.description,
          system_prompt: body.system_prompt,
          category: body.category,
          model: body.model || "auto",
          functions: body.functions || [],
          examples: body.examples || [],
          version: body.version || "1.0",
          active: body.active !== undefined ? body.active : true,
        },
      ])
      .select()
      .single()

    if (error) {
      console.error("❌ Agent creation error:", error)
      return NextResponse.json({ error: "Failed to create agent" }, { status: 500 })
    }

    return NextResponse.json(agent, { status: 201 })
  } catch (error) {
    console.error("❌ Agent creation error:", error)
    return NextResponse.json({ error: "Failed to create agent" }, { status: 500 })
  }
}
