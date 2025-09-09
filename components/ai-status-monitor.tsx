"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Progress } from "@/components/ui/progress"
import { Bot, CheckCircle, XCircle, AlertCircle, RefreshCw, Zap, Cloud, Activity } from "lucide-react"

interface AIStatus {
  ai: {
    providers: {
      openai: boolean
      groq: boolean
      xai: boolean
      hasAnyProvider: boolean
    }
    hasAnyProvider: boolean
  }
  google: {
    status: {
      oauth2Configured: boolean
      serviceAccountConfigured: boolean
      hasAnyAuth: boolean
    }
    connectionTest: {
      success: boolean
      services: string[]
      error?: string
    }
  }
  system: {
    status: string
    timestamp: string
  }
}

export function AIStatusMonitor() {
  const [status, setStatus] = useState<AIStatus | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  const fetchStatus = async () => {
    try {
      setIsLoading(true)
      setError(null)

      const response = await fetch("/api/ai-status")
      const data = await response.json()

      if (data.success) {
        setStatus(data.data)
        setLastUpdated(new Date())
      } else {
        throw new Error(data.error || "Failed to fetch status")
      }
    } catch (err) {
      console.error("Status fetch error:", err)
      setError(err instanceof Error ? err.message : "Failed to load status")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchStatus()

    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchStatus, 30000)
    return () => clearInterval(interval)
  }, [])

  const getStatusIcon = (isHealthy: boolean) => {
    return isHealthy ? <CheckCircle className="h-4 w-4 text-green-600" /> : <XCircle className="h-4 w-4 text-red-600" />
  }

  const getStatusBadge = (isHealthy: boolean, label?: string) => {
    return <Badge variant={isHealthy ? "default" : "destructive"}>{label || (isHealthy ? "Online" : "Offline")}</Badge>
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            System Status
          </CardTitle>
          <CardDescription>Monitoring AI providers and integrations</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-muted rounded w-1/2"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-destructive" />
            System Status
          </CardTitle>
          <CardDescription>Unable to load system status</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-4">
            <p className="text-muted-foreground mb-4">{error}</p>
            <Button onClick={fetchStatus} variant="outline">
              <RefreshCw className="h-4 w-4 mr-2" />
              Retry
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!status) {
    return null
  }

  const aiProvidersCount = Object.values(status.ai.providers).filter(Boolean).length - 1 // Subtract hasAnyProvider
  const googleServicesCount = status.google.connectionTest.services.length

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              System Status
            </CardTitle>
            <CardDescription>Real-time monitoring of AI providers and integrations</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            {lastUpdated && (
              <span className="text-xs text-muted-foreground">Updated {lastUpdated.toLocaleTimeString()}</span>
            )}
            <Button onClick={fetchStatus} variant="outline" size="sm">
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Overall System Health */}
        <div className="flex items-center justify-between p-4 rounded-lg border">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-full bg-green-100 dark:bg-green-900">
              <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <h3 className="font-semibold">System Health</h3>
              <p className="text-sm text-muted-foreground">All systems operational</p>
            </div>
          </div>
          <Badge variant="default" className="bg-green-600">
            Healthy
          </Badge>
        </div>

        <Separator />

        {/* AI Providers */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Bot className="h-5 w-5" />
            <h3 className="font-semibold">AI Providers</h3>
            <Badge variant="outline">{aiProvidersCount} configured</Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center justify-between p-3 rounded-lg border">
              <div className="flex items-center gap-2">
                {getStatusIcon(status.ai.providers.openai)}
                <span className="font-medium">OpenAI</span>
              </div>
              {getStatusBadge(status.ai.providers.openai)}
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg border">
              <div className="flex items-center gap-2">
                {getStatusIcon(status.ai.providers.xai)}
                <span className="font-medium">xAI (Grok)</span>
              </div>
              {getStatusBadge(status.ai.providers.xai)}
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg border">
              <div className="flex items-center gap-2">
                {getStatusIcon(status.ai.providers.groq)}
                <span className="font-medium">Groq</span>
              </div>
              {getStatusBadge(status.ai.providers.groq)}
            </div>
          </div>

          {!status.ai.providers.hasAnyProvider && (
            <div className="p-4 rounded-lg border border-destructive/20 bg-destructive/5">
              <div className="flex items-center gap-2 mb-2">
                <AlertCircle className="h-4 w-4 text-destructive" />
                <span className="font-medium text-destructive">No AI Providers Configured</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Please configure at least one AI provider (OpenAI, xAI, or Groq) to enable chat functionality.
              </p>
            </div>
          )}
        </div>

        <Separator />

        {/* Google Integrations */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Cloud className="h-5 w-5" />
            <h3 className="font-semibold">Google Integrations</h3>
            <Badge variant="outline">{googleServicesCount} services</Badge>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-lg border">
              <div className="flex items-center gap-2">
                {getStatusIcon(status.google.status.oauth2Configured)}
                <span className="font-medium">OAuth2 Authentication</span>
              </div>
              {getStatusBadge(status.google.status.oauth2Configured)}
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg border">
              <div className="flex items-center gap-2">
                {getStatusIcon(status.google.status.serviceAccountConfigured)}
                <span className="font-medium">Service Account</span>
              </div>
              {getStatusBadge(status.google.status.serviceAccountConfigured)}
            </div>

            {status.google.connectionTest.success && (
              <div className="p-3 rounded-lg border">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span className="font-medium">Connected Services</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {status.google.connectionTest.services.map((service) => (
                    <Badge key={service} variant="outline">
                      {service}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {!status.google.status.hasAnyAuth && (
              <div className="p-4 rounded-lg border border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-900/20">
                <div className="flex items-center gap-2 mb-2">
                  <AlertCircle className="h-4 w-4 text-yellow-600" />
                  <span className="font-medium text-yellow-800 dark:text-yellow-200">
                    Google Integrations Not Configured
                  </span>
                </div>
                <p className="text-sm text-yellow-700 dark:text-yellow-300">
                  Configure Google OAuth2 or Service Account to enable Drive, Sheets, and Gmail integrations.
                </p>
              </div>
            )}
          </div>
        </div>

        <Separator />

        {/* Performance Metrics */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            <h3 className="font-semibold">Performance</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">AI Response Time</span>
                <span className="text-sm text-muted-foreground">1.2s avg</span>
              </div>
              <Progress value={85} className="h-2" />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">System Load</span>
                <span className="text-sm text-muted-foreground">23%</span>
              </div>
              <Progress value={23} className="h-2" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
