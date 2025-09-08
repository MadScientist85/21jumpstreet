import OpenAI from "openai"

// AI Provider configurations
interface AIProvider {
  name: string
  client: OpenAI | null
  available: boolean
  requestCount: number
  lastUsed: number
  maxRequests: number
}

class AIRouter {
  private providers: Map<string, AIProvider> = new Map()
  private currentProvider = 0

  constructor() {
    this.initializeProviders()
  }

  private initializeProviders() {
    // OpenAI
    if (process.env.OPENAI_API_KEY) {
      this.providers.set("openai", {
        name: "OpenAI",
        client: new OpenAI({ apiKey: process.env.OPENAI_API_KEY }),
        available: true,
        requestCount: 0,
        lastUsed: 0,
        maxRequests: 1000,
      })
    }

    // Groq (OpenAI-compatible)
    if (process.env.GROQ_API_KEY) {
      this.providers.set("groq", {
        name: "Groq",
        client: new OpenAI({
          apiKey: process.env.GROQ_API_KEY,
          baseURL: "https://api.groq.com/openai/v1",
        }),
        available: true,
        requestCount: 0,
        lastUsed: 0,
        maxRequests: 500,
      })
    }

    // xAI (OpenAI-compatible)
    if (process.env.XAI_API_KEY) {
      this.providers.set("xai", {
        name: "xAI",
        client: new OpenAI({
          apiKey: process.env.XAI_API_KEY,
          baseURL: "https://api.x.ai/v1",
        }),
        available: true,
        requestCount: 0,
        lastUsed: 0,
        maxRequests: 300,
      })
    }
  }

  private getAvailableProvider(): AIProvider | null {
    const availableProviders = Array.from(this.providers.values()).filter(
      (provider) => provider.available && provider.requestCount < provider.maxRequests,
    )

    if (availableProviders.length === 0) {
      // Reset counters if all providers are exhausted
      this.providers.forEach((provider) => {
        provider.requestCount = 0
      })
      return Array.from(this.providers.values())[0] || null
    }

    // Round-robin selection
    const provider = availableProviders[this.currentProvider % availableProviders.length]
    this.currentProvider++
    return provider
  }

  private selectModelForProvider(providerName: string, category?: string): string {
    switch (providerName) {
      case "openai":
        return category === "legal" ? "gpt-4o" : "gpt-4o-mini"
      case "groq":
        return "llama-3.1-70b-versatile"
      case "xai":
        return "grok-beta"
      default:
        return "gpt-4o-mini"
    }
  }

  async generateResponse(
    messages: Array<{ role: string; content: string }>,
    options: {
      category?: string
      maxTokens?: number
      temperature?: number
    } = {},
  ): Promise<{ content: string; provider: string; model: string }> {
    const provider = this.getAvailableProvider()

    if (!provider || !provider.client) {
      throw new Error("No AI providers available")
    }

    const model = this.selectModelForProvider(provider.name.toLowerCase(), options.category)

    try {
      provider.requestCount++
      provider.lastUsed = Date.now()

      const completion = await provider.client.chat.completions.create({
        model,
        messages: messages as any,
        max_tokens: options.maxTokens || 1000,
        temperature: options.temperature || 0.7,
      })

      const content = completion.choices[0]?.message?.content || "No response generated"

      return {
        content,
        provider: provider.name,
        model,
      }
    } catch (error) {
      console.error(`Error with ${provider.name}:`, error)

      // Mark provider as temporarily unavailable
      provider.available = false
      setTimeout(() => {
        provider.available = true
      }, 60000) // Re-enable after 1 minute

      // Try with another provider
      const fallbackProvider = this.getAvailableProvider()
      if (fallbackProvider && fallbackProvider !== provider) {
        return this.generateResponse(messages, options)
      }

      throw error
    }
  }

  getProviderStatus() {
    return Array.from(this.providers.entries()).map(([key, provider]) => ({
      id: key,
      name: provider.name,
      available: provider.available,
      requestCount: provider.requestCount,
      maxRequests: provider.maxRequests,
      lastUsed: provider.lastUsed,
      utilization: Math.round((provider.requestCount / provider.maxRequests) * 100),
    }))
  }

  resetProviderLimits() {
    this.providers.forEach((provider) => {
      provider.requestCount = 0
      provider.available = true
    })
  }
}

// Export singleton instance
export const aiRouter = new AIRouter()
