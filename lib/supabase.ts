import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

// Client for browser usage
export const supabase = supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null

// Admin client for server-side operations
export const supabaseAdmin = supabaseUrl && supabaseServiceKey ? createClient(supabaseUrl, supabaseServiceKey) : null

// Check if Supabase is properly configured
export const isSupabaseConfigured = () => {
  return !!(
    supabaseUrl &&
    supabaseUrl !== "https://placeholder.supabase.co" &&
    supabaseAnonKey &&
    supabaseAnonKey !== "placeholder-key"
  )
}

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
    active: true,
    model: "gpt-4o",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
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
    active: true,
    model: "gpt-4o",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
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
    active: true,
    model: "gpt-4o",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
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
    active: true,
    model: "gpt-4o",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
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
    active: true,
    model: "gpt-4o",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
]

export const fallbackTasks = [
  {
    id: "1",
    agent_id: "1",
    user_id: "admin",
    title: "Research surplus funds for Johnson property",
    description: "Investigate tax sale surplus for 123 Main St",
    status: "in_progress",
    priority: "high",
    input_data: { property: "123 Main St" },
    output_data: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    completed_at: null,
  },
  {
    id: "2",
    agent_id: "2",
    user_id: "admin",
    title: "Credit report analysis for client",
    description: "Analyze credit report and identify dispute items",
    status: "completed",
    priority: "medium",
    input_data: { client: "John Doe" },
    output_data: { disputes: 3, score_improvement: 45 },
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    completed_at: new Date().toISOString(),
  },
]

export const fallbackActivityLogs = [
  {
    id: "1",
    user_id: "admin",
    agent_id: "1",
    task_id: "1",
    action: "task_created",
    details: { task_title: "Research surplus funds for Johnson property" },
    created_at: new Date().toISOString(),
  },
  {
    id: "2",
    user_id: "admin",
    agent_id: "2",
    task_id: "2",
    action: "task_completed",
    details: { task_title: "Credit report analysis for client" },
    created_at: new Date().toISOString(),
  },
]

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          name: string | null
          role: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          email: string
          name?: string | null
          role?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          name?: string | null
          role?: string
          created_at?: string
          updated_at?: string
        }
      }
      agents: {
        Row: {
          id: string
          name: string
          description: string | null
          system_prompt: string
          category: string
          model: string
          functions: any
          examples: any
          version: string
          active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          system_prompt: string
          category: string
          model?: string
          functions?: any
          examples?: any
          version?: string
          active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          system_prompt?: string
          category?: string
          model?: string
          functions?: any
          examples?: any
          version?: string
          active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      tasks: {
        Row: {
          id: string
          title: string
          description: string | null
          agent_id: string | null
          user_id: string | null
          status: string
          priority: string
          input_data: any
          output_data: any
          created_at: string
          updated_at: string
          completed_at: string | null
        }
        Insert: {
          id?: string
          title: string
          description?: string | null
          agent_id?: string | null
          user_id?: string | null
          status?: string
          priority?: string
          input_data?: any
          output_data?: any
          created_at?: string
          updated_at?: string
          completed_at?: string | null
        }
        Update: {
          id?: string
          title?: string
          description?: string | null
          agent_id?: string | null
          user_id?: string | null
          status?: string
          priority?: string
          input_data?: any
          output_data?: any
          created_at?: string
          updated_at?: string
          completed_at?: string | null
        }
      }
      activity_logs: {
        Row: {
          id: string
          user_id: string | null
          agent_id: string | null
          task_id: string | null
          action: string
          details: any
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          agent_id?: string | null
          task_id?: string | null
          action: string
          details?: any
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          agent_id?: string | null
          task_id?: string | null
          action?: string
          details?: any
          created_at?: string
        }
      }
    }
  }
}
