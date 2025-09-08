import { NextResponse } from "next/server"
import { aiRouter } from "@/lib/ai-router"

export async function GET() {
  try {
    const status = aiRouter.getProviderStatus()

    return NextResponse.json({
      success: true,
      data: {
        providers: status,
        timestamp: new Date().toISOString(),
        totalProviders: Object.keys(status).length,
        availableProviders: Object.values(status).filter((p: any) => p.available).length,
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
    const { action, providerId } = await request.json()

    if (action === "reset") {
      if (providerId) {
        aiRouter.resetProvider(providerId)
      } else {
        aiRouter.resetAllProviders()
      }

      return NextResponse.json({
        success: true,
        message: providerId ? `Reset ${providerId}` : "Reset all providers",
      })
    }

    return NextResponse.json(
      {
        success: false,
        error: "Invalid action",
      },
      { status: 400 },
    )
  } catch (error) {
    console.error("AI Status POST error:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to update AI status",
      },
      { status: 500 },
    )
  }
}
