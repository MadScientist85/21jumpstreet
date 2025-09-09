import { generateText, streamText } from "ai"
import { openai } from "@ai-sdk/openai"
import { xai } from "@ai-sdk/xai"
import { groq } from "@ai-sdk/groq"
import OpenAI from "openai"
import type { AgentConfig } from "./agents.config"
import { validateEnvironment } from "./env-validator"

export interface AIProvider {
  name: string
  models: string[]
  available: boolean
  enabled: boolean
}

export interface AIRouterConfig {
  providers: AIProvider[]
  defaultProvider: string
  fallbackProvider: string
  openRouterProvider?: string
}

export interface ChatMessage {
  role: "user" | "assistant" | "system"
  content: string
  timestamp?: string
}

export interface ToolCall {
  name: string
  parameters: Record<string, any>
}

export interface AIResponse {
  content: string
  toolCalls?: ToolCall[]
  provider: string
  model: string
  usage?: {
    promptTokens: number
    completionTokens: number
    totalTokens: number
  }
}

class AIRouter {
  private config: AIRouterConfig
  private providers: Map<string, any>
  private openRouterClient: OpenAI | null = null
  private envValidation: ReturnType<typeof validateEnvironment>

  constructor() {
    // Validate environment on initialization
    this.envValidation = validateEnvironment()

    // Initialize OpenRouter client if available
    if (this.envValidation.providers.openrouter.available) {
      this.openRouterClient = new OpenAI({
        baseURL: "https://openrouter.ai/api/v1",
        apiKey: this.envValidation.providers.openrouter.apiKey,
        defaultHeaders: {
          "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
          "X-Title": "LEGACORE Platform",
        },
      })
    }

    this.config = {
      providers: [
        {
          name: "openai",
          models: ["gpt-4o", "gpt-4-turbo", "gpt-4", "gpt-3.5-turbo"],
          available: this.envValidation.providers.openai.available,
          enabled: this.envValidation.providers.openai.enabled,
        },
        {
          name: "groq",
          models: ["llama-3.3-70b-versatile", "mixtral-8x7b-32768", "gemma2-9b-it"],
          available: this.envValidation.providers.groq.available,
          enabled: this.envValidation.providers.groq.enabled,
        },
        {
          name: "xai",
          models: ["grok-beta", "grok-2", "grok-2-mini"],
          available: this.envValidation.providers.xai.available,
          enabled: this.envValidation.providers.xai.enabled,
        },
        {
          name: "openrouter",
          models: [
            "openai/gpt-4o-mini",
            "meta-llama/llama-3.3-70b-instruct",
            "deepseek/deepseek-r1",
            "anthropic/claude-3-haiku",
            "google/gemini-flash-1.5",
          ],
          available: this.envValidation.providers.openrouter.available,
          enabled: this.envValidation.providers.openrouter.enabled,
        },
      ],
      defaultProvider: this.getBestAvailableProvider(),
      fallbackProvider: this.getFallbackProvider(),
      openRouterProvider: this.envValidation.providers.openrouter.available ? "openrouter" : undefined,
    }

    this.providers = new Map([
      ["openai", openai],
      ["xai", xai],
      ["groq", groq],
    ])
  }

  private getBestAvailableProvider(): string {
    // Priority: OpenAI > Groq > xAI > OpenRouter
    if (this.envValidation.providers.openai.available) return "openai"
    if (this.envValidation.providers.groq.available) return "groq"
    if (this.envValidation.providers.xai.available) return "xai"
    if (this.envValidation.providers.openrouter.available) return "openrouter"
    return "mock" // Fallback to mock if nothing available
  }

  private getFallbackProvider(): string {
    const available = this.config.providers.filter((p) => p.available && p.name !== this.config.defaultProvider)
    if (available.length > 0) return available[0].name
    return "mock"
  }

  private getProvider(providerName: string) {
    if (providerName === "openrouter") {
      return this.openRouterClient
    }

    const provider = this.providers.get(providerName)
    if (!provider) {
      throw new Error(`Provider ${providerName} not found`)
    }
    return provider
  }

  private getModel(providerName: string, modelName?: string) {
    const providerConfig = this.config.providers.find((p) => p.name === providerName)

    if (!providerConfig?.available || !providerConfig?.enabled) {
      throw new Error(`Provider ${providerName} not available or disabled`)
    }

    // Use provided model or default for provider
    let model = modelName
    if (!model) {
      switch (providerName) {
        case "openai":
          model = "gpt-4o"
          break
        case "xai":
          model = "grok-beta"
          break
        case "groq":
          model = "llama-3.3-70b-versatile"
          break
        case "openrouter":
          model = "meta-llama/llama-3.3-70b-instruct"
          break
        default:
          model = "gpt-4o"
      }
    }

    if (providerName === "openrouter") {
      return { modelId: model, provider: this.openRouterClient }
    }

    const provider = this.getProvider(providerName)
    return provider(model)
  }

  private determineProvider(agentConfig: AgentConfig, userMessage: string): string {
    // Route based on agent category and message content
    const category = agentConfig.category.toLowerCase()
    const message = userMessage.toLowerCase()

    // Use xAI for creative and coaching tasks
    if (category.includes("coaching") || category.includes("personal-development")) {
      if (this.config.providers.find((p) => p.name === "xai")?.available) {
        return "xai"
      }
    }

    // Use Groq for fast responses and simple tasks
    if (message.includes("quick") || message.includes("fast") || message.includes("simple")) {
      if (this.config.providers.find((p) => p.name === "groq")?.available) {
        return "groq"
      }
    }

    // Default to best available provider
    return this.config.defaultProvider
  }

  private async executeToolCall(toolCall: ToolCall, agentConfig: AgentConfig): Promise<string> {
    const tool = agentConfig.tools.find((t) => t.name === toolCall.name)
    if (!tool) {
      return `Tool ${toolCall.name} not found for agent ${agentConfig.name}`
    }

    try {
      // Simulate tool execution based on tool name
      switch (toolCall.name) {
        case "create_manifestation_plan":
          return this.createManifestationPlan(toolCall.parameters)
        case "generate_affirmations":
          return this.generateAffirmations(toolCall.parameters)
        case "create_excellence_plan":
          return this.createExcellencePlan(toolCall.parameters)
        case "habit_tracker_setup":
          return this.setupHabitTracker(toolCall.parameters)
        case "property_lookup":
          return this.lookupProperty(toolCall.parameters)
        case "calculate_surplus":
          return this.calculateSurplus(toolCall.parameters)
        case "generate_claim_documents":
          return this.generateClaimDocuments(toolCall.parameters)
        case "analyze_credit_report":
          return this.analyzeCreditReport(toolCall.parameters)
        case "generate_dispute_letter":
          return this.generateDisputeLetter(toolCall.parameters)
        case "create_credit_improvement_plan":
          return this.createCreditImprovementPlan(toolCall.parameters)
        case "create_collection_strategy":
          return this.createCollectionStrategy(toolCall.parameters)
        case "compliance_check":
          return this.checkCompliance(toolCall.parameters)
        case "generate_collection_letter":
          return this.generateCollectionLetter(toolCall.parameters)
        case "search_contracts":
          return this.searchContracts(toolCall.parameters)
        case "analyze_rfp":
          return this.analyzeRFP(toolCall.parameters)
        case "generate_proposal_outline":
          return this.generateProposalOutline(toolCall.parameters)
        default:
          return `Tool ${toolCall.name} execution not implemented`
      }
    } catch (error) {
      console.error(`Tool execution error for ${toolCall.name}:`, error)
      return `Error executing tool ${toolCall.name}: ${error instanceof Error ? error.message : "Unknown error"}`
    }
  }

  // Tool implementation methods (keeping existing implementations)
  private createManifestationPlan(params: any): string {
    const { goal, timeframe, current_situation } = params
    return `🌟 MANIFESTATION PLAN FOR: ${goal}

⏰ TIMEFRAME: ${timeframe}
📍 CURRENT SITUATION: ${current_situation || "Starting fresh"}

🎯 MANIFESTATION STEPS:
1. CLARIFY YOUR VISION
   • Write your goal in present tense as if already achieved
   • Be specific about what success looks like
   • Include emotional feelings of achievement

2. CREATE VISUAL ANCHORS
   • Design a vision board with powerful images
   • Place it where you'll see it daily
   • Add new elements as your vision expands

3. DAILY VISUALIZATION PRACTICE
   • 10-15 minutes of focused visualization
   • Engage all 5 senses in your mental imagery
   • Feel the emotions of already having achieved your goal

💫 DAILY AFFIRMATIONS:
• "I am worthy of achieving ${goal}"
• "I attract opportunities that align with my highest vision"
• "I take inspired action towards my dreams every day"
• "I trust in perfect timing and divine orchestration"`
  }

  private generateAffirmations(params: any): string {
    const { goal_area, current_blocks } = params
    const affirmations = {
      career: [
        "I am confident and capable in all my professional endeavors",
        "I attract opportunities that perfectly align with my skills and passions",
        "I deserve success, recognition, and abundant compensation for my work",
        "I am constantly growing, learning, and expanding my professional abilities",
      ],
      relationships: [
        "I attract loving, supportive, and authentic relationships into my life",
        "I communicate with clarity, compassion, and understanding",
        "I am worthy of deep love, respect, and genuine connection",
        "I create and maintain healthy boundaries in all my relationships",
      ],
      health: [
        "My body is strong, healthy, and radiating with vibrant energy",
        "I make choices that nourish and support my physical well-being",
        "I listen to my body's wisdom and give it exactly what it needs",
        "I am grateful for my body and treat it with love and respect",
      ],
      financial: [
        "I am worthy of financial abundance and unlimited prosperity",
        "Money flows to me easily, effortlessly, and from multiple sources",
        "I make wise financial decisions that multiply my wealth",
        "I am grateful for all the abundance that surrounds me daily",
      ],
    }

    const selectedAffirmations = affirmations[goal_area as keyof typeof affirmations] || affirmations.career

    return `✨ PERSONALIZED AFFIRMATIONS FOR ${goal_area.toUpperCase()}:

🎯 DAILY POWER STATEMENTS:
${selectedAffirmations.map((affirmation, index) => `${index + 1}. ${affirmation}`).join("\n")}

${current_blocks ? `\n🚫 RELEASING CURRENT BLOCKS: "${current_blocks}"\n• "I release all limiting beliefs that no longer serve my highest good"\n• "I am open to new possibilities and unlimited potential"` : ""}`
  }

  private createExcellencePlan(params: any): string {
    const { focus_area, current_level, target_level, timeline } = params
    return `🏆 EXCELLENCE MASTERY PLAN FOR ${focus_area.toUpperCase()}

📊 ASSESSMENT:
Current Level: ${current_level}
Target Level: ${target_level}
Timeline: ${timeline || "90 days"}

🎯 PHASE 1: FOUNDATION BUILDING (Weeks 1-2)
□ Complete comprehensive skill assessment
□ Identify specific gaps between current and target level
□ Set SMART goals with measurable milestones
□ Gather essential resources, tools, and learning materials

🚀 PHASE 2: INTENSIVE SKILL DEVELOPMENT (Weeks 3-8)
□ Practice daily for minimum 1-2 hours with focused attention
□ Implement deliberate practice techniques for rapid improvement
□ Seek weekly feedback from mentors, peers, or experts
□ Track progress with detailed logs and performance metrics

🌟 PHASE 3: MASTERY & OPTIMIZATION (Weeks 9-12)
□ Focus on advanced techniques and nuanced skills
□ Teach others to reinforce and deepen your own learning
□ Seek challenging projects that push your boundaries
□ Prepare for next level of excellence and set new goals`
  }

  private setupHabitTracker(params: any): string {
    const { habits, frequency } = params
    return `📊 HABIT TRACKER SYSTEM SETUP

🎯 HABITS TO TRACK:
${habits.map((habit: string, index: number) => `${index + 1}. ${habit}`).join("\n")}

⏰ TRACKING FREQUENCY: ${frequency || "Daily"}

🏆 SUCCESS OPTIMIZATION TIPS:
• Start with only 1-3 habits maximum
• Make habits ridiculously small and easy
• Focus on consistency over intensity
• Track completion immediately after doing the habit
• Celebrate small wins and streak milestones`
  }

  private lookupProperty(params: any): string {
    const { address, county, state } = params
    return `🏠 PROPERTY RESEARCH REPORT
Address: ${address}
County: ${county}
State: ${state}

⚠️ IMPORTANT NOTICE: This is a simulated lookup for demonstration. Always verify information through official sources.

🔍 RECOMMENDED RESEARCH STEPS:
1. Check county tax assessor website
2. Search public records for tax sale information
3. Verify property ownership history
4. Calculate potential surplus funds
5. Review legal requirements for claims`
  }

  private calculateSurplus(params: any): string {
    const { sale_amount, owed_amount, property_value } = params
    const surplus = sale_amount - owed_amount
    const roi = property_value ? ((surplus / property_value) * 100).toFixed(2) : "N/A"

    return `💰 SURPLUS FUND CALCULATION REPORT

📊 FINANCIAL BREAKDOWN:
Tax Sale Amount: $${sale_amount.toLocaleString()}
Total Amount Owed: $${owed_amount.toLocaleString()}
Calculated Surplus: $${surplus.toLocaleString()}
${property_value ? `Property Value: $${property_value.toLocaleString()}` : ""}
${roi !== "N/A" ? `Return on Investment: ${roi}%` : ""}

${surplus > 0 ? `✅ POSITIVE SURPLUS OPPORTUNITY\n💎 Surplus Available: $${surplus.toLocaleString()}` : `❌ NO SURPLUS AVAILABLE`}`
  }

  private generateClaimDocuments(params: any): string {
    const { claim_type, property_info, claimant_info } = params
    return `📋 SURPLUS FUND CLAIM DOCUMENTATION PACKAGE
Claim Type: ${claim_type.toUpperCase()}

✅ REQUIRED DOCUMENTS CHECKLIST:
□ Completed claim form
□ Proof of identity (driver's license, passport)
□ Proof of interest in property
${claim_type === "owner" ? "□ Property deed or title" : ""}
${claim_type === "heir" ? "□ Death certificate\n□ Probate documents" : ""}
□ Notarized affidavit
□ Supporting documentation`
  }

  private analyzeCreditReport(params: any): string {
    const { credit_score, negative_items, credit_utilization, payment_history } = params

    let analysis = `📊 COMPREHENSIVE CREDIT REPORT ANALYSIS

🎯 CURRENT CREDIT SCORE: ${credit_score}
${credit_score >= 800 ? "🌟 EXCEPTIONAL" : credit_score >= 740 ? "✅ VERY GOOD" : credit_score >= 670 ? "👍 GOOD" : credit_score >= 580 ? "⚠️ FAIR" : "❌ POOR"} CREDIT

💳 CREDIT UTILIZATION: ${credit_utilization || "Not provided"}%
📅 PAYMENT HISTORY: ${payment_history || "Not provided"}

`

    if (negative_items && negative_items.length > 0) {
      analysis += `🚨 NEGATIVE ITEMS IDENTIFIED:\n${negative_items.map((item: string, index: number) => `${index + 1}. ${item}`).join("\n")}\n\n`
    }

    analysis += `🚀 IMPROVEMENT RECOMMENDATIONS:
${credit_utilization && credit_utilization > 30 ? "• Reduce credit utilization below 30%" : ""}
${negative_items && negative_items.length > 0 ? "• Dispute inaccurate negative items" : ""}
• Make all payments on time
• Keep old accounts open
• Consider becoming an authorized user`

    return analysis
  }

  private generateDisputeLetter(params: any): string {
    const { dispute_type, account_info, reason } = params
    return `📝 PROFESSIONAL CREDIT DISPUTE LETTER

[Your Name]
[Your Address]
[Date]

[Credit Bureau Name]

Re: Dispute of ${dispute_type} Information

Dear Sir/Madam,

I am writing to dispute the following information on my credit report:

Account Information: ${JSON.stringify(account_info)}
Dispute Type: ${dispute_type}
Reason: ${reason}

This item is ${dispute_type} because ${reason}. Please investigate and correct this information.

Sincerely,
[Your Signature]

Note: Send via certified mail with return receipt requested.`
  }

  private createCreditImprovementPlan(params: any): string {
    const { current_score, target_score, timeline, major_issues } = params
    const scoreDiff = target_score - current_score

    return `🎯 COMPREHENSIVE CREDIT IMPROVEMENT PLAN

📊 IMPROVEMENT GOALS:
Current Score: ${current_score}
Target Score: ${target_score}
Score Increase Needed: ${scoreDiff} points
Timeline: ${timeline || "6-12 months"}

${major_issues && major_issues.length > 0 ? `🚨 MAJOR ISSUES:\n${major_issues.map((issue: string, index: number) => `${index + 1}. ${issue}`).join("\n")}\n` : ""}

📅 ACTION PLAN:
Month 1-2: Foundation
• Obtain all three credit reports
• Dispute inaccurate information
• Reduce credit utilization below 30%

Month 3-4: Optimization  
• Pay down high-balance cards
• Make all payments on time
• Consider balance transfers

Month 5-6: Maintenance
• Monitor reports monthly
• Maintain low utilization
• Avoid new credit applications`
  }

  private createCollectionStrategy(params: any): string {
    const { debt_amount, debt_age, debtor_situation, previous_attempts } = params

    return `💼 STRATEGIC DEBT COLLECTION PLAN

📊 DEBT PROFILE:
Amount: $${debt_amount.toLocaleString()}
Age: ${debt_age}
Debtor Situation: ${debtor_situation || "Unknown"}

${previous_attempts && previous_attempts.length > 0 ? `Previous Attempts:\n${previous_attempts.map((attempt: string, index: number) => `${index + 1}. ${attempt}`).join("\n")}\n` : ""}

🎯 RECOMMENDED STRATEGY:
${debt_amount < 1000 ? "Small Claims Court" : debt_amount < 10000 ? "Payment Plan Negotiation" : "Professional Collection"}

Phase 1: Initial Contact (Days 1-7)
• Send formal demand letter
• Attempt phone contact
• Document all communications

Phase 2: Negotiation (Days 8-30)
• Offer payment plan options
• Consider settlement if appropriate
• Follow FDCPA guidelines`
  }

  private checkCompliance(params: any): string {
    const { collection_method, communication_type, timing } = params

    return `⚖️ FDCPA COMPLIANCE CHECK

Collection Method: ${collection_method}
Communication Type: ${communication_type || "Not specified"}
Timing: ${timing || "Not specified"}

✅ KEY REQUIREMENTS:
• No contact before 8 AM or after 9 PM
• Must identify as debt collector
• Provide validation notice
• No harassment or abuse
• Honor cease and desist requests

📋 RECOMMENDATIONS:
• Document all communications
• Use compliant scripts
• Respect time restrictions
• Maintain detailed records`
  }

  private generateCollectionLetter(params: any): string {
    const { letter_type, debt_info, debtor_info } = params

    return `📄 COLLECTION LETTER - ${letter_type.toUpperCase()}

[Date]

${debtor_info?.name || "[DEBTOR_NAME]"}
${debtor_info?.address || "[ADDRESS]"}

Re: Account ${debt_info?.account || "[ACCOUNT]"} - $${debt_info?.amount || "[AMOUNT]"}

Dear ${debtor_info?.name || "[DEBTOR_NAME]"},

This is an attempt to collect a debt. Any information obtained will be used for that purpose.

${letter_type === "initial" ? `You owe $${debt_info?.amount || "[AMOUNT]"} to [CREDITOR]. Unless you dispute this debt within 30 days, we will assume it is valid.` : ""}

${letter_type === "follow_up" ? `We have not received payment on your account. Please contact us immediately to resolve this matter.` : ""}

${letter_type === "final" ? `FINAL NOTICE: This is your last opportunity to resolve this debt before we pursue other collection remedies.` : ""}

Please contact us at [PHONE] to arrange payment.

Sincerely,
[COLLECTOR_NAME]

This communication is from a debt collector.`
  }

  private searchContracts(params: any): string {
    const { keywords, agency, contract_value, location } = params

    return `🔍 GOVERNMENT CONTRACT SEARCH

📊 SEARCH PARAMETERS:
Keywords: ${keywords.join(", ")}
${agency ? `Agency: ${agency}` : ""}
${contract_value ? `Value: ${contract_value}` : ""}
${location ? `Location: ${location}` : ""}

🎯 RECOMMENDED PLATFORMS:
1. SAM.gov - Primary federal platform
2. GSA Schedules - Pre-negotiated contracts
3. Agency-specific portals
4. State/local procurement sites

📋 NEXT STEPS:
1. Register in SAM.gov
2. Set up automated alerts
3. Research past awards
4. Build relationships with contracting officers

Note: Use official platforms for actual opportunities.`
  }

  private analyzeRFP(params: any): string {
    const { rfp_text, company_capabilities, budget_range } = params

    return `📋 RFP ANALYSIS & STRATEGY

🎯 RFP OVERVIEW: ${rfp_text.substring(0, 200)}...

${company_capabilities && company_capabilities.length > 0 ? `🏢 CAPABILITIES:\n${company_capabilities.map((cap: string, index: number) => `• ${cap}`).join("\n")}\n` : ""}

${budget_range ? `💰 BUDGET: ${budget_range}\n` : ""}

📊 ANALYSIS:
• Identify mandatory vs. desirable requirements
• Assess technical feasibility
• Evaluate competitive landscape
• Determine win probability

🎯 RESPONSE STRATEGY:
1. Compliance Matrix - Map requirements to capabilities
2. Technical Approach - Develop innovative solutions
3. Management Plan - Define project organization
4. Past Performance - Select relevant examples

RECOMMENDATION: ${company_capabilities && company_capabilities.length >= 3 ? "PURSUE - Good capability match" : "EVALUATE - May need partnerships"}`
  }

  private generateProposalOutline(params: any): string {
    const { rfp_requirements, proposal_type, page_limit } = params

    return `📋 PROPOSAL OUTLINE - ${proposal_type.toUpperCase()}

Page Limit: ${page_limit || "Not specified"}

${
  proposal_type === "technical" || proposal_type === "combined"
    ? `
TECHNICAL VOLUME:
1. Executive Summary (1-2 pages)
2. Understanding of Requirements (2-3 pages)
3. Technical Approach (5-8 pages)
   ${rfp_requirements.map((req: string) => `   • ${req}`).join("\n   ")}
4. Management Plan (3-4 pages)
5. Personnel Qualifications (2-3 pages)
6. Past Performance (3-4 pages)
`
    : ""
}

${
  proposal_type === "cost" || proposal_type === "combined"
    ? `
COST VOLUME:
1. Cost Summary (1 page)
2. Direct Labor (1-2 pages)
3. Other Direct Costs (1 page)
4. Indirect Costs (1 page)
5. Fee/Profit (1 page)
`
    : ""
}

🎯 SUCCESS FACTORS:
• Address all evaluation criteria
• Demonstrate clear understanding
• Provide innovative solutions
• Show compelling past performance`
  }

  async generateResponse(messages: ChatMessage[], stream = false): Promise<AIResponse> {
    const providers = [this.config.defaultProvider, this.config.fallbackProvider, "openrouter", "mock"]

    for (const providerName of providers) {
      if (providerName === "mock") {
        return {
          content:
            "I apologize, but all AI providers are currently unavailable. This is a fallback response. Please check your API key configuration and try again later.",
          provider: "mock",
          model: "fallback",
          usage: { promptTokens: 0, completionTokens: 0, totalTokens: 0 },
        }
      }

      try {
        const providerConfig = this.config.providers.find((p) => p.name === providerName)
        if (!providerConfig?.available || !providerConfig?.enabled) {
          continue
        }

        if (providerName === "openrouter") {
          if (!this.openRouterClient) continue

          const response = await this.openRouterClient.chat.completions.create({
            model: "meta-llama/llama-3.3-70b-instruct",
            messages: messages.map((msg) => ({
              role: msg.role,
              content: msg.content,
            })),
            max_tokens: 2000,
            temperature: 0.7,
          })

          return {
            content: response.choices[0]?.message?.content || "No response generated",
            provider: "openrouter",
            model: "meta-llama/llama-3.3-70b-instruct",
            usage: {
              promptTokens: response.usage?.prompt_tokens || 0,
              completionTokens: response.usage?.completion_tokens || 0,
              totalTokens: response.usage?.total_tokens || 0,
            },
          }
        }

        const model = this.getModel(providerName)

        if (stream) {
          const result = await streamText({
            model,
            messages: messages,
          })

          return {
            content: await result.text,
            provider: providerName,
            model: model.modelId || "unknown",
            usage: result.usage,
          }
        } else {
          const result = await generateText({
            model,
            messages: messages,
          })

          return {
            content: result.text,
            provider: providerName,
            model: model.modelId || "unknown",
            usage: result.usage,
          }
        }
      } catch (error) {
        console.error(`Provider ${providerName} failed:`, error)
        continue
      }
    }

    throw new Error("All AI providers failed")
  }

  getStatus() {
    return {
      providers: this.config.providers,
      hasAnyProvider: this.config.providers.some((p) => p.available && p.enabled),
      defaultProvider: this.config.defaultProvider,
      fallbackProvider: this.config.fallbackProvider,
      openRouterProvider: this.config.openRouterProvider,
      validation: this.envValidation,
    }
  }

  getAvailableProviders(): AIProvider[] {
    return this.config.providers.filter((p) => p.available && p.enabled)
  }

  getProviderStatus(): Record<string, boolean> {
    return this.config.providers.reduce(
      (acc, provider) => {
        acc[provider.name] = provider.available && provider.enabled
        return acc
      },
      {} as Record<string, boolean>,
    )
  }
}

// Export singleton instance
export const aiRouter = new AIRouter()

// Export utility functions
export async function generateAIResponse(
  agentId: string,
  messages: ChatMessage[],
  stream = false,
): Promise<AIResponse> {
  return aiRouter.generateResponse(messages, stream)
}

export function getAvailableAIProviders(): AIProvider[] {
  return aiRouter.getAvailableProviders()
}

export function getAIProviderStatus(): Record<string, boolean> {
  return aiRouter.getProviderStatus()
}

export default aiRouter
