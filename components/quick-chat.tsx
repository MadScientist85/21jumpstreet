"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { MessageSquare, Send, Bot } from "lucide-react"

interface QuickChatProps {
  agentId: string
  agentName: string
  agentCategory: string
}

export function QuickChat({ agentId, agentName, agentCategory }: QuickChatProps) {
  const [message, setMessage] = useState("")
  const [response, setResponse] = useState("")
  const [loading, setLoading] = useState(false)

  const sendQuickMessage = async () => {
    if (!message.trim() || loading) return

    setLoading(true)
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message,
          agentId,
        }),
      })

      if (res.ok) {
        const data = await res.json()
        setResponse(data.response)
      } else {
        setResponse("Sorry, I encountered an error. Please try again.")
      }
    } catch (error) {
      console.error("Error:", error)
      setResponse("Sorry, I encountered an error. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      sendQuickMessage()
    }
  }

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Bot className="h-5 w-5" />
            Quick Chat: {agentName}
          </CardTitle>
          <Badge variant="outline">{agentCategory}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask me anything..."
            disabled={loading}
            className="flex-1"
          />
          <Button onClick={sendQuickMessage} disabled={loading || !message.trim()} size="icon">
            <Send className="h-4 w-4" />
          </Button>
        </div>

        {response && (
          <div className="bg-muted rounded-lg p-4">
            <div className="flex items-start gap-2">
              <Bot className="h-4 w-4 mt-1 text-primary" />
              <div className="flex-1">
                <p className="text-sm whitespace-pre-wrap">{response}</p>
              </div>
            </div>
          </div>
        )}

        {loading && (
          <div className="bg-muted rounded-lg p-4">
            <div className="flex items-center gap-2">
              <Bot className="h-4 w-4 text-primary" />
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-current rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: "0.1s" }} />
                <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: "0.2s" }} />
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-center">
          <Button variant="outline" asChild>
            <a href="/chat">
              <MessageSquare className="w-4 h-4 mr-2" />
              Open Full Chat Interface
            </a>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
