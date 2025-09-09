"use client"

import { useState, useEffect } from "react"
import { toast } from "sonner"
import type { AgentConfig } from "@/lib/agents.config"

export interface AgentWithStats extends AgentConfig {
  usage: number
  successRate: number
  lastUsed?: string
  status: "online" | "offline" | "busy"
}

export function useAgents() {
  const [agents, setAgents] = useState<AgentWithStats[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchAgents = async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch("/api/agents")
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch agents")
      }

      // Transform agents data to include stats
      const agentsWithStats: AgentWithStats[] = data.data.map((agent: AgentConfig) => ({
        ...agent,
        usage: Math.floor(Math.random() * 50) + 10, // Mock usage data
        successRate: Math.floor(Math.random() * 10) + 90, // Mock success rate
        lastUsed: new Date(Date.now() - Math.random() * 86400000).toISOString(),
        status: agent.active ? ("online" as const) : ("offline" as const),
      }))

      setAgents(agentsWithStats)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to fetch agents"
      setError(errorMessage)
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const getAgentById = (id: string): AgentWithStats | undefined => {
    return agents.find((agent) => agent.id === id)
  }

  const getAgentsByCategory = (category: string): AgentWithStats[] => {
    return agents.filter((agent) => agent.category === category && agent.active)
  }

  const toggleAgentStatus = async (agentId: string) => {
    try {
      const agent = agents.find((a) => a.id === agentId)
      if (!agent) return

      const newStatus = !agent.active

      const response = await fetch(`/api/agents/${agentId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ active: newStatus }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || "Failed to update agent")
      }

      setAgents((prev) =>
        prev.map((a) =>
          a.id === agentId
            ? {
                ...a,
                active: newStatus,
                status: newStatus ? ("online" as const) : ("offline" as const),
              }
            : a,
        ),
      )

      toast.success(`Agent ${agent.name} ${newStatus ? "activated" : "deactivated"}`)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to update agent"
      toast.error(errorMessage)
    }
  }

  const refreshAgents = () => {
    fetchAgents()
  }

  useEffect(() => {
    fetchAgents()
  }, [])

  return {
    agents,
    loading,
    error,
    getAgentById,
    getAgentsByCategory,
    toggleAgentStatus,
    refreshAgents,
  }
}

export default useAgents
