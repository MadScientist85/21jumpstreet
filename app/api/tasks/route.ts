import { type NextRequest, NextResponse } from "next/server"
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase"

// Fallback tasks data
const fallbackTasks = [
  {
    id: "task-1",
    title: "Research Surplus Funds Opportunity",
    description: "Investigate potential surplus funds from recent tax sale in Miami-Dade County",
    status: "completed",
    priority: "high",
    agent_id: "agent-1",
    created_at: new Date(Date.now() - 86400000).toISOString(),
    updated_at: new Date(Date.now() - 3600000).toISOString(),
    completed_at: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: "task-2",
    title: "Credit Report Analysis",
    description: "Analyze credit report for potential dispute items and optimization strategies",
    status: "in_progress",
    priority: "medium",
    agent_id: "agent-2",
    created_at: new Date(Date.now() - 43200000).toISOString(),
    updated_at: new Date(Date.now() - 1800000).toISOString(),
    completed_at: null,
  },
  {
    id: "task-3",
    title: "Trust Document Review",
    description: "Review and analyze existing trust documents for compliance and optimization",
    status: "pending",
    priority: "low",
    agent_id: "agent-3",
    created_at: new Date(Date.now() - 21600000).toISOString(),
    updated_at: new Date(Date.now() - 21600000).toISOString(),
    completed_at: null,
  },
]

export async function GET(request: NextRequest) {
  try {
    // If Supabase is not configured, return fallback data
    if (!isSupabaseConfigured()) {
      console.log("📋 Tasks API: Using fallback data (Supabase not configured)")
      return NextResponse.json(fallbackTasks)
    }

    // Fetch real data from Supabase
    const { data: tasks, error } = await supabaseAdmin
      .from("tasks")
      .select("*")
      .order("created_at", { ascending: false })

    if (error) {
      console.error("❌ Supabase error:", error)
      return NextResponse.json(fallbackTasks)
    }

    return NextResponse.json(tasks || fallbackTasks)
  } catch (error) {
    console.error("❌ Tasks API Error:", error)
    return NextResponse.json(fallbackTasks)
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    if (!isSupabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured. Task creation not available." }, { status: 503 })
    }

    const { data: task, error } = await supabaseAdmin
      .from("tasks")
      .insert([
        {
          title: body.title,
          description: body.description,
          status: body.status || "pending",
          priority: body.priority || "medium",
          agent_id: body.agent_id,
          input_data: body.input_data || {},
          output_data: body.output_data || {},
        },
      ])
      .select()
      .single()

    if (error) {
      console.error("❌ Task creation error:", error)
      return NextResponse.json({ error: "Failed to create task" }, { status: 500 })
    }

    return NextResponse.json(task, { status: 201 })
  } catch (error) {
    console.error("❌ Task creation error:", error)
    return NextResponse.json({ error: "Failed to create task" }, { status: 500 })
  }
}
