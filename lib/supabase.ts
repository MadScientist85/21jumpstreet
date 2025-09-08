import { createClient } from "@supabase/supabase-js"

// Database types
export interface Database {
  public: {
    Tables: {
      agents: {
        Row: {
          id: string
          name: string
          description: string
          system_prompt: string
          category: string
          model: string
          functions: any[]
          examples: string[]
          version: string
          active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description: string
          system_prompt: string
          category: string
          model?: string
          functions?: any[]
          examples?: string[]
          version?: string
          active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string
          system_prompt?: string
          category?: string
          model?: string
          functions?: any[]
          examples?: string[]
          version?: string
          active?: boolean
          updated_at?: string
        }
      }
      tasks: {
        Row: {
          id: string
          title: string
          description: string
          status: string
          priority: string
          agent_id: string | null
          created_at: string
          updated_at: string
          completed_at: string | null
        }
        Insert: {
          id?: string
          title: string
          description: string
          status?: string
          priority?: string
          agent_id?: string | null
          created_at?: string
          updated_at?: string
          completed_at?: string | null
        }
        Update: {
          id?: string
          title?: string
          description?: string
          status?: string
          priority?: string
          agent_id?: string | null
          updated_at?: string
          completed_at?: string | null
        }
      }
      activity_logs: {
        Row: {
          id: string
          action: string
          details: any
          created_at: string
        }
        Insert: {
          id?: string
          action: string
          details?: any
          created_at?: string
        }
        Update: {
          id?: string
          action?: string
          details?: any
        }
      }
    }
  }
}

// Environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

// Check if Supabase is configured
export const isSupabaseConfigured = () => {
  return !!(supabaseUrl && supabaseAnonKey && supabaseUrl !== "https://placeholder.supabase.co")
}

// Create Supabase clients
export const supabase = supabaseUrl && supabaseAnonKey ? createClient<Database>(supabaseUrl, supabaseAnonKey) : null

export const supabaseAdmin =
  supabaseUrl && supabaseServiceKey
    ? createClient<Database>(supabaseUrl, supabaseServiceKey, {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      })
    : null

// Test database connection
export async function testDatabaseConnection(): Promise<boolean> {
  if (!supabase) return false

  try {
    const { error } = await supabase.from("agents").select("count").limit(1)
    return !error
  } catch {
    return false
  }
}

// Fallback data for when Supabase is not configured
export const fallbackAgents = [
  {
    id: "surplus-funds-specialist",
    name: "Surplus Funds Specialist",
    description:
      "Expert in surplus funds recovery, property research, and legal compliance for unclaimed property cases.",
    system_prompt:
      "You are a specialized AI assistant for surplus funds recovery. You help with property research, legal document preparation, compliance requirements, and case management for surplus funds claims.",
    category: "surplus-funds",
    model: "gpt-4o",
    functions: [],
    examples: ["How do I research surplus funds?", "What documents are needed for a claim?"],
    version: "1.0",
    active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "credit-repair-advisor",
    name: "Credit Repair Advisor",
    description: "Specialized in credit analysis, dispute strategies, and financial rehabilitation planning.",
    system_prompt:
      "You are an expert credit repair advisor. You help analyze credit reports, develop dispute strategies, create payment plans, and guide clients through credit rehabilitation processes.",
    category: "credit-repair",
    model: "gpt-4o",
    functions: [],
    examples: ["How can I dispute this item?", "What's the best strategy for my credit score?"],
    version: "1.0",
    active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "debt-collection-expert",
    name: "Debt Collection Expert",
    description: "Quorentis debt buyer specialist for portfolio analysis, compliance, and collection strategies.",
    system_prompt:
      "You are a debt collection and portfolio management expert. You help with debt validation, compliance with FDCPA regulations, collection strategies, and portfolio analysis.",
    category: "debt-collection",
    model: "gpt-4o",
    functions: [],
    examples: ["How do I validate this debt?", "What are the compliance requirements?"],
    version: "1.0",
    active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "government-contracts-specialist",
    name: "Government Contracts Specialist",
    description: "Expert in federal contracting, GSA schedules, and government procurement processes.",
    system_prompt:
      "You are a government contracting specialist. You help with bid preparation, GSA schedule applications, compliance requirements, and federal procurement processes.",
    category: "government-contracts",
    model: "gpt-4o",
    functions: [],
    examples: ["How do I get on GSA schedule?", "What are the bidding requirements?"],
    version: "1.0",
    active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "trust-management-advisor",
    name: "Trust Management Advisor",
    description: "Specialized in trust preparation, estate planning, and fiduciary responsibilities.",
    system_prompt:
      "You are a trust and estate planning expert. You help with trust document preparation, beneficiary management, tax implications, and fiduciary compliance.",
    category: "trust-management",
    model: "gpt-4o",
    functions: [],
    examples: ["How do I set up a trust?", "What are my fiduciary duties?"],
    version: "1.0",
    active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
]

export const fallbackTasks = [
  {
    id: "task-1",
    title: "Research Property Records",
    description: "Research surplus funds for 123 Main St property",
    status: "in-progress",
    priority: "high",
    agent_id: "surplus-funds-specialist",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    completed_at: null,
  },
  {
    id: "task-2",
    title: "Credit Report Analysis",
    description: "Analyze credit report for dispute opportunities",
    status: "pending",
    priority: "medium",
    agent_id: "credit-repair-advisor",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    completed_at: null,
  },
  {
    id: "task-3",
    title: "GSA Schedule Application",
    description: "Prepare GSA schedule application documents",
    status: "completed",
    priority: "high",
    agent_id: "government-contracts-specialist",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    completed_at: new Date().toISOString(),
  },
]

export const fallbackAnalytics = {
  totalAgents: 5,
  activeAgents: 5,
  totalTasks: 15,
  completedTasks: 8,
  pendingTasks: 4,
  inProgressTasks: 3,
  successRate: 87.5,
  recentActivity: [
    {
      id: "1",
      action: "Task Completed",
      details: { task: "GSA Schedule Application" },
      timestamp: new Date().toISOString(),
    },
    {
      id: "2",
      action: "Agent Created",
      details: { agent: "Trust Management Advisor" },
      timestamp: new Date(Date.now() - 3600000).toISOString(),
    },
  ],
}
