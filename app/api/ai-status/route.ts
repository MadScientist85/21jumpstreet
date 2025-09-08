import { type NextRequest, NextResponse } from "next/server"
import { aiRouter } from "@/lib/ai-router"

export async function GET(request: NextRequest) {
  try {
    const status = aiRouter.getProviderStatus()

    return NextResponse.json({
      providers: status,
      timestamp: new Date().toISOString(),
      healthy: Object.values(status).some((provider: any) => provider.available),
    })
  } catch (error) {
    console.error("❌ AI Status API Error:", error)
    return NextResponse.json(
      {
        error: "Failed to fetch AI status",
        providers: {},
        timestamp: new Date().toISOString(),
        healthy: false,
      },
      { status: 500 },
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { action } = body

    if (action === "reset") {
      aiRouter.resetProviderCounts()
      return NextResponse.json({ message: "Provider counts reset successfully" })
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 })
  } catch (error) {
    console.error("❌ AI Status API Error:", error)
    return NextResponse.json({ error: "Failed to process request" }, { status: 500 })
  }
}
