import { generateText, streamText } from "ai"
import { openai } from "@ai-sdk/openai"
import { xai } from "@ai-sdk/xai"
import { groq } from "@ai-sdk/groq"
import { getAgentById, type AgentConfig } from "./agents.config"

export interface AIProvider {
  name: string
  models: string[]
  available: boolean
}

export interface AIRouterConfig {
  providers: AIProvider[]
  defaultProvider: string
  fallbackProvider: string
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

  constructor() {
    this.config = {
      providers: [
        {
          name: "openai",
          models: ["gpt-4", "gpt-4-turbo", "gpt-3.5-turbo"],
          available: !!process.env.OPENAI_API_KEY,
        },
        {
          name: "xai",
          models: ["grok-3", "grok-2"],
          available: !!process.env.XAI_API_KEY,
        },
        {
          name: "groq",
          models: ["llama-3.1-70b-versatile", "mixtral-8x7b-32768"],
          available: !!process.env.GROQ_API_KEY,
        },
      ],
      defaultProvider: "openai",
      fallbackProvider: "groq",
    }

    this.providers = new Map([
      ["openai", openai],
      ["xai", xai],
      ["groq", groq],
    ])
  }

  private getProvider(providerName: string) {
    const provider = this.providers.get(providerName)
    if (!provider) {
      throw new Error(`Provider ${providerName} not found`)
    }
    return provider
  }

  private getModel(providerName: string, modelName?: string) {
    const provider = this.getProvider(providerName)
    const providerConfig = this.config.providers.find((p) => p.name === providerName)

    if (!providerConfig?.available) {
      throw new Error(`Provider ${providerName} not available`)
    }

    // Use provided model or default for provider
    let model = modelName
    if (!model) {
      switch (providerName) {
        case "openai":
          model = "gpt-4"
          break
        case "xai":
          model = "grok-3"
          break
        case "groq":
          model = "llama-3.1-70b-versatile"
          break
        default:
          model = "gpt-4"
      }
    }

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

    // Default to OpenAI for complex tasks
    if (this.config.providers.find((p) => p.name === "openai")?.available) {
      return "openai"
    }

    // Fallback to any available provider
    const availableProvider = this.config.providers.find((p) => p.available)
    if (availableProvider) {
      return availableProvider.name
    }

    throw new Error("No AI providers available")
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

  // Tool implementation methods
  private createManifestationPlan(params: any): string {
    const { goal, timeframe, current_situation } = params
    return `Manifestation Plan for: ${goal}

Timeframe: ${timeframe}
Current Situation: ${current_situation || "Starting fresh"}

Steps:
1. Clarify your vision and write it down in detail
2. Create a vision board with images representing your goal
3. Practice daily visualization for 10-15 minutes
4. Set weekly milestones to track progress
5. Take inspired action when opportunities arise
6. Practice gratitude daily for what you already have
7. Release attachment to the outcome and trust the process

Daily Affirmations:
- I am worthy of achieving ${goal}
- I attract opportunities that align with my vision
- I take inspired action towards my dreams
- I trust in perfect timing`
  }

  private generateAffirmations(params: any): string {
    const { goal_area, current_blocks } = params
    const affirmations = {
      career: [
        "I am confident and capable in my professional abilities",
        "I attract opportunities that align with my skills and passions",
        "I deserve success and recognition for my hard work",
        "I am constantly growing and improving in my career",
      ],
      relationships: [
        "I attract loving and supportive relationships into my life",
        "I communicate clearly and compassionately with others",
        "I am worthy of love and respect",
        "I create healthy boundaries in all my relationships",
      ],
      health: [
        "My body is strong, healthy, and full of energy",
        "I make choices that support my physical and mental well-being",
        "I listen to my body and give it what it needs",
        "I am grateful for my body and treat it with respect",
      ],
      financial: [
        "I am worthy of financial abundance and prosperity",
        "Money flows to me easily and effortlessly",
        "I make wise financial decisions that support my goals",
        "I am grateful for all the abundance in my life",
      ],
    }

    const selectedAffirmations = affirmations[goal_area as keyof typeof affirmations] || affirmations.career

    return `Personalized Affirmations for ${goal_area}:

${selectedAffirmations.map((affirmation, index) => `${index + 1}. ${affirmation}`).join("\n")}

${current_blocks ? `\nTo overcome current blocks (${current_blocks}), also repeat:\n- I release all limiting beliefs that no longer serve me\n- I am open to new possibilities and opportunities\n- I trust in my ability to overcome any challenge` : ""}`
  }

  private createExcellencePlan(params: any): string {
    const { focus_area, current_level, target_level, timeline } = params
    return `Excellence Plan for ${focus_area}

Current Level: ${current_level}
Target Level: ${target_level}
Timeline: ${timeline || "90 days"}

Phase 1: Foundation (Weeks 1-2)
- Assess current skills and identify gaps
- Set specific, measurable goals
- Create a learning schedule
- Gather necessary resources and tools

Phase 2: Skill Building (Weeks 3-8)
- Practice daily for at least 1 hour
- Seek feedback from mentors or experts
- Track progress weekly
- Adjust approach based on results

Phase 3: Mastery (Weeks 9-12)
- Focus on advanced techniques
- Teach others to reinforce learning
- Seek challenging projects or opportunities
- Prepare for next level of excellence

Success Metrics:
- Weekly skill assessments
- Feedback from peers/mentors
- Completion of milestone projects
- Confidence level (1-10 scale)`
  }

  private setupHabitTracker(params: any): string {
    const { habits, frequency } = params
    return `Habit Tracker Setup

Habits to Track:
${habits.map((habit: string, index: number) => `${index + 1}. ${habit}`).join("\n")}

Tracking Frequency: ${frequency || "Daily"}

Recommended Tracking Method:
- Use a simple checklist or app
- Track at the same time each day
- Celebrate small wins
- Review weekly progress
- Adjust habits as needed

Success Tips:
- Start with 1-3 habits maximum
- Make habits specific and measurable
- Stack new habits with existing routines
- Focus on consistency over perfection
- Reward yourself for milestone achievements`
  }

  private lookupProperty(params: any): string {
    const { address, county, state } = params
    return `Property Lookup Results for ${address}, ${county}, ${state}

Note: This is a simulated lookup. In a real implementation, this would connect to property databases.

Suggested Research Steps:
1. Check county tax assessor website
2. Search public records for tax sale information
3. Verify property ownership history
4. Calculate potential surplus funds
5. Review legal requirements for claims

Recommended Databases:
- County Clerk Records
- Tax Assessor Database
- Court Records
- Property Deed Records

Next Steps:
- Verify all information through official sources
- Calculate exact surplus amount
- Prepare claim documentation`
  }

  private calculateSurplus(params: any): string {
    const { sale_amount, owed_amount, property_value } = params
    const surplus = sale_amount - owed_amount
    const roi = property_value ? ((surplus / property_value) * 100).toFixed(2) : "N/A"

    return `Surplus Fund Calculation

Sale Amount: $${sale_amount.toLocaleString()}
Amount Owed: $${owed_amount.toLocaleString()}
Potential Surplus: $${surplus.toLocaleString()}
${property_value ? `Property Value: $${property_value.toLocaleString()}` : ""}
${roi !== "N/A" ? `ROI: ${roi}%` : ""}

Analysis:
${surplus > 0 ? `✅ Positive surplus of $${surplus.toLocaleString()} available` : "❌ No surplus available"}
${surplus > 5000 ? "💰 High-value opportunity" : surplus > 1000 ? "💵 Moderate opportunity" : "💸 Low-value opportunity"}

Next Steps:
${surplus > 0 ? "1. Verify calculations with official records\n2. Research claim requirements\n3. Prepare documentation\n4. File claim within deadline" : "1. Look for other properties\n2. Verify all calculations\n3. Consider other opportunities"}`
  }

  private generateClaimDocuments(params: any): string {
    const { claim_type, property_info, claimant_info } = params
    return `Surplus Fund Claim Documents for ${claim_type}

Required Documents Checklist:
□ Completed claim form
□ Proof of identity (driver's license, passport)
□ Proof of interest in property
${claim_type === "owner" ? "□ Property deed or title" : ""}
${claim_type === "heir" ? "□ Death certificate\n□ Probate documents\n□ Proof of inheritance" : ""}
${claim_type === "lienholder" ? "□ Lien documentation\n□ Proof of lien priority" : ""}
□ Notarized affidavit
□ Supporting documentation

Important Notes:
- All documents must be notarized
- Submit within statutory deadline
- Keep copies of all submissions
- Follow up on claim status regularly

Recommended Next Steps:
1. Gather all required documents
2. Have documents notarized
3. Submit claim with tracking
4. Monitor claim status`
  }

  private analyzeCreditReport(params: any): string {
    const { credit_score, negative_items, credit_utilization, payment_history } = params

    let analysis = `Credit Report Analysis

Current Credit Score: ${credit_score}
Credit Utilization: ${credit_utilization || "Not provided"}%
Payment History: ${payment_history || "Not provided"}

Score Range Analysis:
${credit_score >= 800 ? "🌟 Excellent Credit" : credit_score >= 740 ? "✅ Very Good Credit" : credit_score >= 670 ? "👍 Good Credit" : credit_score >= 580 ? "⚠️ Fair Credit" : "❌ Poor Credit"}

`

    if (negative_items && negative_items.length > 0) {
      analysis += `Negative Items Found:\n${negative_items.map((item: string, index: number) => `${index + 1}. ${item}`).join("\n")}\n\n`
    }

    analysis += `Improvement Recommendations:
${credit_utilization && credit_utilization > 30 ? "• Reduce credit utilization below 30%" : ""}
${credit_utilization && credit_utilization > 10 ? "• Aim for utilization below 10% for optimal scores" : ""}
${negative_items && negative_items.length > 0 ? "• Dispute inaccurate negative items" : ""}
• Make all payments on time
• Keep old accounts open
• Avoid new credit inquiries
• Consider becoming an authorized user`

    return analysis
  }

  private generateDisputeLetter(params: any): string {
    const { dispute_type, account_info, reason } = params
    return `Credit Dispute Letter Template

[Your Name]
[Your Address]
[City, State, ZIP]
[Date]

[Credit Bureau Name]
[Address]

Re: Dispute of ${dispute_type} Information

Dear Sir/Madam,

I am writing to dispute the following information on my credit report:

Account Information: ${JSON.stringify(account_info)}
Dispute Type: ${dispute_type}
Reason for Dispute: ${reason}

This item is ${dispute_type} because ${reason}. I am requesting that this item be removed or corrected.

Enclosed are copies of supporting documents. Please investigate this matter and correct the information as soon as possible.

Sincerely,
[Your Signature]
[Your Printed Name]

Enclosures: Supporting documentation

Note: Send via certified mail with return receipt requested.`
  }

  private createCreditImprovementPlan(params: any): string {
    const { current_score, target_score, timeline, major_issues } = params
    const scoreDiff = target_score - current_score

    return `Credit Improvement Plan

Current Score: ${current_score}
Target Score: ${target_score}
Timeline: ${timeline || "6-12 months"}
Score Increase Needed: ${scoreDiff} points

${major_issues && major_issues.length > 0 ? `Major Issues to Address:\n${major_issues.map((issue: string, index: number) => `${index + 1}. ${issue}`).join("\n")}\n` : ""}

Action Plan:
Month 1-2: Foundation
• Obtain all three credit reports
• Dispute any inaccurate information
• Set up payment reminders
• Reduce credit utilization below 30%

Month 3-4: Optimization
• Pay down high-balance cards
• Keep utilization below 10%
• Make all payments on time
• Consider balance transfers if beneficial

Month 5-6: Maintenance
• Monitor credit reports monthly
• Continue low utilization
• Avoid new credit applications
• Consider credit limit increases

Expected Timeline:
${scoreDiff <= 50 ? "3-6 months with consistent effort" : scoreDiff <= 100 ? "6-12 months with dedicated work" : "12+ months for significant improvement"}`
  }

  private createCollectionStrategy(params: any): string {
    const { debt_amount, debt_age, debtor_situation, previous_attempts } = params

    return `Collection Strategy

Debt Details:
Amount: $${debt_amount.toLocaleString()}
Age: ${debt_age}
Debtor Situation: ${debtor_situation || "Unknown"}

${previous_attempts && previous_attempts.length > 0 ? `Previous Attempts:\n${previous_attempts.map((attempt: string, index: number) => `${index + 1}. ${attempt}`).join("\n")}\n` : ""}

Recommended Strategy:
${debt_amount < 1000 ? "Small Claims Court or Settlement" : debt_amount < 10000 ? "Negotiated Payment Plan" : "Professional Collection or Legal Action"}

Phase 1: Initial Contact (Days 1-7)
• Send formal demand letter
• Attempt phone contact
• Verify debtor information
• Document all communications

Phase 2: Negotiation (Days 8-30)
• Offer payment plan options
• Consider settlement if appropriate
• Maintain professional tone
• Follow FDCPA guidelines

Phase 3: Escalation (Days 31+)
${debt_amount > 5000 ? "• Consider legal action\n• Engage collection attorney\n• File court proceedings if necessary" : "• Final demand notice\n• Consider write-off\n• Report to credit bureaus"}

Success Probability: ${debt_age.includes("recent") || debt_age.includes("new") ? "High (70-80%)" : debt_age.includes("old") || debt_age.includes("year") ? "Medium (40-60%)" : "Low (20-40%)"}`
  }

  private checkCompliance(params: any): string {
    const { collection_method, communication_type, timing } = params

    return `FDCPA Compliance Check

Collection Method: ${collection_method}
Communication Type: ${communication_type || "Not specified"}
Timing: ${timing || "Not specified"}

Compliance Status: ✅ Review Required

Key FDCPA Requirements:
• No contact before 8 AM or after 9 PM
• No contact at work if prohibited
• Must identify as debt collector
• Must provide validation notice
• No harassment or abuse
• No false or misleading statements
• Honor cease and desist requests

${communication_type === "phone" ? "Phone Call Guidelines:\n• Identify yourself and company\n• State purpose of call\n• Provide validation notice\n• Respect time restrictions" : ""}

${communication_type === "letter" ? "Letter Requirements:\n• Include validation notice\n• Use proper language\n• Avoid threatening language\n• Include required disclosures" : ""}

Recommendations:
• Document all communications
• Train staff on FDCPA requirements
• Use compliant scripts and templates
• Maintain detailed records
• Review state-specific laws`
  }

  private generateCollectionLetter(params: any): string {
    const { letter_type, debt_info, debtor_info } = params

    return `${letter_type.toUpperCase()} Collection Letter Template

[Date]

[Debtor Name]
[Debtor Address]

Re: Account Number: ${debt_info?.account || "[ACCOUNT_NUMBER]"}
    Amount Due: $${debt_info?.amount || "[AMOUNT]"}

Dear ${debtor_info?.name || "[DEBTOR_NAME]"},

${
  letter_type === "initial"
    ? `This is an attempt to collect a debt. Any information obtained will be used for that purpose.

You owe $${debt_info?.amount || "[AMOUNT]"} to [CREDITOR_NAME]. This debt was incurred on [DATE] for [DESCRIPTION].

Unless you notify this office within 30 days after receiving this notice that you dispute the validity of this debt, this office will assume this debt is valid.`
    : letter_type === "follow-up"
      ? `This is a follow-up notice regarding your outstanding debt of $${debt_info?.amount || "[AMOUNT]"}.

We have not received payment or heard from you regarding this matter. Please contact us immediately to resolve this account.`
      : `FINAL NOTICE - IMMEDIATE ACTION REQUIRED

This is your final opportunity to resolve this debt before we pursue other collection remedies available to us, which may include legal action.

Amount Due: $${debt_info?.amount || "[AMOUNT]"}
Account: ${debt_info?.account || "[ACCOUNT_NUMBER]"}`
}

Please remit payment immediately or contact us at [PHONE] to discuss payment arrangements.

Sincerely,
[COLLECTOR_NAME]
[COMPANY_NAME]

This communication is from a debt collector.`
  }

  private searchContracts(params: any): string {
    const { keywords, agency, contract_value, location } = params

    return `Government Contract Search Results

Search Parameters:
Keywords: ${keywords.join(", ")}
${agency ? `Agency: ${agency}` : ""}
${contract_value ? `Contract Value: ${contract_value}` : ""}
${location ? `Location: ${location}` : ""}

Recommended Search Platforms:
1. SAM.gov (System for Award Management)
2. FedBizOpps (Federal Business Opportunities)
3. GSA Schedules
4. State and local procurement portals

Search Strategy:
• Use specific NAICS codes
• Set up automated alerts
• Monitor regularly for new postings
• Review past awards for insights

Next Steps:
1. Register in SAM.gov if not already done
2. Obtain necessary certifications
3. Build relationships with contracting officers
4. Prepare capability statements
5. Monitor solicitation calendars

Note: This is a simulated search. Use official government platforms for actual contract opportunities.`
  }

  private analyzeRFP(params: any): string {
    const { rfp_text, company_capabilities, budget_range } = params

    return `RFP Analysis and Response Strategy

RFP Overview: ${rfp_text.substring(0, 200)}...

${company_capabilities && company_capabilities.length > 0 ? `Company Capabilities:\n${company_capabilities.map((cap: string, index: number) => `• ${cap}`).join("\n")}\n` : ""}

${budget_range ? `Budget Range: ${budget_range}\n` : ""}

Key Analysis Points:
• Identify mandatory requirements vs. preferences
• Assess technical feasibility
• Evaluate competitive landscape
• Determine win probability

Response Strategy:
1. Compliance Matrix
   - Map each requirement to company capability
   - Identify gaps and mitigation strategies
   - Ensure all mandatory items are addressed

2. Technical Approach
   - Develop innovative solutions
   - Highlight unique differentiators
   - Address risk mitigation

3. Management Plan
   - Define project organization
   - Establish clear timelines
   - Identify key personnel

4. Past Performance
   - Select relevant project examples
   - Demonstrate successful outcomes
   - Include client references

Recommendation: ${company_capabilities && company_capabilities.length >= 3 ? "PURSUE - Good capability match" : "EVALUATE - May need partnerships or capability building"}`
  }

  private generateProposalOutline(params: any): string {
    const { rfp_requirements, proposal_type, page_limit } = params

    return `Proposal Outline - ${proposal_type.toUpperCase()}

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
7. Risk Management (1-2 pages)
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
6. Cost Narrative (2-3 pages)
`
    : ""
}

Key Success Factors:
• Address all evaluation criteria
• Demonstrate clear understanding
• Provide innovative solutions
• Show value proposition
• Include compelling past performance
• Maintain compliance throughout

Writing Tips:
• Use active voice
• Include graphics and charts
• Follow RFP format requirements
• Proofread thoroughly
• Submit early to avoid issues

Evaluation Criteria Alignment:
${rfp_requirements.map((req: string, index: number) => `${index + 1}. ${req} - Address in Section [X]`).join("\n")}

Timeline Recommendation:
• Week 1: Outline and research
• Week 2-3: Draft writing
• Week 4: Review and revisions
• Week 5: Final formatting and submission`
  }

  async generateResponse(agentId: string, messages: ChatMessage[], stream = false): Promise<AIResponse> {
    try {
      const agentConfig = getAgentById(agentId)
      if (!agentConfig) {
        throw new Error(`Agent ${agentId} not found`)
      }

      const userMessage = messages[messages.length - 1]?.content || ""
      const providerName = this.determineProvider(agentConfig, userMessage)
      const model = this.getModel(providerName)

      // Prepare messages with system prompt
      const systemMessage = {
        role: "system" as const,
        content: agentConfig.systemPrompt,
      }

      const conversationMessages = [systemMessage, ...messages]

      // Prepare tools if agent has them
      const tools =
        agentConfig.tools.length > 0
          ? {
              tools: agentConfig.tools.reduce(
                (acc, tool) => {
                  acc[tool.name] = {
                    description: tool.description,
                    parameters: tool.parameters,
                  }
                  return acc
                },
                {} as Record<string, any>,
              ),
            }
          : {}

      if (stream) {
        const result = await streamText({
          model,
          messages: conversationMessages,
          ...tools,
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
          messages: conversationMessages,
          ...tools,
        })

        // Handle tool calls if present
        let toolResults = ""
        if (result.toolCalls && result.toolCalls.length > 0) {
          for (const toolCall of result.toolCalls) {
            const toolResult = await this.executeToolCall(
              { name: toolCall.toolName, parameters: toolCall.args },
              agentConfig,
            )
            toolResults += `\n\nTool Result (${toolCall.toolName}):\n${toolResult}`
          }
        }

        return {
          content: result.text + toolResults,
          toolCalls: result.toolCalls?.map((tc) => ({
            name: tc.toolName,
            parameters: tc.args,
          })),
          provider: providerName,
          model: model.modelId || "unknown",
          usage: result.usage,
        }
      }
    } catch (error) {
      console.error("AI Router error:", error)

      // Try fallback provider
      try {
        const fallbackProvider = this.config.fallbackProvider
        const model = this.getModel(fallbackProvider)

        const result = await generateText({
          model,
          messages: [{ role: "user", content: messages[messages.length - 1]?.content || "Hello" }],
        })

        return {
          content: result.text,
          provider: fallbackProvider,
          model: model.modelId || "unknown",
          usage: result.usage,
        }
      } catch (fallbackError) {
        console.error("Fallback provider also failed:", fallbackError)
        throw new Error("All AI providers failed")
      }
    }
  }

  getAvailableProviders(): AIProvider[] {
    return this.config.providers.filter((p) => p.available)
  }

  getProviderStatus(): Record<string, boolean> {
    return this.config.providers.reduce(
      (acc, provider) => {
        acc[provider.name] = provider.available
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
  return aiRouter.generateResponse(agentId, messages, stream)
}

export function getAvailableAIProviders(): AIProvider[] {
  return aiRouter.getAvailableProviders()
}

export function getAIProviderStatus(): Record<string, boolean> {
  return aiRouter.getProviderStatus()
}

export default aiRouter
