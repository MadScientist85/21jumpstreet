import { createClient } from "@supabase/supabase-js"
import { defaultAgents, type AgentConfig } from "./agents.config"

// Environment validation
export const isSupabaseConfigured = (): boolean => {
  return !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
}

// Initialize Supabase client with fallback
export const supabase = isSupabaseConfigured()
  ? createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)
  : null

// Fallback data when Supabase is not available
export const fallbackAgents: AgentConfig[] = defaultAgents

export const fallbackTasks = [
  {
    id: "1",
    title: "Credit Report Analysis",
    description: "Analyze credit report for improvement opportunities",
    status: "completed",
    priority: "high",
    agent_id: "credit-repair-expert",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "2",
    title: "Surplus Funds Research",
    description: "Research potential surplus funds in target counties",
    status: "pending",
    priority: "medium",
    agent_id: "surplus-funds-specialist",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "3",
    title: "Government Contract Proposal",
    description: "Draft proposal for federal IT services contract",
    status: "in_progress",
    priority: "high",
    agent_id: "government-contracts-specialist",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
]

// Database operations with fallbacks
export const dbOperations = {
  async getAgents() {
    if (!supabase) {
      return { data: fallbackAgents, error: null }
    }

    try {
      const { data, error } = await supabase.from("agents").select("*").order("created_at", { ascending: false })

      return { data: data || fallbackAgents, error }
    } catch (error) {
      console.error("Supabase agents query error:", error)
      return { data: fallbackAgents, error }
    }
  },

  async getAgentById(id: string) {
    if (!supabase) {
      return { data: fallbackAgents.find((a) => a.id === id) || null, error: null }
    }

    try {
      const { data, error } = await supabase.from("agents").select("*").eq("id", id).single()

      return {
        data: data || fallbackAgents.find((a) => a.id === id) || null,
        error,
      }
    } catch (error) {
      console.error("Supabase agent query error:", error)
      return { data: fallbackAgents.find((a) => a.id === id) || null, error }
    }
  },

  async getTasks() {
    if (!supabase) {
      return { data: fallbackTasks, error: null }
    }

    try {
      const { data, error } = await supabase.from("tasks").select("*").order("created_at", { ascending: false })

      return { data: data || fallbackTasks, error }
    } catch (error) {
      console.error("Supabase tasks query error:", error)
      return { data: fallbackTasks, error }
    }
  },

  async createTask(task: any) {
    if (!supabase) {
      return { data: null, error: new Error("Database not configured") }
    }

    try {
      const { data, error } = await supabase.from("tasks").insert(task).select().single()

      return { data, error }
    } catch (error) {
      console.error("Supabase create task error:", error)
      return { data: null, error }
    }
  },

  async updateTask(id: string, updates: any) {
    if (!supabase) {
      return { data: null, error: new Error("Database not configured") }
    }

    try {
      const { data, error } = await supabase.from("tasks").update(updates).eq("id", id).select().single()

      return { data, error }
    } catch (error) {
      console.error("Supabase update task error:", error)
      return { data: null, error }
    }
  },

  async getAnalytics() {
    // Return mock analytics data since we don't have a real analytics table yet
    return {
      data: {
        totalChats: 45,
        successRate: 95.5,
        avgResponseTime: 1.2,
        topAgents: [
          { id: "credit-repair-expert", name: "Credit Repair Expert", usage: 25 },
          { id: "surplus-funds-specialist", name: "Surplus Funds Specialist", usage: 18 },
          { id: "manifesting-specialist", name: "Manifesting Specialist", usage: 15 },
        ],
      },
      error: null,
    }
  },
}

// Connection test
export async function testSupabaseConnection(): Promise<{ success: boolean; error?: string }> {
  if (!supabase) {
    return { success: false, error: "Supabase not configured" }
  }

  try {
    const { error } = await supabase.from("agents").select("count", { count: "exact", head: true })

    if (error) {
      return { success: false, error: error.message }
    }

    return { success: true }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Connection test failed",
    }
  }
}

export default supabase
