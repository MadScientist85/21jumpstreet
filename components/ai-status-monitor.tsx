"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { RefreshCw, CheckCircle, XCircle, AlertCircle } from "lucide-react"

interface ProviderStatus {
  name: string
  available: boolean
  requestCount: number
  maxRequests: number
  utilizationRate: number
  lastError?: string
  models: string[]
}

interface AIStatus {
  providers: Record<string, ProviderStatus>
  timestamp: string
  healthy: boolean
}

export function AIStatusMonitor() {
  const [status, setStatus] = useState<AIStatus | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const fetchStatus = async () => {
    try {
      const response = await fetch("/api/ai-status")
      if (response.ok) {
        const data = await response.json()
        setStatus(data)
      }
    } catch (error) {
      console.error("Error fetching AI status:", error)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const resetProviders = async () => {
    try {
      setRefreshing(true)
      const response = await fetch("/api/ai-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset" }),
      })
      if (response.ok) {
        await fetchStatus()
      }
    } catch (error) {
      console.error("Error resetting providers:", error)
    } finally {
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchStatus()
    const interval = setInterval(fetchStatus, 30000) // Refresh every 30 seconds
    return () => clearInterval(interval)
  }, [])

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>AI Provider Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-20 bg-muted animate-pulse rounded" />
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!status) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>AI Provider Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <AlertCircle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">Unable to load AI provider status</p>
            <Button onClick={fetchStatus} className="mt-4">
              <RefreshCw className="w-4 h-4 mr-2" />
              Retry
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  const providers = Object.entries(status.providers)

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle>AI Provider Status</CardTitle>
        <div className="flex items-center gap-2">
          <Badge variant={status.healthy ? "default" : "destructive"}>{status.healthy ? "Healthy" : "Degraded"}</Badge>
          <Button variant="outline" size="sm" onClick={fetchStatus} disabled={refreshing}>
            <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button variant="outline" size="sm" onClick={resetProviders} disabled={refreshing}>
            Reset Limits
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {providers.length === 0 ? (
          <div className="text-center py-8">
            <AlertCircle className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">No AI providers configured</p>
          </div>
        ) : (
          providers.map(([key, provider]) => (
            <div key={key} className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold">{provider.name}</h3>
                  {provider.available ? (
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-500" />
                  )}
                </div>
                <Badge variant={provider.available ? "default" : "secondary"}>
                  {provider.available ? "Available" : "Unavailable"}
                </Badge>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Usage</span>
                  <span>
                    {provider.requestCount} / {provider.maxRequests} ({provider.utilizationRate}%)
                  </span>
                </div>
                <Progress value={provider.utilizationRate} className="h-2" />

                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Models</span>
                  <span>{provider.models.length} available</span>
                </div>

                {provider.lastError && (
                  <div className="text-xs text-red-500 bg-red-50 p-2 rounded">Last Error: {provider.lastError}</div>
                )}
              </div>
            </div>
          ))
        )}

        <div className="text-xs text-muted-foreground text-center">
          Last updated: {new Date(status.timestamp).toLocaleTimeString()}
        </div>
      </CardContent>
    </Card>
  )
}
