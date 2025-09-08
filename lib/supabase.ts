import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

// Client for browser usage
export const supabase = supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null

// Admin client for server-side operations
export const supabaseAdmin = supabaseUrl && supabaseServiceKey ? createClient(supabaseUrl, supabaseServiceKey) : null

// Test database connection
export async function testDatabaseConnection() {
  if (!supabase) {
    return { connected: false, error: "Supabase not configured" }
  }

  try {
    const { data, error } = await supabase.from("agents").select("count").limit(1)
    return { connected: !error, error: error?.message }
  } catch (err) {
    return { connected: false, error: "Connection failed" }
  }
}

// Fallback data for when database is not available
export const fallbackAgents = [
  {
    id: "1",
    name: "Surplus Funds Recovery Agent",
    description: "Specialized in identifying and recovering surplus funds from tax sales and foreclosures",
    category: "surplus-funds",
    system_prompt: "You are an expert in surplus funds recovery, tax sales, and foreclosure processes.",
    functions: ["research", "documentation", "filing"],
    examples: ["Find surplus funds for property owners", "Generate recovery documentation"],
    version: "1.0",
    created_at: new Date().toISOString(),
  },
  {
    id: "2",
    name: "Credit Repair Specialist",
    description: "Expert in credit analysis, dispute letters, and credit improvement strategies",
    category: "credit-repair",
    system_prompt: "You are a certified credit repair specialist with expertise in FCRA, FDCPA, and credit laws.",
    functions: ["analysis", "disputes", "strategy"],
    examples: ["Analyze credit reports", "Generate dispute letters"],
    version: "1.0",
    created_at: new Date().toISOString(),
  },
  {
    id: "3",
    name: "Debt Collection Agent",
    description: "Specialized in debt collection strategies, skip tracing, and asset recovery",
    category: "debt-collection",
    system_prompt: "You are an expert debt collector with knowledge of FDCPA compliance and collection strategies.",
    functions: ["skip-trace", "collection", "negotiation"],
    examples: ["Locate debtors", "Draft collection letters"],
    version: "1.0",
    created_at: new Date().toISOString(),
  },
  {
    id: "4",
    name: "Government Contracts Specialist",
    description: "Expert in government contracting, GSA schedules, and federal procurement",
    category: "government-contracts",
    system_prompt: "You are a government contracting expert with knowledge of FAR, GSA, and federal procurement.",
    functions: ["research", "proposals", "compliance"],
    examples: ["Find contract opportunities", "Draft proposals"],
    version: "1.0",
    created_at: new Date().toISOString(),
  },
  {
    id: "5",
    name: "Trust Management Agent",
    description: "Specialized in trust preparation, estate planning, and asset protection",
    category: "trust-management",
    system_prompt: "You are a trust and estate planning expert with knowledge of fiduciary law and asset protection.",
    functions: ["planning", "documentation", "compliance"],
    examples: ["Draft trust documents", "Asset protection strategies"],
    version: "1.0",
    created_at: new Date().toISOString(),
  },
]

export const fallbackTasks = [
  {
    id: "1",
    agent_id: "1",
    title: "Research surplus funds for Johnson property",
    description: "Investigate tax sale surplus for 123 Main St",
    status: "in_progress",
    priority: "high",
    created_at: new Date().toISOString(),
  },
  {
    id: "2",
    agent_id: "2",
    title: "Credit report analysis for client",
    description: "Analyze credit report and identify dispute items",
    status: "completed",
    priority: "medium",
    created_at: new Date().toISOString(),
  },
]
