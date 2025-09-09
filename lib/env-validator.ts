/**
 * Environment Variable Validator for LEGACORE Platform
 * Validates API keys and configuration with strict syntax checking
 */

export interface ProviderConfig {
  name: string
  available: boolean
  models: string[]
  apiKey?: string
  enabled: boolean
}

export interface ValidationResult {
  isValid: boolean
  providers: {
    openai: ProviderConfig
    groq: ProviderConfig
    xai: ProviderConfig
    openrouter: ProviderConfig
  }
  errors: string[]
  warnings: string[]
}

// API Key validation patterns
const API_KEY_PATTERNS = {
  openai: /^sk-(proj-)?[a-zA-Z0-9_-]{20,}$/,
  groq: /^gsk_[a-zA-Z0-9]{32,}$/,
  xai: /^xai-[a-zA-Z0-9_-]{20,}$/,
  grok: /^grok_[a-zA-Z0-9_-]{20,}$|^xai-[a-zA-Z0-9_-]{20,}$/,
  openrouter: /^sk-or-v1-[a-zA-Z0-9_-]{32,}$/,
} as const

// Model configurations per provider
const PROVIDER_MODELS = {
  openai: ["gpt-4", "gpt-4-turbo", "gpt-4o", "gpt-3.5-turbo"],
  groq: ["llama-3.3-70b-versatile", "mixtral-8x7b-32768", "gemma2-9b-it"],
  xai: ["grok-beta", "grok-2", "grok-2-mini"],
  openrouter: [
    "openai/gpt-4o-mini",
    "meta-llama/llama-3.3-70b-instruct",
    "deepseek/deepseek-r1",
    "anthropic/claude-3-haiku",
    "google/gemini-flash-1.5",
  ],
} as const

/**
 * Validates an API key against its expected pattern
 */
function validateApiKey(key: string | undefined, provider: keyof typeof API_KEY_PATTERNS): boolean {
  if (!key || typeof key !== "string") return false

  const pattern = API_KEY_PATTERNS[provider]
  return pattern.test(key.trim())
}

/**
 * Gets API key with fallback priority: Vercel > Fallback > Alternative
 */
function getApiKeyWithFallback(
  primary: string | undefined,
  fallback: string | undefined,
  alternative?: string | undefined,
): string | undefined {
  if (primary && primary.trim()) return primary.trim()
  if (fallback && fallback.trim()) return fallback.trim()
  if (alternative && alternative.trim()) return alternative.trim()
  return undefined
}

/**
 * Validates OpenAI configuration with fallback chain
 */
function validateOpenAI(): ProviderConfig {
  const primaryKey = process.env.OPENAI_API_KEY
  const fallbackKey = process.env.OPENAI_API_KEY_FALLBACK
  const vercelKey = process.env.OPENAI_API_KEY_VERCEL

  const apiKey = getApiKeyWithFallback(vercelKey, primaryKey, fallbackKey)
  const isValid = validateApiKey(apiKey, "openai")

  return {
    name: "OpenAI",
    available: isValid,
    models: PROVIDER_MODELS.openai,
    apiKey: isValid ? apiKey : undefined,
    enabled: isValid,
  }
}

/**
 * Validates Groq configuration with fallback chain
 */
function validateGroq(): ProviderConfig {
  const primaryKey = process.env.GROQ_API_KEY
  const fallbackKey = process.env.GROQ_API_KEY_FALLBACK
  const vercelKey = process.env.GROQ_API_KEY_VERCEL

  const apiKey = getApiKeyWithFallback(vercelKey, primaryKey, fallbackKey)
  const isValid = validateApiKey(apiKey, "groq")

  return {
    name: "Groq",
    available: isValid,
    models: PROVIDER_MODELS.groq,
    apiKey: isValid ? apiKey : undefined,
    enabled: isValid,
  }
}

/**
 * Validates xAI/Grok configuration with fallback chain
 */
function validateXAI(): ProviderConfig {
  const primaryKey = process.env.XAI_API_KEY
  const fallbackKey = process.env.XAI_API_KEY_FALLBACK
  const grokKey = process.env.GROK_API_KEY
  const vercelKey = process.env.XAI_API_KEY_VERCEL
  const enabled = process.env.XAI_ENABLED !== "false"

  const apiKey = getApiKeyWithFallback(vercelKey, primaryKey, fallbackKey || grokKey)
  const isValid = validateApiKey(apiKey, "xai") || validateApiKey(apiKey, "grok")

  return {
    name: "xAI (Grok)",
    available: isValid && enabled,
    models: PROVIDER_MODELS.xai,
    apiKey: isValid ? apiKey : undefined,
    enabled: enabled,
  }
}

/**
 * Validates OpenRouter configuration
 */
function validateOpenRouter(): ProviderConfig {
  const primaryKey = process.env.OPENROUTER_API_KEY
  const fallbackKey = process.env.OPENROUTER_API_KEY_FALLBACK
  const vercelKey = process.env.OPENROUTER_API_KEY_VERCEL

  const apiKey = getApiKeyWithFallback(vercelKey, primaryKey, fallbackKey)
  const isValid = validateApiKey(apiKey, "openrouter")

  return {
    name: "OpenRouter",
    available: isValid,
    models: PROVIDER_MODELS.openrouter,
    apiKey: isValid ? apiKey : undefined,
    enabled: isValid,
  }
}

/**
 * Validates all environment variables and returns comprehensive config
 */
export function validateEnvironment(): ValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  // Validate each provider
  const openai = validateOpenAI()
  const groq = validateGroq()
  const xai = validateXAI()
  const openrouter = validateOpenRouter()

  // Check for at least one working provider
  const hasAnyProvider = openai.available || groq.available || xai.available || openrouter.available

  if (!hasAnyProvider) {
    errors.push("No valid AI providers configured. Please set up at least one API key.")
  }

  // Generate warnings for missing providers
  if (!openai.available) {
    warnings.push("OpenAI API key not configured or invalid")
  }
  if (!groq.available) {
    warnings.push("Groq API key not configured or invalid")
  }
  if (!xai.available) {
    if (process.env.XAI_ENABLED === "false") {
      warnings.push("xAI/Grok is disabled (XAI_ENABLED=false)")
    } else {
      warnings.push("xAI/Grok API key not configured or invalid")
    }
  }
  if (!openrouter.available) {
    warnings.push("OpenRouter API key not configured or invalid")
  }

  // Validate environment setup
  if (process.env.NODE_ENV === "production" && !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    errors.push("Supabase configuration missing in production")
  }

  return {
    isValid: errors.length === 0,
    providers: {
      openai,
      groq,
      xai,
      openrouter,
    },
    errors,
    warnings,
  }
}

/**
 * Gets the best available provider based on priority
 */
export function getBestProvider(): string | null {
  const validation = validateEnvironment()

  // Priority order: OpenAI > Groq > xAI > OpenRouter
  if (validation.providers.openai.available) return "openai"
  if (validation.providers.groq.available) return "groq"
  if (validation.providers.xai.available) return "xai"
  if (validation.providers.openrouter.available) return "openrouter"

  return null
}

/**
 * Gets all available providers
 */
export function getAvailableProviders(): string[] {
  const validation = validateEnvironment()
  const available: string[] = []

  if (validation.providers.openai.available) available.push("openai")
  if (validation.providers.groq.available) available.push("groq")
  if (validation.providers.xai.available) available.push("xai")
  if (validation.providers.openrouter.available) available.push("openrouter")

  return available
}

/**
 * Checks if a specific provider is available
 */
export function isProviderAvailable(provider: string): boolean {
  const validation = validateEnvironment()
  return validation.providers[provider as keyof typeof validation.providers]?.available || false
}

/**
 * Gets provider configuration
 */
export function getProviderConfig(provider: string): ProviderConfig | null {
  const validation = validateEnvironment()
  return validation.providers[provider as keyof typeof validation.providers] || null
}

/**
 * Runtime environment validation - throws if critical issues found
 */
export function validateRuntimeEnvironment(): void {
  const validation = validateEnvironment()

  if (!validation.isValid) {
    const errorMessage = `Environment validation failed:\n${validation.errors.join("\n")}`
    console.error(errorMessage)

    if (process.env.NODE_ENV === "production") {
      throw new Error(errorMessage)
    }
  }

  if (validation.warnings.length > 0) {
    console.warn("Environment warnings:", validation.warnings.join(", "))
  }
}

// Export types for use in other modules
export type { ProviderConfig, ValidationResult }
