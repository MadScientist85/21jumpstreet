import OpenAI from "openai"

// Simple AI router without external AI SDK dependencies
interface AIProvider {
  name: string
  client: OpenAI
  models: string[]
  requestCount: number
  maxRequests: number
  available: boolean
  lastError?: string
}

class AIRouter {
  private providers: Map<string, AIProvider> = new Map()

  constructor() {
    this.initializeProviders()
  }

  private initializeProviders() {
    // OpenAI Provider
    if (process.env.OPENAI_API_KEY) {
      this.providers.set("openai", {
        name: "OpenAI",
        client: new OpenAI({
          apiKey: process.env.OPENAI_API_KEY,
        }),
        models: ["gpt-4o", "gpt-4o-mini", "gpt-3.5-turbo"],
        requestCount: 0,
        maxRequests: 1000,
        available: true,
      })
    }

    // Groq Provider (using OpenAI-compatible API)
    if (process.env.GROQ_API_KEY) {
      this.providers.set("groq", {
        name: "Groq",
        client: new OpenAI({
          apiKey: process.env.GROQ_API_KEY,
          baseURL: "https://api.groq.com/openai/v1",
        }),
        models: ["llama-3.1-70b-versatile", "llama-3.1-8b-instant"],
        requestCount: 0,
        maxRequests: 500,
        available: true,
      })
    }

    // xAI Provider (using OpenAI-compatible API)
    if (process.env.XAI_API_KEY) {
      this.providers.set("xai", {
        name: "xAI",
        client: new OpenAI({
          apiKey: process.env.XAI_API_KEY,
          baseURL: "https://api.x.ai/v1",
        }),
        models: ["grok-beta"],
        requestCount: 0,
        maxRequests: 200,
        available: true,
      })
    }

    console.log(`🤖 AI Router initialized with ${this.providers.size} providers`)
  }

  private selectProvider(category?: string): AIProvider | null {
    // Category-based routing
    const preferences: Record<string, string[]> = {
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
        return provider
      }
    }

    // Fallback to any available provider
    for (const provider of this.providers.values()) {
      if (provider.available && provider.requestCount < provider.maxRequests) {
        return provider
      }
    }

    return null
  }

  private selectModel(provider: AIProvider, category?: string): string {
    // Smart model selection based on category
    if (provider.name === "OpenAI") {
      return category === "trust-management" || category === "government-contracts" ? "gpt-4o" : "gpt-4o-mini"
    }

    return provider.models[0]
  }

  async generateResponse(prompt: string, systemPrompt?: string, category?: string) {
    const provider = this.selectProvider(category)

    if (!provider) {
      throw new Error("No AI providers available")
    }

    try {
      const model = this.selectModel(provider, category)
      provider.requestCount++

      const completion = await provider.client.chat.completions.create({
        model,
        messages: [
          {
            role: "system",
            content: systemPrompt || "You are a helpful AI assistant specialized in legal and financial services.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        max_tokens: 2000,
        temperature: 0.7,
      })

      return {
        text: completion.choices[0]?.message?.content || "No response generated",
        provider: provider.name,
        model,
        usage: completion.usage,
      }
    } catch (error: any) {
      console.error(`Provider ${provider.name} error:`, error)
      provider.lastError = error.message
      provider.available = false

      // Re-enable after 5 minutes
      setTimeout(
        () => {
          provider.available = true
          provider.lastError = undefined
        },
        5 * 60 * 1000,
      )

      throw error
    }
  }

  async streamResponse(prompt: string, systemPrompt?: string, category?: string) {
    const provider = this.selectProvider(category)

    if (!provider) {
      throw new Error("No AI providers available")
    }

    try {
      const model = this.selectModel(provider, category)
      provider.requestCount++

      const stream = await provider.client.chat.completions.create({
        model,
        messages: [
          {
            role: "system",
            content: systemPrompt || "You are a helpful AI assistant specialized in legal and financial services.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        max_tokens: 2000,
        temperature: 0.7,
        stream: true,
      })

      return {
        stream,
        provider: provider.name,
        model,
      }
    } catch (error: any) {
      console.error(`Provider ${provider.name} streaming error:`, error)
      provider.lastError = error.message
      provider.available = false

      setTimeout(
        () => {
          provider.available = true
          provider.lastError = undefined
        },
        5 * 60 * 1000,
      )

      throw error
    }
  }

  getProviderStatus() {
    const status: Record<string, any> = {}

    this.providers.forEach((provider, key) => {
      status[key] = {
        name: provider.name,
        available: provider.available,
        requestCount: provider.requestCount,
        maxRequests: provider.maxRequests,
        utilization: Math.round((provider.requestCount / provider.maxRequests) * 100),
        lastError: provider.lastError,
        models: provider.models,
      }
    })

    return status
  }

  resetProviderUsage(providerId?: string) {
    if (providerId && this.providers.has(providerId)) {
      const provider = this.providers.get(providerId)!
      provider.requestCount = 0
      provider.available = true
      provider.lastError = undefined
    } else {
      // Reset all providers
      this.providers.forEach((provider) => {
        provider.requestCount = 0
        provider.available = true
        provider.lastError = undefined
      })
    }
  }

  async testProvider(providerId: string): Promise<boolean> {
    const provider = this.providers.get(providerId)
    if (!provider) return false

    try {
      await provider.client.chat.completions.create({
        model: provider.models[0],
        messages: [{ role: "user", content: "Test" }],
        max_tokens: 5,
      })
      return true
    } catch {
      return false
    }
  }
}

export const aiRouter = new AIRouter()

// Export functions for API routes
export const generateTextWithFallback = (prompt: string, systemPrompt?: string, category?: string) =>
  aiRouter.generateResponse(prompt, systemPrompt, category)

export const streamTextWithFallback = (prompt: string, systemPrompt?: string, category?: string) =>
  aiRouter.streamResponse(prompt, systemPrompt, category)

export const getProviderStatus = () => aiRouter.getProviderStatus()

export const resetProviderUsage = (providerId?: string) => aiRouter.resetProviderUsage(providerId)

export const testProviderConnection = (providerId: string) => aiRouter.testProvider(providerId)
