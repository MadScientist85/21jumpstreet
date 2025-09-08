"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { RefreshCw, Zap, AlertCircle, CheckCircle } from "lucide-react"

interface AIProvider {
  id: string
  name: string
  available: boolean
  requestCount: number
  maxRequests: number
  lastUsed: number
  utilization: number
}

interface AIStatus {
  providers: AIProvider[]
  totalProviders: number
  availableProviders: number
  systemStatus: string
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
        if (data.success) {
          setStatus(data)
        }
      }
    } catch (error) {
      console.error("Failed to fetch AI status:", error)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const resetLimits = async () => {
    setRefreshing(true)
    try {
      const response = await fetch("/api/ai-status", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ action: "reset" }),
      })

      if (response.ok) {
        await fetchStatus()
      }
    } catch (error) {
      console.error("Failed to reset limits:", error)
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
          <CardTitle>AI System Status</CardTitle>
          <CardDescription>Loading provider information...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="h-4 w-24 bg-muted animate-pulse rounded" />
                <div className="h-4 w-16 bg-muted animate-pulse rounded" />
              </div>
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
          <CardTitle>AI System Status</CardTitle>
          <CardDescription>Unable to load status information</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={fetchStatus} variant="outline">
            <RefreshCw className="w-4 h-4 mr-2" />
            Retry
          </Button>
        </CardContent>
      </Card>
    )
  }

  const getStatusIcon = (systemStatus: string) => {
    switch (systemStatus) {
      case "operational":
        return <CheckCircle className="w-4 h-4 text-green-500" />
      case "degraded":
        return <AlertCircle className="w-4 h-4 text-yellow-500" />
      default:
        return <AlertCircle className="w-4 h-4 text-red-500" />
    }
  }

  const getStatusColor = (available: boolean) => {
    return available ? "default" : "destructive"
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              {getStatusIcon(status.systemStatus)}
              AI System Status
            </CardTitle>
            <CardDescription>
              {status.availableProviders} of {status.totalProviders} providers available
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Button onClick={fetchStatus} variant="outline" size="sm" disabled={refreshing}>
              <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
            </Button>
            <Button onClick={resetLimits} variant="outline" size="sm" disabled={refreshing}>
              <Zap className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {status.providers.length > 0 ? (
          status.providers.map((provider) => (
            <div key={provider.id} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-medium">{provider.name}</span>
                  <Badge variant={getStatusColor(provider.available)}>
                    {provider.available ? "Available" : "Unavailable"}
                  </Badge>
                </div>
                <span className="text-sm text-muted-foreground">
                  {provider.requestCount}/{provider.maxRequests}
                </span>
              </div>
              <Progress value={provider.utilization} className="h-2" />
              <div className="text-xs text-muted-foreground">
                Utilization: {provider.utilization}%
                {provider.lastUsed > 0 && (
                  <span className="ml-2">Last used: {new Date(provider.lastUsed).toLocaleTimeString()}</span>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-4">
            <AlertCircle className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">No AI providers configured</p>
            <p className="text-xs text-muted-foreground mt-1">Add API keys to enable AI functionality</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
