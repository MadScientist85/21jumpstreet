import { openai } from "@ai-sdk/openai"
import { generateText, streamText } from "ai"

// Provider configuration
interface AIProvider {
  name: string
  available: boolean
  requestCount: number
  maxRequests: number
  lastReset: number
  cooldownUntil?: number
}

class AIRouter {
  private providers: Map<string, AIProvider> = new Map()
  private readonly RESET_INTERVAL = 60 * 60 * 1000 // 1 hour
  private readonly COOLDOWN_PERIOD = 5 * 60 * 1000 // 5 minutes

  constructor() {
    // Initialize providers based on available API keys
    if (process.env.OPENAI_API_KEY) {
      this.providers.set("openai", {
        name: "OpenAI",
        available: true,
        requestCount: 0,
        maxRequests: 1000,
        lastReset: Date.now(),
      })
    }

    if (process.env.GROQ_API_KEY) {
      this.providers.set("groq", {
        name: "Groq",
        available: true,
        requestCount: 0,
        maxRequests: 500,
        lastReset: Date.now(),
      })
    }

    if (process.env.XAI_API_KEY) {
      this.providers.set("xai", {
        name: "xAI",
        available: true,
        requestCount: 0,
        maxRequests: 300,
        lastReset: Date.now(),
      })
    }
  }

  private resetProviderIfNeeded(provider: AIProvider) {
    const now = Date.now()
    if (now - provider.lastReset > this.RESET_INTERVAL) {
      provider.requestCount = 0
      provider.lastReset = now
      provider.cooldownUntil = undefined
    }

    if (provider.cooldownUntil && now > provider.cooldownUntil) {
      provider.cooldownUntil = undefined
      provider.available = true
    }
  }

  private getAvailableProvider(category?: string): string | null {
    const now = Date.now()

    // Reset providers if needed
    for (const provider of this.providers.values()) {
      this.resetProviderIfNeeded(provider)
    }

    // Category-based routing preferences
    const preferences: Record<string, string[]> = {
      legal: ["xai", "openai", "groq"],
      financial: ["openai", "xai", "groq"],
      "surplus-funds": ["xai", "openai", "groq"],
      "credit-repair": ["openai", "groq", "xai"],
      "debt-collection": ["groq", "openai", "xai"],
      "government-contracts": ["xai", "openai", "groq"],
      "trust-management": ["openai", "xai", "groq"],
    }

    const providerOrder = preferences[category || "default"] || ["openai", "groq", "xai"]

    // Find first available provider
    for (const providerId of providerOrder) {
      const provider = this.providers.get(providerId)
      if (provider && provider.available && provider.requestCount < provider.maxRequests) {
        return providerId
      }
    }

    // Fallback to any available provider
    for (const [id, provider] of this.providers.entries()) {
      if (provider.available && provider.requestCount < provider.maxRequests) {
        return id
      }
    }

    return null
  }

  private incrementUsage(providerId: string) {
    const provider = this.providers.get(providerId)
    if (provider) {
      provider.requestCount++

      // Set cooldown if approaching limit
      if (provider.requestCount >= provider.maxRequests * 0.9) {
        provider.cooldownUntil = Date.now() + this.COOLDOWN_PERIOD
        provider.available = false
      }
    }
  }

  private getModel(providerId: string, category?: string) {
    switch (providerId) {
      case "openai":
        return openai("gpt-4o")
      case "groq":
        // Groq models would be configured here
        return openai("gpt-4o") // Fallback to OpenAI for now
      case "xai":
        // xAI models would be configured here
        return openai("gpt-4o") // Fallback to OpenAI for now
      default:
        return openai("gpt-4o")
    }
  }

  async generateResponse(prompt: string, systemPrompt?: string, category?: string) {
    const providerId = this.getAvailableProvider(category)

    if (!providerId) {
      throw new Error("No AI providers available")
    }

    try {
      this.incrementUsage(providerId)
      const model = this.getModel(providerId, category)

      const { text } = await generateText({
        model,
        system: systemPrompt || "You are a helpful AI assistant specialized in legal and financial services.",
        prompt,
      })

      return {
        text,
        provider: providerId,
        usage: this.getProviderStatus(),
      }
    } catch (error) {
      console.error(`Error with provider ${providerId}:`, error)

      // Mark provider as temporarily unavailable
      const provider = this.providers.get(providerId)
      if (provider) {
        provider.available = false
        provider.cooldownUntil = Date.now() + this.COOLDOWN_PERIOD
      }

      // Try with another provider
      const fallbackProvider = this.getAvailableProvider(category)
      if (fallbackProvider && fallbackProvider !== providerId) {
        return this.generateResponse(prompt, systemPrompt, category)
      }

      throw error
    }
  }

  async streamResponse(prompt: string, systemPrompt?: string, category?: string) {
    const providerId = this.getAvailableProvider(category)

    if (!providerId) {
      throw new Error("No AI providers available")
    }

    try {
      this.incrementUsage(providerId)
      const model = this.getModel(providerId, category)

      const result = await streamText({
        model,
        system: systemPrompt || "You are a helpful AI assistant specialized in legal and financial services.",
        prompt,
      })

      return {
        textStream: result.textStream,
        provider: providerId,
        usage: this.getProviderStatus(),
      }
    } catch (error) {
      console.error(`Error with provider ${providerId}:`, error)

      // Mark provider as temporarily unavailable
      const provider = this.providers.get(providerId)
      if (provider) {
        provider.available = false
        provider.cooldownUntil = Date.now() + this.COOLDOWN_PERIOD
      }

      throw error
    }
  }

  getProviderStatus() {
    const status: Record<string, any> = {}

    for (const [id, provider] of this.providers.entries()) {
      status[id] = {
        name: provider.name,
        available: provider.available,
        usage: `${provider.requestCount}/${provider.maxRequests}`,
        utilization: Math.round((provider.requestCount / provider.maxRequests) * 100),
        cooldownUntil: provider.cooldownUntil,
      }
    }

    return status
  }

  resetProvider(providerId: string) {
    const provider = this.providers.get(providerId)
    if (provider) {
      provider.requestCount = 0
      provider.available = true
      provider.cooldownUntil = undefined
      provider.lastReset = Date.now()
    }
  }

  resetAllProviders() {
    for (const provider of this.providers.values()) {
      provider.requestCount = 0
      provider.available = true
      provider.cooldownUntil = undefined
      provider.lastReset = Date.now()
    }
  }
}

export const aiRouter = new AIRouter()
