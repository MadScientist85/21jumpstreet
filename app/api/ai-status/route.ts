import { NextResponse } from "next/server"
import { aiRouter } from "@/lib/ai-router"
import { getGoogleStatus, testGoogleConnection } from "@/lib/google"

export async function GET() {
  try {
    // Get AI provider status
    const aiStatus = aiRouter.getStatus()

    // Get Google integrations status
    const googleStatus = getGoogleStatus()

    // Test Google connection if configured
    let googleConnectionTest = { success: false, services: [], error: "Not configured" }
    if (googleStatus.hasAnyAuth) {
      googleConnectionTest = await testGoogleConnection()
    }

    return NextResponse.json({
      success: true,
      data: {
        ai: {
          providers: aiStatus,
          hasAnyProvider: aiStatus.hasAnyProvider,
        },
        google: {
          status: googleStatus,
          connectionTest: googleConnectionTest,
        },
        system: {
          status: "healthy",
          timestamp: new Date().toISOString(),
        },
      },
    })
  } catch (error) {
    console.error("AI Status API error:", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Status check failed",
      },
      { status: 500 },
    )
  }
}
