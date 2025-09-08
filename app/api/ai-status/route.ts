import { NextResponse } from "next/server"
import { aiRouter } from "@/lib/ai-router"

export async function GET() {
  try {
    const providerStatus = aiRouter.getProviderStatus()

    return NextResponse.json({
      success: true,
      providers: providerStatus,
      totalProviders: providerStatus.length,
      availableProviders: providerStatus.filter((p) => p.available).length,
      systemStatus: providerStatus.length > 0 ? "operational" : "degraded",
    })
  } catch (error) {
    console.error("AI Status API error:", error)

    return NextResponse.json(
      {
        success: false,
        error: "Failed to get AI status",
        providers: [],
        totalProviders: 0,
        availableProviders: 0,
        systemStatus: "error",
      },
      { status: 500 },
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    if (body.action === "reset") {
      aiRouter.resetProviderLimits()

      return NextResponse.json({
        success: true,
        message: "Provider limits reset successfully",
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
        error: "Failed to process request",
      },
      { status: 500 },
    )
  }
}
