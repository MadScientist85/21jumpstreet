import { NextResponse } from "next/server"
import { getProviderStatus, resetProviderUsage, testProviderConnection } from "@/lib/ai-router"

export async function GET() {
  try {
    const status = getProviderStatus()

    return NextResponse.json({
      success: true,
      data: {
        providers: status,
        timestamp: new Date().toISOString(),
        summary: {
          total: status.length,
          configured: status.filter((p) => p.configured).length,
          available: status.filter((p) => p.available).length,
        },
      },
    })
  } catch (error) {
    console.error("AI Status API error:", error)

    return NextResponse.json(
      {
        success: false,
        error: "Failed to get AI status",
      },
      { status: 500 },
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { action, provider } = body

    switch (action) {
      case "reset":
        resetProviderUsage(provider)
        return NextResponse.json({
          success: true,
          message: provider ? `Reset ${provider} usage` : "Reset all provider usage",
        })

      case "test":
        if (!provider) {
          return NextResponse.json(
            {
              success: false,
              error: "Provider name required for test",
            },
            { status: 400 },
          )
        }

        const isConnected = await testProviderConnection(provider)
        return NextResponse.json({
          success: true,
          data: {
            provider,
            connected: isConnected,
          },
        })

      default:
        return NextResponse.json(
          {
            success: false,
            error: "Invalid action",
          },
          { status: 400 },
        )
    }
  } catch (error) {
    console.error("AI Status POST error:", error)

    return NextResponse.json(
      {
        success: false,
        error: "Failed to process request",
      },
      { status: 500 },
    )
  }
}
