import { type NextRequest, NextResponse } from "next/server"
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params

    if (!isSupabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 })
    }

    const { data: agent, error } = await supabaseAdmin.from("agents").select("*").eq("id", id).single()

    if (error) {
      console.error("❌ Agent fetch error:", error)
      return NextResponse.json({ error: "Agent not found" }, { status: 404 })
    }

    return NextResponse.json(agent)
  } catch (error) {
    console.error("❌ Agent fetch error:", error)
    return NextResponse.json({ error: "Failed to fetch agent" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params
    const body = await request.json()

    if (!isSupabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 })
    }

    const { data: agent, error } = await supabaseAdmin
      .from("agents")
      .update({
        name: body.name,
        description: body.description,
        system_prompt: body.system_prompt,
        category: body.category,
        model: body.model,
        functions: body.functions,
        examples: body.examples,
        version: body.version,
        active: body.active,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single()

    if (error) {
      console.error("❌ Agent update error:", error)
      return NextResponse.json({ error: "Failed to update agent" }, { status: 500 })
    }

    return NextResponse.json(agent)
  } catch (error) {
    console.error("❌ Agent update error:", error)
    return NextResponse.json({ error: "Failed to update agent" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params

    if (!isSupabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 })
    }

    const { error } = await supabaseAdmin.from("agents").delete().eq("id", id)

    if (error) {
      console.error("❌ Agent deletion error:", error)
      return NextResponse.json({ error: "Failed to delete agent" }, { status: 500 })
    }

    return NextResponse.json({ message: "Agent deleted successfully" })
  } catch (error) {
    console.error("❌ Agent deletion error:", error)
    return NextResponse.json({ error: "Failed to delete agent" }, { status: 500 })
  }
}
