import { generateText, streamText } from "ai"
import { openai } from "@ai-sdk/openai"
import { groq } from "@ai-sdk/groq"
import { xai } from "@ai-sdk/xai"

// Provider configuration
interface AIProvider {
  name: string
  models: string[]
  requestCount: number
  lastUsed: Date
  isAvailable: boolean
  maxRequests: number
  cooldownUntil?: Date
}

// Global provider state
const providers: Record<string, AIProvider> = {
  openai: {
    name: "OpenAI",
    models: ["gpt-4o", "gpt-4o-mini", "gpt-3.5-turbo"],
    requestCount: 0,
    lastUsed: new Date(),
    isAvailable: true,
    maxRequests: 1000,
  },
  groq: {
    name: "Groq",
    models: ["llama-3.1-70b-versatile", "llama-3.1-8b-instant", "mixtral-8x7b-32768"],
    requestCount: 0,
    lastUsed: new Date(),
    isAvailable: true,
    maxRequests: 500,
  },
  xai: {
    name: "xAI",
    models: ["grok-beta", "grok-vision-beta"],
    requestCount: 0,
    lastUsed: new Date(),
    isAvailable: true,
    maxRequests: 200,
  },
}

// Check which providers are configured
function getAvailableProviders(): string[] {
  const available: string[] = []

  if (process.env.OPENAI_API_KEY) available.push("openai")
  if (process.env.GROQ_API_KEY) available.push("groq")
  if (process.env.XAI_API_KEY) available.push("xai")

  return available
}

// Get the best provider for a request
function selectProvider(category?: string): string | null {
  const available = getAvailableProviders()

  if (available.length === 0) {
    console.error("No AI providers configured")
    return null
  }

  // Category-based routing
  if (category) {
    switch (category) {
      case "legal":
      case "surplus-funds":
      case "debt-collection":
        if (available.includes("xai")) return "xai"
        break
      case "financial":
      case "credit-repair":
        if (available.includes("openai")) return "openai"
        break
      case "government-contracts":
      case "trust-management":
        if (available.includes("groq")) return "groq"
        break
    }
  }

  // Find provider with lowest usage
  let bestProvider = available[0]
  let lowestUsage = providers[bestProvider]?.requestCount || 0

  for (const providerName of available) {
    const provider = providers[providerName]
    if (!provider) continue

    // Skip if in cooldown
    if (provider.cooldownUntil && provider.cooldownUntil > new Date()) {
      continue
    }

    // Skip if over rate limit
    if (provider.requestCount >= provider.maxRequests) {
      continue
    }

    if (provider.requestCount < lowestUsage) {
      bestProvider = providerName
      lowestUsage = provider.requestCount
    }
  }

  return bestProvider
}

// Get model instance for provider
function getModelInstance(providerName: string, modelName?: string) {
  switch (providerName) {
    case "openai":
      return openai(modelName || "gpt-4o")
    case "groq":
      return groq(modelName || "llama-3.1-70b-versatile")
    case "xai":
      return xai(modelName || "grok-beta")
    default:
      throw new Error(`Unknown provider: ${providerName}`)
  }
}

// Update provider usage
function updateProviderUsage(providerName: string) {
  const provider = providers[providerName]
  if (provider) {
    provider.requestCount++
    provider.lastUsed = new Date()

    // Set cooldown if approaching rate limit
    if (provider.requestCount >= provider.maxRequests * 0.9) {
      provider.cooldownUntil = new Date(Date.now() + 60000) // 1 minute cooldown
    }
  }
}

// Generate text with automatic fallback
export async function generateTextWithFallback(
  prompt: string,
  systemPrompt?: string,
  category?: string,
  maxRetries = 3,
): Promise<{ text: string; provider: string; model: string }> {
  let lastError: Error | null = null

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    const providerName = selectProvider(category)

    if (!providerName) {
      throw new Error("No AI providers available")
    }

    try {
      const model = getModelInstance(providerName)

      const result = await generateText({
        model,
        prompt,
        system: systemPrompt,
        maxTokens: 2000,
        temperature: 0.7,
      })

      updateProviderUsage(providerName)

      return {
        text: result.text,
        provider: providerName,
        model: providers[providerName].models[0],
      }
    } catch (error) {
      console.error(`Provider ${providerName} failed:`, error)
      lastError = error as Error

      // Mark provider as temporarily unavailable
      const provider = providers[providerName]
      if (provider) {
        provider.cooldownUntil = new Date(Date.now() + 30000) // 30 second cooldown
      }
    }
  }

  throw lastError || new Error("All AI providers failed")
}

// Stream text with automatic fallback
export async function streamTextWithFallback(prompt: string, systemPrompt?: string, category?: string) {
  const providerName = selectProvider(category)

  if (!providerName) {
    throw new Error("No AI providers available")
  }

  try {
    const model = getModelInstance(providerName)

    const result = streamText({
      model,
      prompt,
      system: systemPrompt,
      maxTokens: 2000,
      temperature: 0.7,
    })

    updateProviderUsage(providerName)
    return result
  } catch (error) {
    console.error(`Streaming failed for provider ${providerName}:`, error)
    throw error
  }
}

// Get provider status for monitoring
export function getProviderStatus() {
  const available = getAvailableProviders()

  return Object.entries(providers).map(([name, provider]) => ({
    name: provider.name,
    key: name,
    configured: available.includes(name),
    available: provider.isAvailable && !provider.cooldownUntil,
    requestCount: provider.requestCount,
    maxRequests: provider.maxRequests,
    utilization: Math.round((provider.requestCount / provider.maxRequests) * 100),
    lastUsed: provider.lastUsed,
    cooldownUntil: provider.cooldownUntil,
    models: provider.models,
  }))
}

// Reset provider usage (for admin)
export function resetProviderUsage(providerName?: string) {
  if (providerName && providers[providerName]) {
    providers[providerName].requestCount = 0
    providers[providerName].cooldownUntil = undefined
  } else {
    // Reset all providers
    Object.values(providers).forEach((provider) => {
      provider.requestCount = 0
      provider.cooldownUntil = undefined
    })
  }
}

// Test provider connectivity
export async function testProviderConnection(providerName: string): Promise<boolean> {
  try {
    const model = getModelInstance(providerName)

    await generateText({
      model,
      prompt: "Test connection",
      maxTokens: 10,
    })

    return true
  } catch (error) {
    console.error(`Provider ${providerName} connection test failed:`, error)
    return false
  }
}
