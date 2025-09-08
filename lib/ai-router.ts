import OpenAI from "openai"

export interface AgentConfig {
  id: string
  name: string
  description: string
  systemPrompt: string
  category: string
  model: "auto" | "openai" | "groq" | "xai"
  functions?: any[]
  examples?: string[]
  version: string
}

interface ModelProvider {
  name: string
  client: any
  models: string[]
  available: boolean
  lastError?: string
  requestCount: number
  maxRequests: number
}

export class AIRouter {
  private providers: Map<string, ModelProvider> = new Map()
  private currentProviderIndex = 0
  private keyRotationIndex = 0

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
        models: ["gpt-4o", "gpt-4o-mini", "gpt-4-turbo"],
        available: true,
        requestCount: 0,
        maxRequests: 1000, // Adjust based on your limits
      })
    }

    // Groq Provider
    if (process.env.GROQ_API_KEY) {
      this.providers.set("groq", {
        name: "Groq",
        client: new OpenAI({
          apiKey: process.env.GROQ_API_KEY,
          baseURL: "https://api.groq.com/openai/v1",
        }),
        models: ["llama-3.1-70b-versatile", "llama-3.1-8b-instant", "mixtral-8x7b-32768"],
        available: true,
        requestCount: 0,
        maxRequests: 500,
      })
    }

    // xAI (Grok) Provider
    if (process.env.XAI_API_KEY) {
      this.providers.set("xai", {
        name: "xAI",
        client: new OpenAI({
          apiKey: process.env.XAI_API_KEY,
          baseURL: "https://api.x.ai/v1",
        }),
        models: ["grok-beta", "grok-vision-beta"],
        available: true,
        requestCount: 0,
        maxRequests: 300,
      })
    }

    console.log(
      `🤖 AI Router initialized with ${this.providers.size} providers:`,
      Array.from(this.providers.keys()).join(", "),
    )
  }

  private getAvailableProvider(preferredProvider?: string): ModelProvider | null {
    // If a specific provider is requested and available, use it
    if (preferredProvider && this.providers.has(preferredProvider)) {
      const provider = this.providers.get(preferredProvider)!
      if (provider.available && provider.requestCount < provider.maxRequests) {
        return provider
      }
    }

    // Find the next available provider using round-robin
    const providerKeys = Array.from(this.providers.keys())
    for (let i = 0; i < providerKeys.length; i++) {
      const key = providerKeys[(this.currentProviderIndex + i) % providerKeys.length]
      const provider = this.providers.get(key)!

      if (provider.available && provider.requestCount < provider.maxRequests) {
        this.currentProviderIndex = (this.currentProviderIndex + i + 1) % providerKeys.length
        return provider
      }
    }

    return null
  }

  private selectModelForProvider(provider: ModelProvider, category: string): string {
    // Smart model selection based on category and provider
    const categoryModelMap: Record<string, Record<string, string[]>> = {
      legal: {
        openai: ["gpt-4o", "gpt-4-turbo"],
        groq: ["llama-3.1-70b-versatile"],
        xai: ["grok-beta"],
      },
      financial: {
        openai: ["gpt-4o", "gpt-4o-mini"],
        groq: ["llama-3.1-70b-versatile", "mixtral-8x7b-32768"],
        xai: ["grok-beta"],
      },
      general: {
        openai: ["gpt-4o-mini", "gpt-4o"],
        groq: ["llama-3.1-8b-instant", "llama-3.1-70b-versatile"],
        xai: ["grok-beta"],
      },
    }

    const providerName = provider.name.toLowerCase()
    const categoryKey = this.getCategoryKey(category)

    const preferredModels = categoryModelMap[categoryKey]?.[providerName] || provider.models
    const availableModels = preferredModels.filter((model) => provider.models.includes(model))

    return availableModels[0] || provider.models[0]
  }

  private getCategoryKey(category: string): string {
    const legalCategories = ["surplus-funds", "trust-management", "government-contracts"]
    const financialCategories = ["credit-repair", "debt-collection"]

    if (legalCategories.includes(category)) return "legal"
    if (financialCategories.includes(category)) return "financial"
    return "general"
  }

  async generateResponse(agentConfig: AgentConfig, prompt: string, stream = false): Promise<any> {
    const maxRetries = 3
    let lastError: Error | null = null

    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        const preferredProvider = agentConfig.model === "auto" ? undefined : agentConfig.model
        const provider = this.getAvailableProvider(preferredProvider)

        if (!provider) {
          throw new Error("No available AI providers. All providers are either unavailable or at capacity.")
        }

        const model = this.selectModelForProvider(provider, agentConfig.category)

        console.log(`🎯 Using ${provider.name} with model ${model} (attempt ${attempt + 1})`)

        const messages: any[] = [
          {
            role: "system",
            content: agentConfig.systemPrompt,
          },
          {
            role: "user",
            content: prompt,
          },
        ]

        // Increment request count
        provider.requestCount++

        if (stream) {
          const completion = await provider.client.chat.completions.create({
            model,
            messages,
            stream: true,
            max_tokens: 1500,
            temperature: 0.7,
          })

          return completion
        } else {
          const completion = await provider.client.chat.completions.create({
            model,
            messages,
            max_tokens: 1500,
            temperature: 0.7,
          })

          return {
            text: completion.choices[0]?.message?.content || "No response generated",
            usage: completion.usage,
            provider: provider.name,
            model: model,
          }
        }
      } catch (error: any) {
        lastError = error
        console.error(`❌ AI Router Error (attempt ${attempt + 1}):`, error.message)

        // Mark provider as temporarily unavailable if it's a rate limit or API error
        if (error.status === 429 || error.status === 503) {
          const providerName = Array.from(this.providers.entries()).find(([_, p]) => p.requestCount > 0)?.[0]

          if (providerName) {
            const provider = this.providers.get(providerName)!
            provider.available = false
            provider.lastError = error.message

            // Re-enable after 5 minutes
            setTimeout(
              () => {
                provider.available = true
                provider.requestCount = 0
                console.log(`✅ Provider ${provider.name} re-enabled`)
              },
              5 * 60 * 1000,
            )
          }
        }

        // Wait before retry
        if (attempt < maxRetries - 1) {
          await new Promise((resolve) => setTimeout(resolve, 1000 * (attempt + 1)))
        }
      }
    }

    throw new Error(`All AI providers failed after ${maxRetries} attempts. Last error: ${lastError?.message}`)
  }

  getProviderStatus() {
    const status: any = {}

    this.providers.forEach((provider, key) => {
      status[key] = {
        name: provider.name,
        available: provider.available,
        requestCount: provider.requestCount,
        maxRequests: provider.maxRequests,
        utilizationRate: Math.round((provider.requestCount / provider.maxRequests) * 100),
        lastError: provider.lastError,
        models: provider.models,
      }
    })

    return status
  }

  resetProviderCounts() {
    this.providers.forEach((provider) => {
      provider.requestCount = 0
      provider.available = true
      provider.lastError = undefined
    })
    console.log("🔄 Provider request counts reset")
  }

  routeByCategory(category: string): "openai" | "groq" | "xai" {
    // Smart routing based on category and provider availability
    const legalCategories = ["surplus-funds", "trust-management", "government-contracts"]
    const financialCategories = ["credit-repair", "debt-collection"]

    if (legalCategories.includes(category)) {
      // Prefer xAI (Grok) for legal, fallback to OpenAI
      if (this.providers.has("xai") && this.providers.get("xai")!.available) return "xai"
      if (this.providers.has("openai") && this.providers.get("openai")!.available) return "openai"
    }

    if (financialCategories.includes(category)) {
      // Prefer OpenAI for financial, fallback to Groq
      if (this.providers.has("openai") && this.providers.get("openai")!.available) return "openai"
      if (this.providers.has("groq") && this.providers.get("groq")!.available) return "groq"
    }

    // Default routing - use least utilized provider
    const availableProviders = Array.from(this.providers.entries())
      .filter(([_, provider]) => provider.available)
      .sort(([_, a], [__, b]) => a.requestCount - b.requestCount)

    return (availableProviders[0]?.[0] as "openai" | "groq" | "xai") || "openai"
  }
}

export const aiRouter = new AIRouter()

// Reset provider counts every hour
setInterval(
  () => {
    aiRouter.resetProviderCounts()
  },
  60 * 60 * 1000,
)
