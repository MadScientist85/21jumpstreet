import OpenAI from "openai"
import { getAgentById, getAgentTools } from "./agents.config"

// Environment validation
const isOpenAIConfigured = () => {
  return !!process.env.OPENAI_API_KEY
}

const isGroqConfigured = () => {
  return !!process.env.GROQ_API_KEY
}

const isXAIConfigured = () => {
  return !!process.env.XAI_API_KEY
}

// Initialize clients with fallbacks
const openai = isOpenAIConfigured()
  ? new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    })
  : null

const groq = isGroqConfigured()
  ? new OpenAI({
      apiKey: process.env.GROQ_API_KEY,
      baseURL: "https://api.groq.com/openai/v1",
    })
  : null

const xai = isXAIConfigured()
  ? new OpenAI({
      apiKey: process.env.XAI_API_KEY,
      baseURL: "https://api.x.ai/v1",
    })
  : null

export interface AIMessage {
  role: "system" | "user" | "assistant" | "function"
  content: string
  name?: string
  function_call?: {
    name: string
    arguments: string
  }
}

export interface AIResponse {
  content: string
  model: string
  provider: string
  function_call?: {
    name: string
    arguments: string
  }
  usage?: {
    prompt_tokens: number
    completion_tokens: number
    total_tokens: number
  }
}

export interface ToolCall {
  name: string
  arguments: Record<string, any>
  result?: any
}

export class AIRouter {
  private getAvailableProvider(preferredModel?: string): { client: OpenAI; name: string; model: string } | null {
    // If a specific model is requested, try to match it
    if (preferredModel) {
      if (preferredModel.includes("grok") && xai) {
        return { client: xai, name: "xai", model: "grok-beta" }
      }
      if (preferredModel.includes("llama") && groq) {
        return { client: groq, name: "groq", model: "llama-3.1-70b-versatile" }
      }
      if (preferredModel.includes("gpt") && openai) {
        return { client: openai, name: "openai", model: preferredModel }
      }
    }

    // Priority order: OpenAI -> xAI -> Groq
    if (openai) {
      return { client: openai, name: "openai", model: "gpt-4" }
    }

    if (xai) {
      return { client: xai, name: "xai", model: "grok-beta" }
    }

    if (groq) {
      return { client: groq, name: "groq", model: "llama-3.1-70b-versatile" }
    }

    return null
  }

  private async executeToolCall(toolCall: ToolCall, agentId?: string): Promise<any> {
    try {
      // Get agent tools if agent is specified
      const availableTools = agentId ? getAgentTools(agentId) : []
      const tool = availableTools.find((t) => t.name === toolCall.name)

      if (!tool) {
        return {
          error: `Tool '${toolCall.name}' not available for this agent`,
        }
      }

      // Execute tool based on its name
      switch (toolCall.name) {
        case "create_manifestation_plan":
          return this.createManifestationPlan(toolCall.arguments)
        case "generate_affirmations":
          return this.generateAffirmations(toolCall.arguments)
        case "create_excellence_plan":
          return this.createExcellencePlan(toolCall.arguments)
        case "habit_tracker_setup":
          return this.setupHabitTracker(toolCall.arguments)
        case "property_lookup":
          return this.lookupProperty(toolCall.arguments)
        case "calculate_surplus":
          return this.calculateSurplus(toolCall.arguments)
        case "generate_claim_documents":
          return this.generateClaimDocuments(toolCall.arguments)
        case "analyze_credit_report":
          return this.analyzeCreditReport(toolCall.arguments)
        case "generate_dispute_letter":
          return this.generateDisputeLetter(toolCall.arguments)
        case "create_credit_improvement_plan":
          return this.createCreditImprovementPlan(toolCall.arguments)
        case "create_collection_strategy":
          return this.createCollectionStrategy(toolCall.arguments)
        case "compliance_check":
          return this.checkCompliance(toolCall.arguments)
        case "generate_collection_letter":
          return this.generateCollectionLetter(toolCall.arguments)
        case "search_contracts":
          return this.searchContracts(toolCall.arguments)
        case "analyze_rfp":
          return this.analyzeRFP(toolCall.arguments)
        case "generate_proposal_outline":
          return this.generateProposalOutline(toolCall.arguments)
        default:
          return {
            error: `Tool '${toolCall.name}' implementation not found`,
          }
      }
    } catch (error) {
      return {
        error: `Tool execution failed: ${error instanceof Error ? error.message : "Unknown error"}`,
      }
    }
  }

  // Tool implementations
  private async createManifestationPlan(args: any) {
    return {
      plan: {
        goal: args.goal,
        timeframe: args.timeframe,
        steps: [
          "Define clear, specific intentions",
          "Create daily visualization practice",
          "Identify and release limiting beliefs",
          "Take inspired action steps",
          "Practice gratitude and positive affirmations",
          "Monitor progress and adjust approach",
        ],
        milestones: [
          `Week 1-2: Clarify vision and set intentions`,
          `Week 3-4: Establish daily practices`,
          `Month 2: Take consistent action steps`,
          `Month 3: Evaluate and refine approach`,
        ],
      },
    }
  }

  private async generateAffirmations(args: any) {
    const affirmations = {
      career: [
        "I am worthy of my dream career",
        "Opportunities flow to me easily",
        "I have valuable skills and talents",
        "Success comes naturally to me",
      ],
      relationships: [
        "I attract loving, supportive relationships",
        "I am worthy of love and respect",
        "I communicate clearly and compassionately",
        "Healthy relationships are my natural state",
      ],
      health: [
        "My body is strong and healthy",
        "I make choices that support my wellbeing",
        "I am energetic and vibrant",
        "Healing flows through every cell of my body",
      ],
      wealth: [
        "Money flows to me easily and abundantly",
        "I am worthy of financial prosperity",
        "I make wise financial decisions",
        "Abundance is my natural state",
      ],
    }

    const goalArea = args.goal_area?.toLowerCase() || "career"
    return {
      affirmations: affirmations[goalArea as keyof typeof affirmations] || affirmations.career,
      usage_instructions:
        "Repeat these affirmations daily, preferably in the morning and evening. Feel the emotions behind each statement.",
    }
  }

  private async createExcellencePlan(args: any) {
    return {
      plan: {
        focus_area: args.focus_area,
        current_level: args.current_level,
        target_level: args.target_level,
        timeline: args.timeline,
        action_steps: [
          "Assess current skills and identify gaps",
          "Set specific, measurable goals",
          "Create daily practice routine",
          "Seek mentorship or coaching",
          "Track progress consistently",
          "Celebrate milestones and adjust plan",
        ],
        success_metrics: [
          "Skill improvement measurements",
          "Performance benchmarks",
          "Feedback from others",
          "Personal satisfaction levels",
        ],
      },
    }
  }

  private async setupHabitTracker(args: any) {
    return {
      tracker: {
        habits: args.habits,
        frequency: args.frequency || "daily",
        tracking_method: "Simple checkmark system",
        success_tips: [
          "Start with 2-3 habits maximum",
          "Track at the same time each day",
          "Celebrate small wins",
          "Don't break the chain",
        ],
      },
    }
  }

  private async lookupProperty(args: any) {
    // Simulated property lookup - in real implementation, this would connect to property databases
    return {
      property: {
        address: args.address,
        county: args.county,
        state: args.state,
        assessed_value: "$150,000",
        tax_amount: "$3,200",
        sale_status: "Tax sale scheduled",
        surplus_potential: "High - estimated $25,000",
      },
      next_steps: [
        "Verify ownership records",
        "Check for liens and encumbrances",
        "Calculate exact surplus amount",
        "Prepare claim documentation",
      ],
    }
  }

  private async calculateSurplus(args: any) {
    const surplus = args.sale_amount - args.owed_amount
    return {
      calculation: {
        sale_amount: args.sale_amount,
        owed_amount: args.owed_amount,
        surplus_amount: surplus,
        percentage_return: ((surplus / args.owed_amount) * 100).toFixed(2) + "%",
      },
      viability: surplus > 1000 ? "High potential" : "Low potential",
    }
  }

  private async generateClaimDocuments(args: any) {
    return {
      documents: {
        required: [
          "Surplus Fund Claim Form",
          "Proof of Identity",
          "Proof of Interest in Property",
          "Notarized Affidavit",
        ],
        templates_provided: true,
        filing_deadline: "Typically 1-3 years from tax sale date",
      },
    }
  }

  private async analyzeCreditReport(args: any) {
    let scoreCategory = "Poor"
    if (args.credit_score >= 800) scoreCategory = "Excellent"
    else if (args.credit_score >= 740) scoreCategory = "Very Good"
    else if (args.credit_score >= 670) scoreCategory = "Good"
    else if (args.credit_score >= 580) scoreCategory = "Fair"

    return {
      analysis: {
        current_score: args.credit_score,
        score_category: scoreCategory,
        negative_items_count: args.negative_items?.length || 0,
        utilization_status: (args.credit_utilization || 0) > 30 ? "High" : "Good",
        improvement_potential: args.credit_score < 740 ? "High" : "Moderate",
      },
      recommendations: [
        "Pay down credit card balances",
        "Dispute inaccurate items",
        "Keep old accounts open",
        "Avoid new credit inquiries",
      ],
    }
  }

  private async generateDisputeLetter(args: any) {
    return {
      letter: {
        type: args.dispute_type,
        template_provided: true,
        key_elements: [
          "Account identification",
          "Specific dispute reason",
          "Supporting documentation request",
          "Legal rights statement",
        ],
        follow_up_timeline: "30 days for bureau response",
      },
    }
  }

  private async createCreditImprovementPlan(args: any) {
    const scoreDifference = args.target_score - args.current_score
    const estimatedMonths = Math.ceil(scoreDifference / 10) // Rough estimate

    return {
      plan: {
        current_score: args.current_score,
        target_score: args.target_score,
        estimated_timeline: `${estimatedMonths} months`,
        priority_actions: [
          "Pay down high-utilization accounts",
          "Dispute negative items",
          "Set up automatic payments",
          "Monitor credit reports monthly",
        ],
        monthly_goals: [
          "Reduce utilization by 5%",
          "Make all payments on time",
          "Review credit reports",
          "Track score improvements",
        ],
      },
    }
  }

  private async createCollectionStrategy(args: any) {
    let strategy = "Standard collection process"
    if (args.debt_amount > 10000) strategy = "Intensive collection with legal options"
    else if (args.debt_age === "over 1 year") strategy = "Settlement-focused approach"

    return {
      strategy: {
        approach: strategy,
        debt_amount: args.debt_amount,
        recommended_actions: [
          "Send initial demand letter",
          "Attempt phone contact",
          "Offer payment plan options",
          "Consider settlement if appropriate",
        ],
        legal_considerations: [
          "Verify debt validity",
          "Check statute of limitations",
          "Ensure FDCPA compliance",
          "Document all communications",
        ],
      },
    }
  }

  private async checkCompliance(args: any) {
    return {
      compliance_check: {
        method: args.collection_method,
        status: "Compliant",
        requirements: [
          "Identify yourself and your company",
          "State the purpose of the call",
          "Provide debt validation notice",
          "Respect communication preferences",
        ],
        warnings: [
          "Don't call before 8 AM or after 9 PM",
          "Don't use abusive or threatening language",
          "Don't contact at work if prohibited",
          "Don't discuss debt with third parties",
        ],
      },
    }
  }

  private async generateCollectionLetter(args: any) {
    return {
      letter: {
        type: args.letter_type,
        template_provided: true,
        required_elements: [
          "Debt amount and creditor information",
          "Validation notice",
          "Payment options",
          "Contact information",
        ],
        compliance_notes: [
          "Include 30-day validation period",
          "Use professional, non-threatening language",
          "Provide clear payment instructions",
          "Include required disclosures",
        ],
      },
    }
  }

  private async searchContracts(args: any) {
    // Simulated contract search - in real implementation, this would connect to SAM.gov or other databases
    return {
      contracts: [
        {
          title: "IT Services Contract",
          agency: "Department of Defense",
          value: "$500,000 - $1,000,000",
          deadline: "30 days",
          match_score: "85%",
        },
        {
          title: "Consulting Services",
          agency: "General Services Administration",
          value: "$100,000 - $500,000",
          deadline: "45 days",
          match_score: "78%",
        },
      ],
      search_tips: [
        "Set up saved searches for regular monitoring",
        "Review requirements carefully before bidding",
        "Consider subcontracting opportunities",
        "Build relationships with prime contractors",
      ],
    }
  }

  private async analyzeRFP(args: any) {
    return {
      analysis: {
        complexity: "Medium",
        win_probability: "Good match for capabilities",
        key_requirements: [
          "Technical expertise in specified areas",
          "Security clearance requirements",
          "Past performance examples",
          "Cost competitiveness",
        ],
        recommended_approach: [
          "Highlight relevant experience",
          "Form strategic partnerships if needed",
          "Develop competitive pricing strategy",
          "Ensure compliance with all requirements",
        ],
      },
    }
  }

  private async generateProposalOutline(args: any) {
    return {
      outline: {
        sections: [
          "Executive Summary",
          "Technical Approach",
          "Management Plan",
          "Past Performance",
          "Cost Proposal",
          "Appendices",
        ],
        page_allocation: {
          "Executive Summary": "2 pages",
          "Technical Approach": "40% of total pages",
          "Management Plan": "20% of total pages",
          "Past Performance": "20% of total pages",
          "Cost Proposal": "15% of total pages",
          Appendices: "5% of total pages",
        },
        writing_tips: [
          "Address all RFP requirements",
          "Use clear, concise language",
          "Include relevant graphics and charts",
          "Proofread thoroughly",
        ],
      },
    }
  }

  async generateResponse(messages: AIMessage[], agentId?: string, preferredModel?: string): Promise<AIResponse> {
    const provider = this.getAvailableProvider(preferredModel)

    if (!provider) {
      throw new Error("No AI providers configured. Please set OPENAI_API_KEY, XAI_API_KEY, or GROQ_API_KEY.")
    }

    try {
      // Get agent tools if agent is specified
      const agent = agentId ? getAgentById(agentId) : null
      const tools = agent?.tools || []

      // Prepare function definitions for OpenAI
      const functions =
        tools.length > 0
          ? tools.map((tool) => ({
              name: tool.name,
              description: tool.description,
              parameters: tool.parameters,
            }))
          : undefined

      const completion = await provider.client.chat.completions.create({
        model: provider.model,
        messages: messages,
        max_tokens: 1000,
        temperature: 0.7,
        functions: functions,
        function_call: functions ? "auto" : undefined,
      })

      const choice = completion.choices[0]
      if (!choice?.message) {
        throw new Error("No response received")
      }

      // Handle function calls
      if (choice.message.function_call) {
        const functionCall = choice.message.function_call
        const toolCall: ToolCall = {
          name: functionCall.name,
          arguments: JSON.parse(functionCall.arguments || "{}"),
        }

        // Execute the tool
        const toolResult = await this.executeToolCall(toolCall, agentId)

        // Generate follow-up response with tool result
        const followUpMessages: AIMessage[] = [
          ...messages,
          {
            role: "assistant",
            content: choice.message.content || "",
            function_call: functionCall,
          },
          {
            role: "function",
            name: functionCall.name,
            content: JSON.stringify(toolResult),
          },
        ]

        const followUpCompletion = await provider.client.chat.completions.create({
          model: provider.model,
          messages: followUpMessages,
          max_tokens: 1000,
          temperature: 0.7,
        })

        const followUpChoice = followUpCompletion.choices[0]
        return {
          content: followUpChoice?.message?.content || "Tool executed successfully",
          model: provider.model,
          provider: provider.name,
          function_call: {
            name: functionCall.name,
            arguments: functionCall.arguments,
          },
          usage: followUpCompletion.usage
            ? {
                prompt_tokens: followUpCompletion.usage.prompt_tokens,
                completion_tokens: followUpCompletion.usage.completion_tokens,
                total_tokens: followUpCompletion.usage.total_tokens,
              }
            : undefined,
        }
      }

      return {
        content: choice.message.content || "No response content",
        model: provider.model,
        provider: provider.name,
        usage: completion.usage
          ? {
              prompt_tokens: completion.usage.prompt_tokens,
              completion_tokens: completion.usage.completion_tokens,
              total_tokens: completion.usage.total_tokens,
            }
          : undefined,
      }
    } catch (error) {
      console.error(`AI Provider ${provider.name} error:`, error)
      throw new Error(`AI generation failed: ${error instanceof Error ? error.message : "Unknown error"}`)
    }
  }

  async streamResponse(messages: AIMessage[], agentId?: string): Promise<ReadableStream> {
    const provider = this.getAvailableProvider()

    if (!provider) {
      throw new Error("No AI providers configured")
    }

    try {
      const stream = await provider.client.chat.completions.create({
        model: provider.model,
        messages: messages,
        max_tokens: 1000,
        temperature: 0.7,
        stream: true,
      })

      return new ReadableStream({
        async start(controller) {
          try {
            for await (const chunk of stream) {
              const content = chunk.choices[0]?.delta?.content
              if (content) {
                controller.enqueue(new TextEncoder().encode(content))
              }
            }
            controller.close()
          } catch (error) {
            controller.error(error)
          }
        },
      })
    } catch (error) {
      console.error(`AI Streaming error:`, error)
      throw new Error(`AI streaming failed: ${error instanceof Error ? error.message : "Unknown error"}`)
    }
  }

  getStatus() {
    return {
      openai: isOpenAIConfigured(),
      groq: isGroqConfigured(),
      xai: isXAIConfigured(),
      hasAnyProvider: isOpenAIConfigured() || isGroqConfigured() || isXAIConfigured(),
    }
  }
}

export const aiRouter = new AIRouter()
export default aiRouter
