"use client"

import { useState, useEffect } from "react"
import type { AgentConfig } from "@/lib/agents.config"

export function useAgents() {
  const [agents, setAgents] = useState<AgentConfig[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchAgents = async () => {
      try {
        setIsLoading(true)
        setError(null)

        const response = await fetch("/api/agents")
        const data = await response.json()

        if (data.success) {
          setAgents(Array.isArray(data.data) ? data.data : [])
        } else {
          throw new Error(data.error || "Failed to fetch agents")
        }
      } catch (err) {
        console.error("Agents fetch error:", err)
        setError(err instanceof Error ? err.message : "Failed to load agents")
        setAgents([]) // Set empty array as fallback
      } finally {
        setIsLoading(false)
      }
    }

    fetchAgents()
  }, [])

  const refreshAgents = () => {
    setIsLoading(true)
    setError(null)
    // Re-trigger the useEffect
    const fetchAgents = async () => {
      try {
        const response = await fetch("/api/agents")
        const data = await response.json()

        if (data.success) {
          setAgents(Array.isArray(data.data) ? data.data : [])
        } else {
          throw new Error(data.error || "Failed to fetch agents")
        }
      } catch (err) {
        console.error("Agents refresh error:", err)
        setError(err instanceof Error ? err.message : "Failed to refresh agents")
      } finally {
        setIsLoading(false)
      }
    }

    fetchAgents()
  }

  const getAgentById = (id: string): AgentConfig | undefined => {
    return agents.find((agent) => agent.id === id)
  }

  const getAgentsByCategory = (category: string): AgentConfig[] => {
    return agents.filter((agent) => agent.category === category && agent.active)
  }

  const getActiveAgents = (): AgentConfig[] => {
    return agents.filter((agent) => agent.active)
  }

  return {
    agents,
    isLoading,
    error,
    refreshAgents,
    getAgentById,
    getAgentsByCategory,
    getActiveAgents,
  }
}
