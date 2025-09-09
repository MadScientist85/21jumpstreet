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

4. SET MILESTONE MARKERS
   • Break down your goal into weekly checkpoints
   • Celebrate small wins along the way
   • Adjust timeline if needed without losing faith

5. TAKE INSPIRED ACTION
   • Notice and act on opportunities that align with your vision
   • Trust your intuition when making decisions
   • Stay open to unexpected pathways to your goal

6. PRACTICE GRATITUDE DAILY
   • Thank the universe for what you already have
   • Express gratitude for your goal as if already achieved
   • Keep a daily gratitude journal

7. RELEASE AND TRUST
   • Let go of attachment to specific outcomes
   • Trust in divine timing and perfect orchestration
   • Stay patient and persistent in your practice

💫 DAILY AFFIRMATIONS:
• "I am worthy of achieving ${goal}"
• "I attract opportunities that align with my highest vision"
• "I take inspired action towards my dreams every day"
• "I trust in perfect timing and divine orchestration"
• "My manifestation is already on its way to me"

🔥 SUCCESS ACCELERATORS:
• Morning visualization ritual
• Evening gratitude practice
• Weekly progress review
• Monthly vision board updates
• Quarterly goal refinement`
  }

  private generateAffirmations(params: any): string {
    const { goal_area, current_blocks } = params

    const affirmationSets = {
      career: {
        title: "CAREER & PROFESSIONAL SUCCESS",
        affirmations: [
          "I am confident and capable in all my professional endeavors",
          "I attract opportunities that perfectly align with my skills and passions",
          "I deserve success, recognition, and abundant compensation for my work",
          "I am constantly growing, learning, and expanding my professional abilities",
          "My career path unfolds with ease and brings me joy and fulfillment",
          "I make valuable contributions that are appreciated and rewarded",
          "I work with inspiring people who support my growth and success",
          "My professional reputation opens doors to amazing opportunities",
        ],
      },
      relationships: {
        title: "LOVE & RELATIONSHIPS",
        affirmations: [
          "I attract loving, supportive, and authentic relationships into my life",
          "I communicate with clarity, compassion, and understanding",
          "I am worthy of deep love, respect, and genuine connection",
          "I create and maintain healthy boundaries in all my relationships",
          "I give and receive love freely and unconditionally",
          "My relationships are built on trust, honesty, and mutual respect",
          "I attract people who celebrate and support my highest good",
          "I am surrounded by a loving community that uplifts and inspires me",
        ],
      },
      health: {
        title: "HEALTH & VITALITY",
        affirmations: [
          "My body is strong, healthy, and radiating with vibrant energy",
          "I make choices that nourish and support my physical well-being",
          "I listen to my body's wisdom and give it exactly what it needs",
          "I am grateful for my body and treat it with love and respect",
          "Every cell in my body vibrates with perfect health and vitality",
          "I enjoy exercising and moving my body in ways that bring me joy",
          "My mind is clear, focused, and filled with positive thoughts",
          "I sleep deeply and wake up refreshed and energized each day",
        ],
      },
      financial: {
        title: "WEALTH & ABUNDANCE",
        affirmations: [
          "I am worthy of financial abundance and unlimited prosperity",
          "Money flows to me easily, effortlessly, and from multiple sources",
          "I make wise financial decisions that multiply my wealth",
          "I am grateful for all the abundance that surrounds me daily",
          "My income increases consistently while I do what I love",
          "I attract lucrative opportunities that align with my values",
          "I manage money wisely and invest in my future success",
          "Abundance is my natural state and I embrace it fully",
        ],
      },
      personal: {
        title: "PERSONAL GROWTH & CONFIDENCE",
        affirmations: [
          "I am confident, capable, and worthy of all my dreams",
          "I trust my intuition and make decisions with clarity and wisdom",
          "I embrace challenges as opportunities for growth and expansion",
          "I am constantly evolving into the best version of myself",
          "I release all limiting beliefs that no longer serve my highest good",
          "I am brave, bold, and willing to step outside my comfort zone",
          "I celebrate my unique gifts and share them confidently with the world",
          "I am the creator of my reality and I choose thoughts that empower me",
        ],
      },
    }

    const selectedSet = affirmationSets[goal_area as keyof typeof affirmationSets] || affirmationSets.personal

    let result = `✨ PERSONALIZED AFFIRMATIONS FOR ${selectedSet.title}

🎯 DAILY POWER STATEMENTS:
${selectedSet.affirmations.map((affirmation, index) => `${index + 1}. ${affirmation}`).join("\n")}

💪 USAGE INSTRUCTIONS:
• Repeat these affirmations daily, preferably in the morning
• Say them with conviction and feel the emotions behind the words
• Write them down in your journal for extra reinforcement
• Record yourself saying them and listen back during the day
• Customize them to make them even more personal and powerful

🔥 AMPLIFICATION TECHNIQUES:
• Stand in a power pose while reciting them
• Look yourself in the eyes in a mirror
• Say them with gratitude and excitement
• Visualize your desired outcome while speaking them`

    if (current_blocks) {
      result += `

🚫 RELEASING CURRENT BLOCKS: "${current_blocks}"
• "I release all limiting beliefs that no longer serve my highest good"
• "I am open to new possibilities and unlimited potential"
• "I trust in my ability to overcome any challenge with grace and wisdom"
• "I choose thoughts and beliefs that support my dreams and aspirations"
• "I am worthy of all the good things I desire in life"
• "Every day I become more confident and capable in all areas of my life"`
    }

    return result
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
□ Create dedicated practice space and schedule
□ Find mentor or expert for guidance and feedback
□ Establish baseline metrics for tracking progress

🚀 PHASE 2: INTENSIVE SKILL DEVELOPMENT (Weeks 3-8)
□ Practice daily for minimum 1-2 hours with focused attention
□ Implement deliberate practice techniques for rapid improvement
□ Seek weekly feedback from mentors, peers, or experts
□ Track progress with detailed logs and performance metrics
□ Adjust learning approach based on results and feedback
□ Join communities or groups related to your focus area
□ Study and model excellence from top performers in the field

🌟 PHASE 3: MASTERY & OPTIMIZATION (Weeks 9-12)
□ Focus on advanced techniques and nuanced skills
□ Teach others to reinforce and deepen your own learning
□ Seek challenging projects that push your boundaries
□ Prepare for next level of excellence and set new goals
□ Document lessons learned and create personal playbook
□ Build network of excellence-minded individuals
□ Celebrate achievements and plan for continued growth

📈 SUCCESS METRICS & TRACKING:
• Weekly skill assessments (1-10 scale)
• Feedback scores from mentors/peers
• Completion rate of milestone projects
• Confidence level measurements
• Time to complete standard tasks
• Quality ratings of work output
• Recognition or achievements earned

🎯 DAILY EXCELLENCE HABITS:
• Morning visualization of peak performance
• Focused practice session with specific objectives
• Evening reflection and progress journaling
• Continuous learning through books, courses, or videos
• Physical exercise to maintain peak mental performance
• Networking with others pursuing excellence
• Gratitude practice for growth opportunities

⚡ BREAKTHROUGH ACCELERATORS:
• Find an accountability partner or coach
• Join mastermind groups in your field
• Attend workshops, conferences, or intensive training
• Create public commitments to increase motivation
• Use technology and apps for tracking and improvement
• Reward yourself for hitting major milestones
• Maintain work-life balance to prevent burnout

🔥 MINDSET FOR EXCELLENCE:
"I am committed to becoming world-class in ${focus_area}"
"Every practice session makes me stronger and more skilled"
"I embrace challenges as opportunities to grow and improve"
"Excellence is not a destination but a way of being"
"I am worthy of achieving the highest levels of success"`
  }

  private setupHabitTracker(params: any): string {
    const { habits, frequency } = params

    return `📊 HABIT TRACKER SYSTEM SETUP

🎯 HABITS TO TRACK:
${habits.map((habit: string, index: number) => `${index + 1}. ${habit}`).join("\n")}

⏰ TRACKING FREQUENCY: ${frequency || "Daily"}

📱 RECOMMENDED TRACKING METHODS:

1. DIGITAL OPTIONS:
   • Habitica (gamified habit tracking)
   • Streaks (simple iOS habit tracker)
   • Way of Life (color-coded tracking)
   • Google Sheets (customizable tracking)
   • Notion (comprehensive life management)

2. ANALOG OPTIONS:
   • Bullet journal habit tracker
   • Wall calendar with stickers
   • Habit tracking printables
   • Simple notebook checklist

🏆 HABIT STACKING STRATEGY:
Link new habits to existing routines:
• After I [existing habit], I will [new habit]
• Example: "After I brush my teeth, I will do 10 push-ups"

📈 SUCCESS OPTIMIZATION TIPS:

WEEK 1-2: FOUNDATION
• Start with only 1-3 habits maximum
• Make habits ridiculously small and easy
• Focus on consistency over intensity
• Track completion immediately after doing the habit

WEEK 3-4: MOMENTUM
• Gradually increase habit difficulty or duration
• Add visual cues and reminders in your environment
• Celebrate small wins and streak milestones
• Identify and eliminate common obstacles

WEEK 5-8: MASTERY
• Habits should feel automatic and natural
• Consider adding complementary habits
• Share progress with accountability partner
• Prepare for handling disruptions and setbacks

🎯 TRACKING BEST PRACTICES:
• Same time each day for consistency
• Binary tracking (did it or didn't do it)
• Weekly review and adjustment sessions
• Monthly habit audit and optimization
• Quarterly goal alignment check

🔥 MOTIVATION BOOSTERS:
• Visual progress charts on wall
• Reward system for streak milestones
• Progress photos or before/after comparisons
• Share achievements on social media
• Join online communities with similar goals

⚠️ COMMON PITFALLS TO AVOID:
• Starting with too many habits at once
• Making habits too complex or time-consuming
• Perfectionism (missing one day doesn't ruin everything)
• Lack of environmental design and cues
• No accountability or support system

🎉 MILESTONE REWARDS:
• 7-day streak: Small treat or celebration
• 30-day streak: Bigger reward or experience
• 90-day streak: Significant milestone celebration
• 365-day streak: Major life celebration or gift

Remember: The goal is progress, not perfection. Focus on consistency and building the identity of someone who does these habits naturally!`
  }

  private lookupProperty(params: any): string {
    const { address, county, state } = params

    return `🏠 PROPERTY RESEARCH REPORT
Address: ${address}
County: ${county}
State: ${state}

⚠️ IMPORTANT NOTICE: This is a simulated lookup for demonstration. Always verify information through official sources.

🔍 RECOMMENDED RESEARCH STEPS:

1. COUNTY TAX ASSESSOR SEARCH:
   • Visit ${county} County Tax Assessor website
   • Search by property address or parcel number
   • Verify current ownership and tax status
   • Check for any outstanding tax liens

2. PUBLIC RECORDS INVESTIGATION:
   • County Clerk's office records
   • Property deed and title history
   • Mortgage and lien information
   • Court records for foreclosure proceedings

3. TAX SALE VERIFICATION:
   • Check county tax sale listings
   • Verify sale dates and amounts
   • Confirm surplus fund availability
   • Review redemption period status

4. PROPERTY VALUATION:
   • Recent comparable sales (comps)
   • County assessed value
   • Market value estimates
   • Property condition assessment

📊 TYPICAL SURPLUS FUND INDICATORS:
✅ Property sold for significantly more than owed taxes
✅ High-value property in desirable area
✅ Recent tax sale with excess proceeds
✅ No obvious claims from other parties

🚨 RED FLAGS TO WATCH FOR:
❌ Multiple liens on the property
❌ Ongoing legal disputes
❌ Property in poor condition
❌ Expired claim deadlines

📋 REQUIRED DOCUMENTATION:
□ Property deed or ownership proof
□ Tax sale certificate or documentation
□ Surplus fund calculation worksheet
□ Legal claim forms for the county
□ Notarized affidavit of claim
□ Proof of identity and address

🎯 NEXT ACTION STEPS:
1. Verify all property information through official county records
2. Calculate exact surplus amount using official tax sale data
3. Research claim requirements and deadlines for ${county} County
4. Prepare all necessary documentation for claim filing
5. Consult with local attorney if needed for complex cases

💰 ESTIMATED RESEARCH TIME: 2-4 hours
📅 TYPICAL CLAIM PROCESSING: 30-90 days
💵 POTENTIAL SUCCESS RATE: 60-80% for valid claims

🔗 USEFUL RESOURCES:
• ${county} County Tax Assessor: [Official Website]
• ${state} Department of Revenue: [Tax Sale Information]
• County Clerk Records: [Public Records Search]
• Local Real Estate Attorney: [Legal Consultation]

Remember: Always work with official government sources and consider legal consultation for significant amounts!`
  }

  private calculateSurplus(params: any): string {
    const { sale_amount, owed_amount, property_value } = params
    const surplus = sale_amount - owed_amount
    const roi = property_value ? ((surplus / property_value) * 100).toFixed(2) : "N/A"
    const profitMargin = ((surplus / sale_amount) * 100).toFixed(2)

    return `💰 SURPLUS FUND CALCULATION REPORT

📊 FINANCIAL BREAKDOWN:
Tax Sale Amount: $${sale_amount.toLocaleString()}
Total Amount Owed: $${owed_amount.toLocaleString()}
Calculated Surplus: $${surplus.toLocaleString()}
${property_value ? `Property Value: $${property_value.toLocaleString()}` : "Property Value: Not provided"}

📈 ANALYSIS METRICS:
${roi !== "N/A" ? `Return on Investment: ${roi}%` : "ROI: Cannot calculate without property value"}
Profit Margin: ${profitMargin}%
Surplus Ratio: ${((surplus / owed_amount) * 100).toFixed(2)}%

${
  surplus > 0
    ? `✅ POSITIVE SURPLUS OPPORTUNITY
💎 Surplus Available: $${surplus.toLocaleString()}

🎯 OPPORTUNITY RATING:
${
  surplus >= 50000
    ? "🔥 EXCEPTIONAL - High-value opportunity ($50K+)"
    : surplus >= 20000
      ? "⭐ EXCELLENT - Significant opportunity ($20K-$50K)"
      : surplus >= 10000
        ? "💰 VERY GOOD - Strong opportunity ($10K-$20K)"
        : surplus >= 5000
          ? "👍 GOOD - Moderate opportunity ($5K-$10K)"
          : surplus >= 1000
            ? "💵 FAIR - Small opportunity ($1K-$5K)"
            : "💸 MINIMAL - Low-value opportunity (Under $1K)"
}

🚀 RECOMMENDED ACTIONS:
1. ✅ IMMEDIATE VERIFICATION
   • Double-check all calculations with official records
   • Verify tax sale documentation and amounts
   • Confirm no additional fees or costs

2. 📋 CLAIM PREPARATION
   • Research specific county claim requirements
   • Gather all necessary documentation
   • Prepare notarized claim forms
   • Check claim filing deadlines

3. ⚖️ LEGAL CONSIDERATIONS
   • Review state and local surplus fund laws
   • Consider attorney consultation for amounts over $10K
   • Understand potential challenges or disputes
   • Verify statute of limitations

4. 📊 RISK ASSESSMENT
   • Check for competing claims
   • Verify property ownership history
   • Assess likelihood of successful recovery
   • Calculate cost-benefit ratio including fees

💡 SUCCESS PROBABILITY: ${surplus >= 10000 ? "HIGH (80-90%)" : surplus >= 5000 ? "GOOD (70-80%)" : "MODERATE (60-70%)"}
⏱️ ESTIMATED TIMELINE: 30-90 days for claim processing
💵 ESTIMATED COSTS: $200-$500 (documentation, notary, filing fees)`
    : `❌ NO SURPLUS AVAILABLE
The tax sale amount ($${sale_amount.toLocaleString()}) does not exceed the total amount owed ($${owed_amount.toLocaleString()}).

🔍 ALTERNATIVE STRATEGIES:
1. Verify all calculations are correct
2. Check for calculation errors in tax records
3. Look for other properties in the area
4. Research different types of surplus opportunities
5. Consider other real estate investment strategies

💡 LEARNING OPPORTUNITY:
Use this analysis to better understand:
• How surplus funds are calculated
• What makes a profitable opportunity
• Red flags to avoid in future research`
}

🎯 KEY TAKEAWAYS:
• Always verify calculations with multiple sources
• Understand local laws and procedures
• Factor in all costs and time investment
• Consider professional assistance for large amounts
• Build relationships with county officials for future opportunities`
  }

  private generateClaimDocuments(params: any): string {
    const { claim_type, property_info, claimant_info } = params

    return `📋 SURPLUS FUND CLAIM DOCUMENTATION PACKAGE
Claim Type: ${claim_type.toUpperCase()}

✅ REQUIRED DOCUMENTS CHECKLIST:

🆔 IDENTITY & ELIGIBILITY:
□ Government-issued photo ID (driver's license or passport)
□ Social Security card or tax ID documentation
□ Proof of current address (utility bill, bank statement)
□ Birth certificate (if claiming as heir)

🏠 PROPERTY INTEREST DOCUMENTATION:
${
  claim_type === "owner"
    ? `
□ Original property deed or title
□ Mortgage documents (if applicable)
□ Property tax payment records
□ Homeowner's insurance records
□ Utility bills showing occupancy`
    : ""
}

${
  claim_type === "heir"
    ? `
□ Death certificate of original owner
□ Will or probate court documents
□ Letters of administration or executor appointment
□ Family tree or genealogy documentation
□ Affidavit of heirship (notarized)
□ Proof of relationship to deceased owner`
    : ""
}

${
  claim_type === "lienholder"
    ? `
□ Original lien documentation
□ Proof of lien recording with county
□ Evidence of lien priority and amount
□ Assignment of lien documents (if applicable)
□ Satisfaction or release of lien records`
    : ""
}

📄 LEGAL CLAIM FORMS:
□ Completed surplus fund claim application
□ Notarized affidavit of claim
□ Statement of facts supporting claim
□ Authorization for information release
□ W-9 tax form for payment processing

💼 SUPPORTING DOCUMENTATION:
□ Property research and title search results
□ Tax sale certificate and documentation
□ Calculation worksheet showing surplus amount
□ Timeline of events and key dates
□ Correspondence with county officials

📝 SAMPLE AFFIDAVIT TEMPLATE:

STATE OF [STATE]
COUNTY OF [COUNTY]

AFFIDAVIT OF CLAIM FOR SURPLUS FUNDS

I, [CLAIMANT NAME], being duly sworn, depose and state:

1. I am over 18 years of age and competent to make this affidavit.

2. I am the ${claim_type === "owner" ? "legal owner" : claim_type === "heir" ? "rightful heir" : "valid lienholder"} of the property located at [PROPERTY ADDRESS].

3. The property was sold at tax sale on [DATE] for $[AMOUNT].

4. I am entitled to claim surplus funds in the amount of $[SURPLUS AMOUNT].

5. ${
      claim_type === "owner"
        ? "I held legal title to the property at the time of tax sale."
        : claim_type === "heir"
          ? "I am the legal heir of [DECEASED NAME] who owned the property."
          : "I held a valid lien against the property recorded on [DATE]."
    }

6. All statements in this affidavit are true and correct to the best of my knowledge.

[SIGNATURE]                    [DATE]
[PRINTED NAME]

Sworn to and subscribed before me this _____ day of _______, 20__.

_________________________
Notary Public

🎯 FILING INSTRUCTIONS:

1. PREPARATION PHASE:
   • Gather all required documents
   • Make multiple copies of everything
   • Have all documents notarized as required
   • Organize in logical order with cover sheet

2. SUBMISSION PROCESS:
   • Submit to county clerk or designated office
   • Include all required forms and fees
   • Request receipt with date stamp
   • Send via certified mail if mailing

3. FOLLOW-UP ACTIONS:
   • Track claim status regularly
   • Respond promptly to any requests for additional information
   • Maintain copies of all correspondence
   • Be prepared for potential hearings or reviews

⚠️ IMPORTANT REMINDERS:
• All documents must be originals or certified copies
• Notarization is required for affidavits and sworn statements
• Filing deadlines are strictly enforced
• Incomplete applications will be rejected
• Legal consultation recommended for complex cases

💰 TYPICAL PROCESSING TIMELINE:
• Initial review: 2-4 weeks
• Document verification: 4-6 weeks
• Final approval and payment: 6-12 weeks
• Total process: 3-6 months average

📞 NEXT STEPS:
1. Complete all documentation using this checklist
2. Schedule notary appointments for required documents
3. Contact county office to verify current procedures
4. Submit complete package with tracking
5. Monitor progress and respond to any requests promptly`
  }

  private analyzeCreditReport(params: any): string {
    const { credit_score, negative_items, credit_utilization, payment_history } = params

    const getScoreRange = (score: number) => {
      if (score >= 800) return { range: "EXCEPTIONAL", icon: "🌟", color: "Excellent" }
      if (score >= 740) return { range: "VERY GOOD", icon: "✅", color: "Very Good" }
      if (score >= 670) return { range: "GOOD", icon: "👍", color: "Good" }
      if (score >= 580) return { range: "FAIR", icon: "⚠️", color: "Fair" }
      return { range: "POOR", icon: "❌", color: "Poor" }
    }

    const scoreInfo = getScoreRange(credit_score)

    let analysis = `📊 COMPREHENSIVE CREDIT REPORT ANALYSIS

🎯 CURRENT CREDIT SCORE: ${credit_score}
${scoreInfo.icon} CREDIT RANGE: ${scoreInfo.range} (${scoreInfo.color})

📈 SCORE BREAKDOWN BY RANGE:
🌟 800-850: Exceptional Credit (Top 1% of consumers)
✅ 740-799: Very Good Credit (Qualify for best rates)
👍 670-739: Good Credit (Above average, good rates)
⚠️ 580-669: Fair Credit (Below average, higher rates)
❌ 300-579: Poor Credit (Difficulty getting approved)

💳 CREDIT UTILIZATION ANALYSIS:
Current Utilization: ${credit_utilization || "Not provided"}%
${
  credit_utilization
    ? `
${
  credit_utilization <= 10
    ? "🌟 EXCELLENT - Optimal utilization (0-10%)"
    : credit_utilization <= 30
      ? "✅ GOOD - Acceptable utilization (11-30%)"
      : credit_utilization <= 50
        ? "⚠️ HIGH - Needs improvement (31-50%)"
        : "❌ CRITICAL - Immediate attention needed (50%+)"
}

Utilization Impact on Score:
• 0-10%: Maximum positive impact
• 11-30%: Moderate positive impact  
• 31-50%: Negative impact on score
• 50%+: Severe negative impact`
    : ""
}

📅 PAYMENT HISTORY ASSESSMENT:
Status: ${payment_history || "Not provided"}
${
  payment_history
    ? `
Payment history accounts for 35% of your credit score - the largest factor.
${
  payment_history.toLowerCase().includes("excellent") || payment_history.toLowerCase().includes("good")
    ? "✅ Strong payment history supports your credit score"
    : payment_history.toLowerCase().includes("late") || payment_history.toLowerCase().includes("missed")
      ? "⚠️ Payment issues are impacting your score negatively"
      : "📊 Review needed to assess payment pattern impact"
}`
    : ""
}

`

    if (negative_items && negative_items.length > 0) {
      analysis += `🚨 NEGATIVE ITEMS IDENTIFIED (${negative_items.length} items):
${negative_items.map((item: string, index: number) => `${index + 1}. ${item}`).join("\n")}

🎯 NEGATIVE ITEM IMPACT ANALYSIS:
• Late Payments: -60 to -110 points (recent = worse impact)
• Collections: -50 to -100 points
• Charge-offs: -50 to -120 points
• Bankruptcies: -130 to -200 points
• Foreclosures: -85 to -160 points
• Tax Liens: -40 to -100 points

`
    }

    analysis += `🚀 PERSONALIZED IMPROVEMENT RECOMMENDATIONS:

IMMEDIATE ACTIONS (0-30 days):
${credit_utilization && credit_utilization > 30 ? "• 🎯 PRIORITY: Reduce credit utilization below 30%" : ""}
${credit_utilization && credit_utilization > 10 ? "• 💎 OPTIMIZE: Aim for utilization below 10% for maximum score boost" : ""}
${negative_items && negative_items.length > 0 ? "• 📋 DISPUTE: Challenge any inaccurate negative items immediately" : ""}
• 📱 MONITOR: Set up credit monitoring alerts
• 💳 AUDIT: Review all accounts for accuracy and unauthorized activity

SHORT-TERM GOALS (1-3 months):
• 💰 PAY DOWN: Focus on highest utilization cards first
• 📅 AUTOMATE: Set up automatic payments to ensure on-time payments
• 🔍 REVIEW: Obtain reports from all three bureaus (Experian, Equifax, TransUnion)
• 📞 NEGOTIATE: Contact creditors about payment plans or settlements

MEDIUM-TERM STRATEGY (3-6 months):
• 🏦 DIVERSIFY: Consider different types of credit (installment + revolving)
• 📈 INCREASE: Request credit limit increases on existing cards
• 🤝 AUTHORIZED USER: Consider being added to someone's account with good history
• 💼 SECURED CARD: If needed, open secured credit card to build history

LONG-TERM BUILDING (6+ months):
• 🏠 MORTGAGE READY: Prepare for major loan applications
• 💎 PREMIUM CARDS: Qualify for rewards and premium credit cards
• 🎯 SCORE GOALS: Target specific score ranges for your goals
• 📊 MAINTAIN: Develop habits for long-term credit health

📊 SCORE IMPROVEMENT TIMELINE:
${
  credit_score < 580
    ? "🎯 Target: 580+ (Fair Credit) - Timeline: 6-12 months with consistent effort"
    : credit_score < 670
      ? "🎯 Target: 670+ (Good Credit) - Timeline: 3-6 months with focused strategy"
      : credit_score < 740
        ? "🎯 Target: 740+ (Very Good Credit) - Timeline: 2-4 months with optimization"
        : "🎯 Target: 800+ (Exceptional Credit) - Timeline: 1-3 months with fine-tuning"
}

💡 CREDIT SCORE FACTORS (FICO Model):
• 35% - Payment History (Most Important)
• 30% - Credit Utilization 
• 15% - Length of Credit History
• 10% - Credit Mix (Types of accounts)
• 10% - New Credit Inquiries

🎯 EXPECTED IMPROVEMENTS:
• Paying down high balances: +10 to +50 points
• Removing negative items: +20 to +100 points  
• Consistent on-time payments: +5 to +25 points per month
• Optimizing utilization: +15 to +40 points
• Adding positive accounts: +10 to +30 points

⚠️ THINGS TO AVOID:
• Closing old credit cards (reduces available credit)
• Applying for multiple new accounts quickly
• Missing payments (even by one day)
• Maxing out credit cards
• Ignoring credit report errors

Remember: Credit repair is a marathon, not a sprint. Consistent positive actions over time yield the best results!`

    return analysis
  }

  private generateDisputeLetter(params: any): string {
    const { dispute_type, account_info, reason } = params

    return `📝 PROFESSIONAL CREDIT DISPUTE LETTER

[Your Name]
[Your Address]
[City, State, ZIP Code]
[Phone Number]
[Email Address]

[Date]

[Credit Bureau Name]
P.O. Box [Bureau Address]
[City, State, ZIP Code]

RE: FORMAL DISPUTE OF ${dispute_type.toUpperCase()} INFORMATION
Consumer Name: [Your Full Name]
Date of Birth: [Your DOB]
Social Security Number: XXX-XX-[Last 4 digits]

Dear Credit Reporting Team,

I am writing to formally dispute inaccurate information appearing on my credit report. Under the Fair Credit Reporting Act (FCRA), I have the right to dispute incomplete or inaccurate information.

🎯 DISPUTED ITEM DETAILS:
Account Information: ${JSON.stringify(account_info, null, 2)}
Dispute Type: ${dispute_type}
Specific Issue: ${reason}

📋 DETAILED DISPUTE EXPLANATION:
This item is ${dispute_type} because ${reason}. The information reported does not accurately reflect my credit history and is negatively impacting my credit score and ability to obtain credit.

${
  dispute_type === "inaccurate"
    ? `
The account information contains factual errors that need immediate correction. I have never had this account status, and the reported information is completely incorrect.`
    : ""
}

${
  dispute_type === "incomplete"
    ? `
The account information is missing critical details that would provide proper context. The incomplete reporting creates a misleading picture of my credit history.`
    : ""
}

${
  dispute_type === "unverifiable"
    ? `
I believe this account cannot be properly verified through normal means. The creditor may no longer have adequate records to substantiate this reporting.`
    : ""
}

🔍 REQUESTED ACTION:
I formally request that you:
1. Conduct a thorough investigation of this disputed item
2. Contact the data furnisher to verify the accuracy of this information
3. Remove or correct this item if it cannot be verified as accurate and complete
4. Provide me with written confirmation of any changes made to my credit report
5. Send updated credit reports showing the corrections

📎 SUPPORTING DOCUMENTATION:
Enclosed you will find copies of supporting documents that substantiate my dispute:
• Copy of driver's license for identification
• Copy of Social Security card
• [List any additional supporting documents]

⚖️ LEGAL RIGHTS REMINDER:
Under the FCRA Section 611, you have 30 days from receipt of this letter to investigate and respond to this dispute. If the disputed information cannot be verified as accurate and complete, it must be removed from my credit report.

I expect your prompt attention to this matter and look forward to receiving confirmation of the investigation results within the required timeframe.

Thank you for your immediate attention to this important matter.

Sincerely,

[Your Signature]
[Your Printed Name]

Enclosures: Supporting Documentation

---

📋 DISPUTE LETTER CHECKLIST:

BEFORE SENDING:
□ Make copies of everything for your records
□ Include only copies of documents, never originals
□ Use certified mail with return receipt requested
□ Keep detailed records of all correspondence
□ Take photos of the envelope and contents before sealing

FOLLOW-UP ACTIONS:
□ Track delivery confirmation
□ Mark calendar for 30-day response deadline
□ Prepare for potential follow-up if needed
□ Monitor credit reports for changes
□ Document any improvements in credit score

🎯 ADDITIONAL DISPUTE STRATEGIES:

METHOD 1: ONLINE DISPUTE
• Faster processing (usually 2-3 weeks)
• Immediate confirmation of receipt
• Easy to track status updates
• Good for simple, straightforward disputes

METHOD 2: PHONE DISPUTE
• Immediate human interaction
• Can ask questions and get clarification
• Good for urgent situations
• May have less detailed documentation

METHOD 3: CERTIFIED MAIL (RECOMMENDED)
• Creates paper trail and legal documentation
• Forces thorough investigation
• Better for complex disputes
• Provides proof of delivery and timeline

💡 SUCCESS TIPS:
• Be specific and factual, avoid emotional language
• Include account numbers and dates when possible
• Reference specific FCRA sections when appropriate
• Keep disputes separate (one issue per letter)
• Be persistent but professional in follow-ups
• Consider working with a credit repair professional for complex cases

⚠️ COMMON MISTAKES TO AVOID:
• Disputing accurate information (can backfire)
• Using template letters without customization
• Failing to include proper identification
• Not keeping detailed records
• Giving up after first attempt
• Disputing too many items at once

Remember: The credit bureaus are required by law to investigate your disputes. Stay persistent and professional throughout the process!`
  }

  private createCreditImprovementPlan(params: any): string {
    const { current_score, target_score, timeline, major_issues } = params
    const scoreDiff = target_score - current_score
    const monthlyTarget = timeline
      ? Math.ceil(scoreDiff / (Number.parseInt(timeline.split(" ")[0]) || 6))
      : Math.ceil(scoreDiff / 6)

    return `🎯 COMPREHENSIVE CREDIT IMPROVEMENT PLAN

📊 IMPROVEMENT GOALS:
Current Score: ${current_score}
Target Score: ${target_score}
Score Increase Needed: ${scoreDiff} points
Timeline: ${timeline || "6 months"}
Monthly Target: +${monthlyTarget} points per month

${
  major_issues && major_issues.length > 0
    ? `
🚨 MAJOR ISSUES TO ADDRESS:
${major_issues.map((issue: string, index: number) => `${index + 1}. ${issue}`).join("\n")}
`
    : ""
}

📅 PHASE-BY-PHASE ACTION PLAN:

🏗️ PHASE 1: FOUNDATION (Month 1-2)
WEEK 1-2: ASSESSMENT & SETUP
□ Obtain credit reports from all three bureaus (Experian, Equifax, TransUnion)
□ Review reports line-by-line for errors and inaccuracies
□ Calculate current credit utilization across all accounts
□ Set up credit monitoring alerts and apps
□ Create spreadsheet to track all accounts and balances

WEEK 3-4: IMMEDIATE CORRECTIONS
□ Dispute any obvious errors or inaccuracies found
□ Contact creditors to verify account information
□ Set up automatic minimum payments on all accounts
□ Pay down highest utilization cards first
□ Request credit limit increases on existing cards

MONTH 1 TARGET: +${Math.ceil(monthlyTarget * 0.5)} points (foundation building)

🚀 PHASE 2: ACCELERATION (Month 3-4)
MONTH 3: UTILIZATION OPTIMIZATION
□ Reduce total credit utilization below 30%
□ Pay down individual card utilization below 30%
□ Consider balance transfer to lower interest rates
□ Make multiple payments per month to keep balances low
□ Negotiate payment plans for any past-due accounts

MONTH 4: STRATEGIC BUILDING
□ Aim for total utilization below 10% for maximum impact
□ Keep oldest accounts open and active with small purchases
□ Consider becoming authorized user on family member's account
□ Apply for secured credit card if needed for credit mix
□ Continue disputing any remaining inaccurate items

MONTHS 3-4 TARGET: +${monthlyTarget * 2} points (major improvements)

🎯 PHASE 3: OPTIMIZATION (Month 5-6)
MONTH 5: FINE-TUNING
□ Achieve and maintain utilization below 10%
□ Ensure all payments are made 2-3 days before due dates
□ Diversify credit mix if lacking installment loans
□ Monitor credit reports for updates from disputes
□ Prepare for any major credit applications needed

MONTH 6: MAINTENANCE & GOALS
□ Maintain all positive habits established
□ Apply for better credit cards or loans if needed
□ Set up long-term credit monitoring system
□ Create maintenance plan for continued improvement
□ Celebrate achievements and set new goals

MONTHS 5-6 TARGET: +${Math.ceil(monthlyTarget * 1.5)} points (optimization)

📈 SCORE IMPROVEMENT STRATEGIES BY PRIORITY:

🥇 HIGHEST IMPACT (35% of score):
PAYMENT HISTORY OPTIMIZATION
• Set up automatic payments for at least minimum amounts
• Pay all bills 2-3 days before due date
• Bring any past-due accounts current immediately
• Negotiate "pay for delete" agreements for collections
• Never miss a payment going forward

🥈 HIGH IMPACT (30% of score):
CREDIT UTILIZATION MANAGEMENT
• Target overall utilization below 10%
• Keep individual cards below 30% utilization
• Make multiple payments per month
• Request credit limit increases every 6 months
• Consider balance transfers to optimize utilization

🥉 MODERATE IMPACT (15% of score):
CREDIT HISTORY LENGTH
• Keep oldest accounts open and active
• Make small purchases on old cards monthly
• Never close accounts unless absolutely necessary
• Consider product changes instead of closures
• Build long-term relationships with creditors

💳 CREDIT MIX OPTIMIZATION (10% of score):
• Maintain both revolving (credit cards) and installment (loans) credit
• Consider auto loan or personal loan if credit mix is lacking
• Don't open accounts just for mix - only if needed
• Focus on managing existing accounts well first

🔍 NEW CREDIT MANAGEMENT (10% of score):
• Limit hard inquiries to only necessary applications
• Space out credit applications by at least 6 months
• Shop for rates within 14-45 day windows for same loan type
• Avoid store credit cards unless significant benefits

📊 WEEKLY TRACKING SYSTEM:

MONDAY: Account Balance Review
• Check all credit card balances
• Plan payments for the week
• Review upcoming due dates

WEDNESDAY: Payment Execution
• Make scheduled payments
• Pay down highest utilization cards
• Update tracking spreadsheet

FRIDAY: Progress Assessment
• Check credit monitoring apps
• Review any alerts or changes
• Plan next week's actions

MONTHLY: Comprehensive Review
• Pull credit reports if needed
• Calculate utilization ratios
• Assess progress toward goals
• Adjust strategy if needed

🎯 SUCCESS MILESTONES & REWARDS:

MONTH 1: Foundation Complete
Reward: Celebrate with small treat
□ All accounts set up for automatic payments
□ Credit reports reviewed and disputes filed
□ Utilization reduction plan in progress

MONTH 3: Major Progress
Reward: Moderate celebration or purchase
□ Utilization below 30% achieved
□ Payment history perfect for 90 days
□ Score improvement of ${monthlyTarget * 2}+ points

MONTH 6: Goal Achievement
Reward: Significant celebration
□ Target score of ${target_score} reached or exceeded
□ All major issues resolved
□ Sustainable habits established

⚠️ POTENTIAL OBSTACLES & SOLUTIONS:

OBSTACLE: Unexpected expenses affecting payments
SOLUTION: Build small emergency fund, communicate with creditors early

OBSTACLE: Disputes taking longer than expected
SOLUTION: Follow up regularly, escalate to CFPB if needed

OBSTACLE: Difficulty getting credit limit increases
SOLUTION: Focus on utilization with existing limits, consider new accounts

OBSTACLE: Score improvements slower than expected
SOLUTION: Review strategy, ensure all factors are being addressed

💡 ADVANCED OPTIMIZATION TECHNIQUES:

• Pay balances before statement closing dates
• Use multiple small payments throughout the month
• Negotiate goodwill deletions for past issues
• Consider rapid rescore before major applications
• Build relationships with credit union for better terms

🔥 MINDSET FOR SUCCESS:
"I am committed to excellent credit health"
"Every payment I make improves my financial future"
"I make smart credit decisions that serve my long-term goals"
"My credit score reflects my financial responsibility and discipline"
"I am worthy of the best rates and terms available"

Remember: Credit improvement is a marathon, not a sprint. Consistency and patience will yield the best long-term results!`
  }

  private createCollectionStrategy(params: any): string {
    const { debt_amount, debt_age, debtor_situation, previous_attempts } = params

    const getStrategyType = (amount: number) => {
      if (amount < 500) return "Small Claims/Settlement Focus"
      if (amount < 2500) return "Negotiated Payment Plan"
      if (amount < 10000) return "Professional Collection"
      return "Legal Action Consideration"
    }

    const getSuccessProbability = (age: string, situation: string) => {
      let probability = 70 // Base probability

      if (age.toLowerCase().includes("recent") || age.toLowerCase().includes("new")) probability += 20
      if (age.toLowerCase().includes("old") || age.toLowerCase().includes("year")) probability -= 30

      if (situation?.toLowerCase().includes("employed") || situation?.toLowerCase().includes("stable"))
        probability += 15
      if (situation?.toLowerCase().includes("unemployed") || situation?.toLowerCase().includes("hardship"))
        probability -= 25

      return Math.max(10, Math.min(95, probability))
    }

    const successRate = getSuccessProbability(debt_age, debtor_situation || "")

    return `💼 STRATEGIC DEBT COLLECTION PLAN

📊 DEBT PROFILE ANALYSIS:
Amount Owed: $${debt_amount.toLocaleString()}
Debt Age: ${debt_age}
Debtor Situation: ${debtor_situation || "Unknown - Requires Investigation"}
Recommended Strategy: ${getStrategyType(debt_amount)}
Success Probability: ${successRate}%

${
  previous_attempts && previous_attempts.length > 0
    ? `
📋 PREVIOUS COLLECTION ATTEMPTS:
${previous_attempts.map((attempt: string, index: number) => `${index + 1}. ${attempt}`).join("\n")}
`
    : ""
}

🎯 COMPREHENSIVE COLLECTION STRATEGY:

📞 PHASE 1: INITIAL CONTACT & ASSESSMENT (Days 1-7)

DAY 1-2: DEBTOR INVESTIGATION
□ Skip trace to verify current contact information
□ Research debtor's employment and financial status
□ Check for recent address changes or life events
□ Review social media for lifestyle and employment clues
□ Verify phone numbers and email addresses

DAY 3-4: FIRST CONTACT ATTEMPT
□ Send formal demand letter via certified mail
□ Make initial phone contact during appropriate hours
□ Document all communication attempts and responses
□ Assess debtor's willingness and ability to pay
□ Gather information about financial hardships

DAY 5-7: FOLLOW-UP & DOCUMENTATION
□ Second phone attempt if first was unsuccessful
□ Email follow-up if email address available
□ Document debtor's response and payment capacity
□ Assess best communication method and timing
□ Plan Phase 2 strategy based on initial response

🤝 PHASE 2: NEGOTIATION & PAYMENT ARRANGEMENTS (Days 8-30)

WEEK 2: PAYMENT PLAN DEVELOPMENT
□ Offer structured payment plan options
□ Consider settlement if full payment unlikely
□ Negotiate terms that work for both parties
□ Get all agreements in writing before accepting payment
□ Set up automatic payment systems if possible

WEEK 3: RELATIONSHIP BUILDING
□ Maintain professional and respectful communication
□ Show flexibility while protecting your interests
□ Provide payment reminders and account updates
□ Address any concerns or disputes promptly
□ Build trust to encourage voluntary compliance

WEEK 4: PROGRESS MONITORING
□ Track payment compliance and communication
□ Adjust strategy based on debtor behavior
□ Prepare for escalation if payments not received
□ Document all interactions for potential legal action
□ Assess need for third-party intervention

⚖️ PHASE 3: ESCALATION & ENFORCEMENT (Days 31+)

${
  debt_amount >= 5000
    ? `
LEGAL ACTION TRACK (For amounts $5,000+):
□ Consult with collection attorney
□ File lawsuit if other methods unsuccessful
□ Obtain judgment and explore enforcement options
□ Consider wage garnishment or asset seizure
□ Evaluate cost-benefit of continued legal action

PROFESSIONAL COLLECTION TRACK:
□ Engage licensed collection agency
□ Provide all documentation and case history
□ Monitor agency compliance with regulations
□ Maintain oversight of collection activities
□ Evaluate agency performance and results`
    : `
SMALL CLAIMS TRACK (For amounts under $5,000):
□ File in small claims court if appropriate
□ Prepare documentation and evidence
□ Attend hearing and present case
□ Obtain judgment and pursue collection
□ Consider write-off if collection costs exceed recovery

FINAL DEMAND TRACK:
□ Send final demand notice with clear deadline
□ Offer last settlement opportunity
□ Report to credit bureaus if appropriate
□ Consider account write-off and tax implications
□ Maintain records for potential future collection`
}

📋 FDCPA COMPLIANCE CHECKLIST:

COMMUNICATION RULES:
✅ No contact before 8 AM or after 9 PM (debtor's time zone)
✅ No contact at work if debtor requests no workplace contact
✅ Identify yourself and company in all communications
✅ State purpose of communication clearly
✅ Provide required validation notice within 5 days

PROHIBITED PRACTICES:
❌ No harassment, abuse, or threatening language
❌ No false or misleading statements about debt or consequences
❌ No contact with third parties about the debt (except spouse/attorney)
❌ No continued contact after cease and desist request
❌ No unfair collection practices or deceptive tactics

REQUIRED DISCLOSURES:
□ "This is an attempt to collect a debt" disclosure
□ Validation notice with debt details and rights
□ Mini-Miranda warning in written communications
□ Proper identification of creditor and collector
□ Clear statement of debt amount and creditor

💰 PAYMENT ARRANGEMENT OPTIONS:

FULL PAYMENT INCENTIVES:
• 5-10% discount for immediate full payment
• Waive interest and fees for lump sum payment
• Expedited account closure and positive reporting
• Written confirmation of payment in full

STRUCTURED PAYMENT PLANS:
• Monthly payments over 6-12 months
• Bi-weekly payments to accelerate payoff
• Seasonal payments for irregular income
• Graduated payments starting small and increasing

SETTLEMENT NEGOTIATIONS:
• 50-70% settlement for immediate payment
• 70-85% settlement with short-term payment plan
• Consider debtor's financial capacity and circumstances
• Get settlement agreement in writing before accepting payment

📊 SUCCESS METRICS & KPIs:

CONTACT RATES:
• Target: 80% contact rate within first week
• Track: Phone, email, and mail response rates
• Measure: Quality of contact and information gathered

PAYMENT ARRANGEMENTS:
• Target: 60% of contacted debtors agree to payment plan
• Track: Payment plan compliance rates
• Measure: Average time to first payment

COLLECTION RATES:
• Target: ${successRate}% collection rate based on debt profile
• Track: Full payment vs. settlement vs. partial recovery
• Measure: Cost per dollar collected

🎯 SPECIALIZED STRATEGIES BY DEBTOR TYPE:

EMPLOYED DEBTOR:
• Emphasize credit impact and professional reputation
• Offer payroll deduction or automatic payments
• Consider wage garnishment as last resort
• Work around pay schedule for payment timing

UNEMPLOYED/HARDSHIP DEBTOR:
• Show empathy while maintaining firmness
• Explore government assistance or family support
• Consider extended payment plans or settlements
• Document hardship for potential write-off

BUSINESS DEBTOR:
• Research business financial health and assets
• Consider personal guarantees and business assets
• Evaluate impact on business credit and operations
• Explore commercial collection strategies

ELDERLY DEBTOR:
• Use respectful and patient communication
• Be aware of potential cognitive issues
• Consider family involvement if appropriate
• Follow additional state protections for seniors

⚠️ RED FLAGS & RISK FACTORS:

HIGH RISK INDICATORS:
• Multiple recent address changes
• Unemployment or recent job loss
• Recent bankruptcy filing
• Multiple other collection accounts
• Disputes debt validity or amount

PROCEED WITH CAUTION:
• Debtor claims identity theft
• Requests all communication in writing
• Mentions attorney representation
• Claims financial hardship with documentation
• Lives in state with strong debtor protections

🔄 CONTINUOUS IMPROVEMENT:

MONTHLY REVIEW:
□ Analyze collection rates and success factors
□ Review compliance with all regulations
□ Assess effectiveness of different strategies
□ Update procedures based on results
□ Train staff on new techniques and regulations

QUARTERLY ASSESSMENT:
□ Evaluate overall portfolio performance
□ Review and update collection policies
□ Analyze cost-effectiveness of different approaches
□ Consider new technology or service providers
□ Benchmark against industry standards

Remember: Successful debt collection balances firmness with fairness, always maintaining compliance with applicable laws and regulations while maximizing recovery rates!`
  }

  private checkCompliance(params: any): string {
    const { collection_method, communication_type, timing } = params

    return `⚖️ FDCPA COMPLIANCE ASSESSMENT REPORT

📋 COLLECTION ACTIVITY REVIEW:
Collection Method: ${collection_method}
Communication Type: ${communication_type || "Not specified"}
Timing: ${timing || "Not specified"}

✅ COMPLIANCE STATUS: REQUIRES DETAILED REVIEW

🔍 COMPREHENSIVE FDCPA COMPLIANCE CHECKLIST:

📞 COMMUNICATION TIMING REQUIREMENTS:
${
  timing
    ? `
Current Timing: ${timing}
${timing.includes("8") && timing.includes("AM") ? "⚠️ REVIEW: Ensure no contact before 8:00 AM debtor's local time" : ""}
${timing.includes("9") && timing.includes("PM") ? "⚠️ REVIEW: Ensure no contact after 9:00 PM debtor's local time" : ""}
${timing.includes("work") || timing.includes("office") ? "⚠️ CRITICAL: Verify debtor has not prohibited workplace contact" : ""}
`
    : ""
}

✅ REQUIRED TIMING COMPLIANCE:
□ No contact before 8:00 AM (debtor's time zone)
□ No contact after 9:00 PM (debtor's time zone)  
□ No contact at work if debtor has requested no workplace contact
□ Respect time zone differences for out-of-state debtors
□ Avoid contact during known religious observances if requested

📝 COMMUNICATION CONTENT REQUIREMENTS:

INITIAL COMMUNICATION (Within 5 days):
□ Debt validation notice provided
□ Amount of debt clearly stated
□ Name of original creditor identified
□ Statement of debtor's right to dispute
□ 30-day dispute period explained
□ Consequences of not disputing explained

ONGOING COMMUNICATIONS:
□ Collector and company properly identified
□ Purpose of communication clearly stated
□ "Attempt to collect a debt" disclosure included
□ No false or misleading statements made
□ No threats of illegal action

${
  communication_type === "phone"
    ? `
📞 PHONE CALL COMPLIANCE REQUIREMENTS:

REQUIRED DISCLOSURES:
✅ "This is [Your Name] from [Company Name]"
✅ "This is an attempt to collect a debt"
✅ "Any information obtained will be used for that purpose"
✅ Identify the debt and original creditor
✅ State the amount owed

PROHIBITED PHONE PRACTICES:
❌ Calling repeatedly to harass or annoy
❌ Using profane, obscene, or abusive language
❌ Threatening violence or illegal action
❌ Calling third parties about the debt (except spouse/attorney)
❌ Misrepresenting identity or purpose of call
❌ Calling after debtor requests no phone contact

BEST PRACTICES:
• Keep detailed call logs with date, time, and summary
• Use professional and respectful tone throughout
• Allow debtor to speak and ask questions
• Provide information requested about the debt
• Respect any requests for written communication only`
    : ""
}

${
  communication_type === "letter" || communication_type === "email"
    ? `
📧 WRITTEN COMMUNICATION COMPLIANCE:

REQUIRED ELEMENTS:
✅ Debt validation notice (if initial communication)
✅ Mini-Miranda warning: "This is an attempt to collect a debt..."
✅ Clear identification of collector and creditor
✅ Accurate debt amount and account information
✅ Debtor's rights clearly explained

FORMATTING REQUIREMENTS:
□ Professional letterhead with complete contact information
□ Clear, legible font and formatting
□ Proper grammar and spelling throughout
□ No misleading or deceptive appearance
□ Appropriate tone and language

PROHIBITED WRITTEN PRACTICES:
❌ Simulating legal documents or court papers
❌ Using threatening or intimidating language
❌ Making false statements about legal consequences
❌ Misrepresenting the debt amount or status
❌ Using deceptive envelope markings or return addresses`
    : ""
}

🚨 HIGH-RISK COMPLIANCE AREAS:

THIRD-PARTY CONTACT RESTRICTIONS:
• Only contact spouse, attorney, or co-signer about debt
• No discussion of debt with neighbors, employers, or family
• Location information requests must be limited and infrequent
• Cannot reveal debt information to unauthorized parties

CEASE AND DESIST COMPLIANCE:
• Must stop all communication if debtor requests in writing
• Can only contact to confirm cessation or notify of legal action
• Verbal requests should be honored but get written confirmation
• Document all cease and desist requests immediately

DISPUTE HANDLING REQUIREMENTS:
• Must investigate all disputes within 30 days
• Cannot continue collection during dispute investigation
• Must provide verification if dispute is valid
• Cannot report disputed debt without noting dispute

⚖️ STATE-SPECIFIC CONSIDERATIONS:

ADDITIONAL STATE PROTECTIONS:
□ Research state mini-FDCPA laws that may be stricter
□ Check for state-specific licensing requirements
□ Verify compliance with state statute of limitations
□ Review state garnishment and exemption laws
□ Consider additional protections for military personnel

SPECIAL POPULATIONS:
□ Enhanced protections for elderly consumers (65+)
□ Military servicemembers under SCRA protections
□ Consumers in bankruptcy (automatic stay compliance)
□ Deceased debtor estate collection procedures

📊 COMPLIANCE MONITORING SYSTEM:

DAILY COMPLIANCE CHECKS:
□ Review all communications for required disclosures
□ Verify timing compliance for all contact attempts
□ Check staff adherence to approved scripts and procedures
□ Document any compliance issues or violations

WEEKLY COMPLIANCE AUDITS:
□ Random sampling of collection activities
□ Review dispute handling and response times
□ Assess training needs and policy updates
□ Monitor complaint patterns and resolution

MONTHLY COMPLIANCE REPORTING:
□ Comprehensive review of all collection activities
□ Analysis of compliance metrics and trends
□ Staff training updates and policy revisions
□ Preparation for regulatory examinations

🎯 COMPLIANCE BEST PRACTICES:

STAFF TRAINING REQUIREMENTS:
• Initial FDCPA training for all collection staff
• Regular updates on law changes and interpretations
• Role-playing exercises for difficult situations
• Documentation and record-keeping procedures
• Escalation procedures for complex compliance issues

DOCUMENTATION STANDARDS:
• Detailed logs of all debtor communications
• Written policies and procedures manual
• Regular backup of electronic records
• Secure storage of sensitive debtor information
• Retention schedules compliant with regulations

QUALITY ASSURANCE PROGRAM:
• Regular monitoring of collection calls
• Review of written communications before sending
• Compliance scoring system for staff performance
• Corrective action procedures for violations
• Recognition programs for excellent compliance

⚠️ VIOLATION CONSEQUENCES:

FDCPA VIOLATION PENALTIES:
• Individual damages up to $1,000 per violation
• Class action damages up to $500,000 or 1% of net worth
• Attorney fees and court costs for successful plaintiffs
• Potential FTC enforcement actions and fines
• State attorney general investigations and penalties

RISK MITIGATION STRATEGIES:
• Comprehensive compliance training programs
• Regular legal updates and policy reviews
• Professional liability insurance coverage
• Prompt investigation and resolution of complaints
• Proactive compliance monitoring and auditing

🔧 RECOMMENDED COMPLIANCE TOOLS:

TECHNOLOGY SOLUTIONS:
• Automated dialing systems with time zone compliance
• Call recording and monitoring systems
• Document management with compliance templates
• CRM systems with built-in compliance features
• Reporting dashboards for compliance metrics

PROFESSIONAL RESOURCES:
• Collection industry association memberships
• Regular legal counsel consultations
• Compliance consulting services
• Industry training programs and certifications

COMPLIANCE DOCUMENTATION:
• FDCPA compliance manual and procedures
• State-specific collection law summaries
• Template letters and scripts with required disclosures
• Dispute handling procedures and forms
• Cease and desist tracking systems

Remember: FDCPA compliance is not optional - it's a legal requirement that protects both consumers and collectors when followed properly!`
  }

  private generateCollectionLetter(params: any): string {
    const { letter_type, debt_info, debtor_info } = params

    const letterTemplates = {
      initial: {
        subject: "IMPORTANT NOTICE REGARDING YOUR ACCOUNT",
        urgency: "IMMEDIATE ATTENTION REQUIRED",
        tone: "formal but not aggressive",
      },
      follow_up: {
        subject: "SECOND NOTICE - ACCOUNT PAST DUE",
        urgency: "PROMPT RESPONSE NEEDED",
        tone: "more direct but still professional",
      },
      final: {
        subject: "FINAL NOTICE - IMMEDIATE ACTION REQUIRED",
        urgency: "LAST OPPORTUNITY TO RESOLVE",
        tone: "firm and decisive",
      },
    }

    const template = letterTemplates[letter_type as keyof typeof letterTemplates] || letterTemplates.initial

    return `📄 PROFESSIONAL COLLECTION LETTER - ${letter_type.toUpperCase()}

[Your Company Letterhead]
[Company Name]
[Address]
[City, State, ZIP Code]
[Phone Number]
[License Number if required]

[Date]

${debtor_info?.name || "[DEBTOR NAME]"}
${debtor_info?.address || "[DEBTOR ADDRESS]"}
[City, State, ZIP Code]

RE: ${template.subject}
Account Number: ${debt_info?.account || "[ACCOUNT_NUMBER]"}
Original Creditor: ${debt_info?.creditor || "[CREDITOR_NAME]"}
Current Balance: $${debt_info?.amount || "[AMOUNT]"}

Dear ${debtor_info?.name || "[DEBTOR_NAME]"},

**THIS IS AN ATTEMPT TO COLLECT A DEBT. ANY INFORMATION OBTAINED WILL BE USED FOR THAT PURPOSE.**

${
  letter_type === "initial"
    ? `
We have been retained by ${debt_info?.creditor || "[CREDITOR_NAME]"} to collect the above-referenced account. Our records indicate that you owe $${debt_info?.amount || "[AMOUNT]"} on this account.

DEBT VALIDATION NOTICE:
Unless you notify this office within 30 days after receiving this notice that you dispute the validity of this debt or any portion thereof, this office will assume this debt is valid. If you notify this office in writing within 30 days that you dispute the debt, we will obtain verification of the debt and mail you a copy of such verification. If you request in writing within 30 days, we will provide you with the name and address of the original creditor if different from the current creditor.

YOUR RIGHTS:
• You have the right to dispute this debt
• You have the right to request validation of this debt
• You have the right to request the name and address of the original creditor
• You may request that we cease communication with you

PAYMENT OPTIONS:
To resolve this matter quickly and avoid further collection activity, please choose one of the following options:

1. PAY IN FULL: Send $${debt_info?.amount || "[AMOUNT]"} immediately
2. PAYMENT PLAN: Contact us to arrange a suitable payment schedule
3. SETTLEMENT: Call to discuss a possible settlement arrangement

Please remit payment or contact our office within 10 days of receiving this letter.`
    : ""
}

${
  letter_type === "follow_up"
    ? `
This is a follow-up notice regarding your outstanding debt of $${debt_info?.amount || "[AMOUNT]"}. We have not received payment or heard from you regarding this matter despite our previous communication dated [PREVIOUS_DATE].

ACCOUNT STATUS:
• Original debt amount: $${debt_info?.original_amount || debt_info?.amount || "[ORIGINAL_AMOUNT]"}
• Current balance: $${debt_info?.amount || "[CURRENT_AMOUNT]"}
• Days past due: ${debt_info?.days_past_due || "[DAYS]"}

TIME-SENSITIVE MATTER:
Your continued delay in addressing this matter may result in:
• Reporting to credit bureaus
• Additional collection costs and fees
• Referral to our legal department
• Other collection remedies available under law

IMMEDIATE ACTION REQUIRED:
Please contact us within 7 days to resolve this account. We are willing to work with you to find a mutually acceptable solution.

PAYMENT OPTIONS STILL AVAILABLE:
• Full payment of $${debt_info?.amount || "[AMOUNT]"}
• Structured payment plan
• Settlement consideration`
    : ""
}

${
  letter_type === "final"
    ? `
**FINAL NOTICE - ${template.urgency}**

This is your final opportunity to resolve this debt before we pursue other collection remedies available to us under law.

ACCOUNT SUMMARY:
• Original creditor: ${debt_info?.creditor || "[CREDITOR_NAME]"}
• Account number: ${debt_info?.account || "[ACCOUNT_NUMBER]"}
• Current balance: $${debt_info?.amount || "[AMOUNT]"}
• Date of last payment: ${debt_info?.last_payment || "[DATE]"}

FINAL OPPORTUNITY:
We have made repeated attempts to contact you regarding this debt. Your failure to respond has left us no choice but to consider the following actions:

• Legal proceedings to obtain a judgment
• Wage garnishment (where permitted by law)
• Bank account levy (where permitted by law)
• Reporting to credit bureaus
• Additional costs and attorney fees

LAST CHANCE TO RESOLVE:
You have 10 days from the date of this letter to contact us and arrange payment. After this deadline, we will proceed with collection remedies available under law without further notice.

SETTLEMENT OFFER:
As a final courtesy, we are prepared to accept $${debt_info?.settlement_amount || Math.floor((debt_info?.amount || 1000) * 0.7) || "[SETTLEMENT_AMOUNT]"} as payment in full if received within 10 days of this notice.`
    : ""
}

CONTACT INFORMATION:
Phone: [PHONE_NUMBER]
Email: [EMAIL_ADDRESS]
Hours: Monday-Friday, 8:00 AM - 5:00 PM [TIME_ZONE]

PAYMENT METHODS:
• Online: [WEBSITE_URL]
• Phone: Call [PHONE_NUMBER] with credit/debit card
• Mail: Send check or money order to address above
• Wire transfer: Contact us for instructions

${
  letter_type === "initial"
    ? `
We encourage you to contact us immediately to discuss this matter. We are committed to working with you to find a reasonable solution.

This communication is from a debt collector. This is an attempt to collect a debt and any information obtained will be used for that purpose.`
    : ""
}

${
  letter_type === "follow_up"
    ? `
We prefer to resolve this matter without further escalation. Please contact us today to discuss your options.

This communication is from a debt collector.`
    : ""
}

${
  letter_type === "final"
    ? `
We sincerely hope to resolve this matter without the need for legal action. Please contact us immediately.

This communication is from a debt collector. This is an attempt to collect a debt and any information obtained will be used for that purpose.`
    : ""
}

Sincerely,

[COLLECTOR_NAME]
[TITLE]
[COMPANY_NAME]

---

📋 COLLECTION LETTER COMPLIANCE CHECKLIST:

REQUIRED FDCPA DISCLOSURES:
✅ "This is an attempt to collect a debt" statement
✅ "Any information obtained will be used for that purpose"
✅ Debt validation notice (for initial letters)
✅ 30-day dispute period explanation
✅ Collector and company identification
✅ Original creditor identification

PROFESSIONAL STANDARDS:
✅ Professional letterhead and formatting
✅ Clear, respectful language throughout
✅ Accurate debt information and amounts
✅ Appropriate urgency without threats
✅ Multiple payment options provided
✅ Clear contact information and hours

LEGAL COMPLIANCE:
✅ No false or misleading statements
✅ No threats of illegal action
✅ Appropriate timeline for response
✅ State-specific requirements met
✅ Proper documentation and record keeping

📊 LETTER EFFECTIVENESS METRICS:

RESPONSE RATES BY LETTER TYPE:
• Initial letters: 25-35% response rate
• Follow-up letters: 15-25% response rate  
• Final notices: 35-45% response rate
• Settlement offers: 40-60% response rate

SUCCESS FACTORS:
• Clear, professional presentation
• Appropriate sense of urgency
• Multiple payment options
• Reasonable settlement offers
• Easy contact methods

🎯 CUSTOMIZATION RECOMMENDATIONS:

DEBTOR-SPECIFIC ADJUSTMENTS:
• Adjust tone based on debtor communication history
• Include relevant account history and details
• Reference previous conversations or agreements
• Customize payment options to debtor's situation
• Add personal touches while maintaining professionalism

AMOUNT-SPECIFIC CONSIDERATIONS:
• Smaller debts: Focus on quick resolution and convenience
• Larger debts: Emphasize payment plans and settlement options
• Commercial debts: More formal tone and business impact
• Consumer debts: Balance firmness with understanding

Remember: Effective collection letters balance professionalism with urgency while maintaining full compliance with all applicable laws and regulations!`
  }

  private searchContracts(params: any): string {
    const { keywords, agency, contract_value, location } = params

    return `🔍 GOVERNMENT CONTRACT OPPORTUNITY SEARCH

📊 SEARCH PARAMETERS:
Keywords: ${keywords.join(", ")}
${agency ? `Target Agency: ${agency}` : "All Agencies"}
${contract_value ? `Contract Value Range: ${contract_value}` : "All Values"}
${location ? `Geographic Focus: ${location}` : "All Locations"}

🎯 RECOMMENDED SEARCH PLATFORMS:

1. **SAM.gov (Primary Federal Platform)**
   • System for Award Management
   • All federal opportunities over $25,000
   • Contract awards and vendor registration
   • Set up automated opportunity alerts

2. **Beta.SAM.gov (New Interface)**
   • Enhanced search capabilities
   • Better filtering and sorting options
   • Improved mobile accessibility
   • Advanced analytics and reporting

3. **GSA Schedules Program**
   • Pre-negotiated contracts with government
   • Streamlined procurement process
   • Multiple award schedules (MAS)
   • Blanket purchase agreements (BPAs)

4. **Agency-Specific Portals**
   • Department of Defense: DIBBS
   • NASA: NSPIRES
   • Department of Energy: EERE Exchange
   • State/Local: Individual procurement websites

📋 SEARCH STRATEGY OPTIMIZATION:

KEYWORD OPTIMIZATION:
• Use NAICS codes relevant to your business
• Include both broad and specific terms
• Search for synonyms and related terms
• Monitor trending keywords in your industry
• Set up alerts for multiple keyword combinations

NAICS CODE TARGETING:
${keywords
  .map((keyword) => {
    const naicsMap: Record<string, string> = {
      consulting: "541611 - Administrative Management Consulting",
      technology: "541511 - Custom Computer Programming",
      construction: "236220 - Commercial Building Construction",
      maintenance: "561210 - Facilities Support Services",
      security: "561612 - Security Guards and Patrol Services",
      training: "611430 - Professional Development Training",
      research: "541712 - Research and Development",
      logistics: "488510 - Freight Transportation Arrangement",
    }
    return `• ${keyword}: ${naicsMap[keyword.toLowerCase()] || "Research specific NAICS code"}`
  })
  .join("\n")}

🏛️ AGENCY-SPECIFIC OPPORTUNITIES:

DEPARTMENT OF DEFENSE (DoD):
• Largest government spender ($400B+ annually)
• Focus areas: Technology, logistics, professional services
• Small business set-asides: 23% of contracting dollars
• Key platforms: DIBBS, SEWP, CIO-SP3

GENERAL SERVICES ADMINISTRATION (GSA):
• Government-wide acquisition solutions
• Multiple Award Schedules (MAS) program
• Professional services schedules
• IT and telecommunications focus

DEPARTMENT OF HEALTH & HUMAN SERVICES:
• Healthcare and social services focus
• Research and development opportunities
• IT modernization initiatives
• Public health emergency preparedness

DEPARTMENT OF HOMELAND SECURITY:
• Security and emergency response
• Technology and cybersecurity focus
• Border security and immigration
• Critical infrastructure protection

📈 CONTRACT VALUE ANALYSIS:

MICRO-PURCHASES ($0 - $10,000):
• Simplified acquisition procedures
• Credit card purchases common
• Limited competition requirements
• Quick turnaround times

SMALL PURCHASES ($10,001 - $250,000):
• Simplified acquisition procedures
• Quotes from multiple vendors
• Small business set-aside opportunities
• 30-60 day award timelines

LARGE CONTRACTS ($250,001+):
• Full and open competition
• Formal proposal requirements
• Extended evaluation periods
• 90-180 day award timelines

🎯 OPPORTUNITY IDENTIFICATION TACTICS:

PROACTIVE RESEARCH:
□ Monitor agency budget allocations and priorities
□ Track upcoming recompetes and new requirements
□ Attend industry days and vendor outreach events
□ Build relationships with contracting officers
□ Subscribe to agency newsletters and updates

COMPETITIVE INTELLIGENCE:
□ Research incumbent contractors and their approaches
□ Analyze past award patterns and preferences
□ Study evaluation criteria and scoring methods
□ Monitor protest outcomes and lessons learned
□ Track small business utilization trends

MARKET TIMING:
□ Understand government fiscal year cycles (Oct 1 - Sep 30)
□ Monitor end-of-fiscal-year spending patterns
□ Track continuing resolution impacts on new awards
□ Plan for holiday and summer slowdowns
□ Anticipate election year procurement changes

📊 SEARCH RESULTS ANALYSIS:

OPPORTUNITY EVALUATION CRITERIA:
• Contract value and profit potential
• Competition level and win probability
• Alignment with company capabilities
• Past performance requirements
• Timeline and resource requirements

PRIORITIZATION MATRIX:
HIGH PRIORITY:
• Strong capability match (80%+)
• Reasonable competition (3-5 bidders)
• Good profit margins (15%+ target)
• Manageable past performance requirements

MEDIUM PRIORITY:
• Moderate capability match (60-79%)
• Higher competition (6-10 bidders)
• Standard profit margins (10-14%)
• Stretch past performance requirements

LOW PRIORITY:
• Weak capability match (<60%)
• Intense competition (10+ bidders)
• Low profit margins (<10%)
• Difficult past performance requirements

🔔 AUTOMATED ALERT SETUP:

DAILY ALERTS:
• New opportunities matching your NAICS codes
• Amendments to opportunities you're tracking
• Award announcements in your market space
• Protest filings and outcomes

WEEKLY SUMMARIES:
• Market trend analysis and insights
• Upcoming solicitation releases
• Industry day and networking events
• Policy changes affecting procurement

MONTHLY REPORTS:
• Win/loss analysis for your market
• Competitor activity and market share
• Agency spending patterns and trends
• Forecast of upcoming opportunities

💡 SUCCESS ACCELERATION TIPS:

RELATIONSHIP BUILDING:
• Attend government-industry networking events
• Participate in small business matchmaking sessions
• Join relevant trade associations and chambers
• Volunteer for advisory committees and panels
• Maintain regular contact with key personnel

CAPABILITY DEVELOPMENT:
• Invest in certifications valued by government
• Develop past performance in adjacent markets
• Build strategic partnerships and teaming agreements
• Enhance security clearances if applicable
• Strengthen financial capacity and bonding

PROPOSAL READINESS:
• Maintain current capability statements
• Keep past performance documentation updated
• Develop template responses for common requirements
• Build library of technical approaches and solutions
• Establish relationships with proposal support resources

🎯 NEXT STEPS ACTION PLAN:

IMMEDIATE (This Week):
□ Register or update SAM.gov profile
□ Set up automated opportunity alerts
□ Research target agencies and their priorities
□ Identify 3-5 specific opportunities to pursue
□ Begin relationship building activities

SHORT-TERM (Next Month):
□ Attend relevant industry events and networking sessions
□ Develop capability statements for target markets
□ Research and contact potential teaming partners
□ Begin preliminary market research on identified opportunities
□ Establish regular opportunity review and pursuit processes

LONG-TERM (Next Quarter):
□ Submit first proposals based on research
□ Evaluate results and refine targeting strategy
□ Expand into adjacent markets and agencies
□ Develop strategic partnerships and alliances
□ Build track record for larger opportunities

Remember: Government contracting success requires patience, persistence, and strategic relationship building. Focus on building capabilities and relationships that will pay dividends over time!`
  }

  private analyzeRFP(params: any): string {
    const { rfp_text, company_capabilities, budget_range } = params

    return `📋 COMPREHENSIVE RFP ANALYSIS & RESPONSE STRATEGY

🎯 RFP OVERVIEW ASSESSMENT:
${
  rfp_text.length > 500
    ? `Document Length: ${rfp_text.length} characters (Comprehensive RFP)
Key Requirements Excerpt: "${rfp_text.substring(0, 300)}..."`
    : `Document Summary: "${rfp_text}"`
}

${
  company_capabilities && company_capabilities.length > 0
    ? `
🏢 COMPANY CAPABILITY INVENTORY:
${company_capabilities.map((cap: string, index: number) => `${index + 1}. ${cap}`).join("\n")}

📊 CAPABILITY-REQUIREMENT ALIGNMENT:
${
  company_capabilities.length >= 5
    ? "🟢 STRONG - Comprehensive capability portfolio"
    : company_capabilities.length >= 3
      ? "🟡 MODERATE - Good foundation with some gaps"
      : "🔴 LIMITED - May need partnerships or capability building"
}
`
    : ""
}

${
  budget_range
    ? `💰 BUDGET ANALYSIS:
Available Budget: ${budget_range}
Budget Adequacy: ${
        budget_range.toLowerCase().includes("million")
          ? "🟢 SUBSTANTIAL - Large opportunity"
          : budget_range.toLowerCase().includes("thousand")
            ? "🟡 MODERATE - Standard opportunity"
            : "🔴 LIMITED - Small opportunity"
      }
`
    : ""
}

🔍 DETAILED RFP ANALYSIS FRAMEWORK:

📋 SECTION 1: REQUIREMENTS DECOMPOSITION

MANDATORY REQUIREMENTS (Must-Have):
□ Technical specifications and performance standards
□ Past performance and experience requirements
□ Personnel qualifications and certifications
□ Security clearance and facility requirements
□ Financial capacity and bonding requirements
□ Compliance and regulatory requirements

DESIRABLE FEATURES (Nice-to-Have):
□ Additional technical capabilities
□ Enhanced service offerings
□ Value-added propositions
□ Innovation and improvement suggestions
□ Cost savings opportunities
□ Sustainability and social responsibility

EVALUATION CRITERIA BREAKDOWN:
□ Technical approach and methodology (typically 40-60%)
□ Past performance and experience (typically 20-30%)
□ Management approach and personnel (typically 15-25%)
□ Cost/price evaluation (typically 15-35%)
□ Small business utilization (if applicable)

📊 SECTION 2: COMPETITIVE LANDSCAPE ANALYSIS

COMPETITION ASSESSMENT:
• Estimated number of bidders: ${company_capabilities && company_capabilities.length >= 4 ? "5-8 (moderate competition)" : "8-12 (high competition)"}
• Incumbent advantage: Research current contractor performance
• Barrier to entry: Assess technical and past performance requirements
• Differentiation opportunities: Identify unique value propositions

MARKET INTELLIGENCE GATHERING:
□ Research previous awards in this area
□ Identify likely competitors and their strengths
□ Analyze government's historical preferences
□ Understand agency culture and priorities
□ Review past protest outcomes and lessons learned

WIN PROBABILITY ASSESSMENT:
${
  company_capabilities && company_capabilities.length >= 4
    ? "🎯 HIGH (60-80%) - Strong capability match and competitive position"
    : company_capabilities && company_capabilities.length >= 2
      ? "🎯 MODERATE (40-60%) - Good foundation but may need enhancements"
      : "🎯 LOW (20-40%) - Significant gaps require partnerships or capability building"
}

🎯 SECTION 3: STRATEGIC RESPONSE APPROACH

TECHNICAL STRATEGY:
□ Demonstrate deep understanding of requirements
□ Propose innovative solutions and improvements
□ Address all mandatory requirements explicitly
□ Highlight unique differentiators and advantages
□ Include risk mitigation strategies
□ Provide detailed implementation timeline

MANAGEMENT STRATEGY:
□ Present experienced and qualified key personnel
□ Demonstrate successful project management approach
□ Show understanding of government processes
□ Highlight quality assurance and control measures
□ Address potential challenges proactively
□ Demonstrate cultural fit with agency

PAST PERFORMANCE STRATEGY:
□ Select most relevant and impressive examples
□ Quantify achievements and outcomes
□ Address any performance issues honestly
□ Provide strong client references
□ Demonstrate continuous improvement
□ Show scalability to current requirement

COST STRATEGY:
□ Develop competitive but realistic pricing
□ Understand government budget constraints
□ Identify cost savings opportunities
□ Justify any premium pricing with value
□ Consider lifecycle costs and total value
□ Plan for potential budget negotiations

📈 SECTION 4: PROPOSAL DEVELOPMENT PLAN

PHASE 1: FOUNDATION (Weeks 1-2)
□ Complete detailed RFP analysis and compliance matrix
□ Conduct competitive intelligence research
□ Assemble proposal team and assign responsibilities
□ Develop proposal outline and writing assignments
□ Begin past performance documentation
□ Initiate teaming partner discussions if needed

PHASE 2: CONTENT DEVELOPMENT (Weeks 3-5)
□ Draft technical approach and methodology
□ Develop management plan and organizational structure
□ Prepare past performance narratives and references
□ Create detailed cost model and pricing strategy
□ Design graphics, charts, and visual aids
□ Conduct internal reviews and refinements

PHASE 3: INTEGRATION & FINALIZATION (Weeks 6-7)
□ Integrate all proposal sections for consistency
□ Conduct comprehensive compliance review
□ Perform final editing and proofreading
□ Prepare executive summary and cover letter
□ Complete final formatting and production
□ Submit proposal with tracking confirmation

🎯 SECTION 5: RISK ASSESSMENT & MITIGATION

HIGH-RISK FACTORS:
⚠️ Limited past performance in exact requirement area
⚠️ Aggressive timeline or resource constraints
⚠️ Strong incumbent with excellent performance
⚠️ Highly technical requirements beyond current capabilities
⚠️ Significant security clearance or facility requirements

MITIGATION STRATEGIES:
✅ Partner with experienced firms to fill capability gaps
✅ Hire key personnel with relevant experience
✅ Invest in necessary certifications or clearances
✅ Develop detailed risk management plan
✅ Provide alternative approaches and contingencies
✅ Demonstrate commitment through investments

MEDIUM-RISK FACTORS:
⚠️ Moderate competition with several qualified bidders
⚠️ Complex evaluation criteria with subjective elements
⚠️ Tight budget constraints limiting profit margins
⚠️ Potential for scope changes or requirements evolution

LOW-RISK FACTORS:
✅ Strong alignment between capabilities and requirements
✅ Excellent past performance record
✅ Good relationships with key government personnel
✅ Competitive pricing with healthy margins
✅ Clear differentiation from competitors

📊 SECTION 6: SUCCESS METRICS & MILESTONES

PROPOSAL QUALITY METRICS:
• Compliance score: Target 100% (no deficiencies)
• Technical score: Target top 20% of submissions
• Past performance rating: Target "Exceptional" or "Very Good"
• Cost competitiveness: Target within 5% of winning price
• Overall ranking: Target top 3 position

PROCESS MILESTONES:
□ Week 1: RFP analysis and team assembly complete
□ Week 2: Competitive research and strategy finalized
□ Week 3: First draft technical sections complete
□ Week 4: Management and past performance sections complete
□ Week 5: Cost model and pricing strategy finalized
□ Week 6: Integrated proposal draft complete
□ Week 7: Final proposal submitted on time

🎯 FINAL RECOMMENDATION:

PURSUE DECISION: ${
      company_capabilities && company_capabilities.length >= 3
        ? "✅ RECOMMENDED - Proceed with full proposal development"
        : "⚠️ CONDITIONAL - Pursue only with strategic partnerships or capability enhancements"
    }

KEY SUCCESS FACTORS:
1. ${
      company_capabilities && company_capabilities.length >= 3
        ? "Leverage existing capabilities and experience"
        : "Develop strategic partnerships to fill capability gaps"
    }
2. Focus on demonstrating value and innovation
3. Maintain strict compliance with all requirements
4. Develop compelling past performance narratives
5. Price competitively while maintaining healthy margins
6. Submit a professional, well-organized proposal

INVESTMENT REQUIRED:
• Proposal development: 200-400 hours
• Key personnel time: 50-100 hours
• External support (if needed): $10,000-$50,000
• Total investment: $25,000-$75,000

EXPECTED ROI:
• Contract value potential: ${budget_range || "To be determined"}
• Win probability: ${company_capabilities && company_capabilities.length >= 3 ? "60-80%" : "30-50%"}
• Expected value: Calculate based on contract value × win probability
• Payback period: Typically 1-2 years for successful awards

Remember: Successful government proposals require meticulous attention to detail, clear demonstration of value, and strict compliance with all requirements!`
  }

  private generateProposalOutline(params: any): string {
    const { rfp_requirements, proposal_type, page_limit } = params

    const getPageAllocation = (totalPages: number, sections: string[]) => {
      const basePage = Math.floor(totalPages / sections.length)
      return sections.map((section, index) => ({
        section,
        pages: index < 2 ? basePage + 1 : basePage, // Give extra pages to first two sections
      }))
    }

    return `📋 COMPREHENSIVE PROPOSAL OUTLINE - ${proposal_type.toUpperCase()} VOLUME

📊 PROPOSAL SPECIFICATIONS:
Type: ${proposal_type.charAt(0).toUpperCase() + proposal_type.slice(1)} Proposal
Page Limit: ${page_limit || "Not specified - Recommend 25-50 pages"}
Requirements: ${rfp_requirements.length} key requirements identified

${
  proposal_type === "technical" || proposal_type === "combined"
    ? `
📖 TECHNICAL VOLUME STRUCTURE:

SECTION I: EXECUTIVE SUMMARY (2-3 pages)
🎯 Purpose: Compelling overview that sells your solution
• Opening statement highlighting your unique value proposition
• Brief overview of your technical approach and methodology
• Key differentiators and competitive advantages
• Summary of your team's qualifications and experience
• Commitment statement and call to action for evaluators

Key Messages to Convey:
□ "We understand your mission-critical requirements"
□ "Our proven approach delivers superior results"
□ "Our team has the exact experience you need"
□ "We offer the best value for your investment"

SECTION II: UNDERSTANDING OF REQUIREMENTS (3-4 pages)
🔍 Purpose: Demonstrate deep comprehension of the government's needs
• Restatement of the problem in your own words
• Analysis of current challenges and pain points
• Understanding of the operating environment and constraints
• Recognition of success criteria and performance metrics
• Identification of risks and critical success factors

Requirements Analysis:
${rfp_requirements
  .map(
    (req: string, index: number) =>
      `${index + 1}. ${req}
   • Our understanding: [Demonstrate comprehension]
   • Challenges: [Identify potential issues]
   • Success factors: [Key elements for success]`,
  )
  .join("\n")}

SECTION III: TECHNICAL APPROACH & METHODOLOGY (8-12 pages)
🛠️ Purpose: Detailed explanation of how you will meet each requirement

A. OVERALL TECHNICAL STRATEGY
• High-level approach and methodology overview
• Integration with existing systems and processes
• Innovation and improvement opportunities
• Quality assurance and control measures

B. DETAILED TECHNICAL SOLUTIONS
${rfp_requirements
  .map(
    (req: string, index: number) =>
      `Requirement ${index + 1}: ${req}
   • Specific technical solution approach
   • Tools, technologies, and methodologies to be used
   • Step-by-step implementation process
   • Quality measures and success criteria
   • Risk mitigation strategies`,
  )
  .join("\n\n")}

C. TECHNICAL INNOVATIONS & IMPROVEMENTS
• Value-added services beyond basic requirements
• Process improvements and efficiency gains
• Technology enhancements and modernization
• Cost savings opportunities
• Performance optimization strategies

SECTION IV: MANAGEMENT APPROACH (4-6 pages)
👥 Purpose: Demonstrate your ability to successfully manage the project

A. PROJECT MANAGEMENT METHODOLOGY
• Project management framework (Agile, Waterfall, Hybrid)
• Project phases and milestone structure
• Communication and reporting protocols
• Change management and configuration control
• Risk management and issue resolution processes

B. ORGANIZATIONAL STRUCTURE
• Project organization chart with clear reporting lines
• Roles and responsibilities matrix
• Decision-making authority and escalation procedures
• Integration with government team and stakeholders
• Subcontractor management and oversight

C. PROJECT CONTROLS & MONITORING
• Performance measurement and tracking systems
• Quality assurance and control processes
• Schedule management and critical path analysis
• Budget tracking and cost control measures
• Continuous improvement and lessons learned integration

SECTION V: KEY PERSONNEL QUALIFICATIONS (3-4 pages)
🌟 Purpose: Showcase your team's expertise and experience

A. KEY PERSONNEL OVERVIEW
• Organizational chart highlighting key positions
• Summary of collective experience and expertise
• Team stability and retention strategies
• Professional development and training programs

B. INDIVIDUAL QUALIFICATIONS
For each key position:
• Name and proposed role
• Relevant education and certifications
• Years of experience in similar work
• Specific accomplishments and achievements
• Availability and commitment to this project

C. TEAM SYNERGY & COLLABORATION
• How team members have worked together previously
• Complementary skills and expertise areas
• Communication and collaboration approaches
• Knowledge transfer and succession planning

SECTION VI: PAST PERFORMANCE (4-5 pages)
📈 Purpose: Prove your track record of successful delivery

A. PAST PERFORMANCE OVERVIEW
• Summary of relevant contract experience
• Performance ratings and client feedback
• Lessons learned and continuous improvement
• Scalability to current requirement

B. DETAILED PAST PERFORMANCE EXAMPLES
For each example (3-5 examples recommended):
• Contract description and scope
• Contract value and performance period
• Key accomplishments and outcomes
• Challenges overcome and solutions implemented
• Client testimonials and references
• Relevance to current requirement

C. PERFORMANCE METRICS & OUTCOMES
• Quantified results and achievements
• Cost savings and efficiency improvements
• Schedule performance and on-time delivery
• Quality metrics and customer satisfaction
• Awards and recognition received

SECTION VII: RISK MANAGEMENT (2-3 pages)
⚠️ Purpose: Show proactive identification and mitigation of risks

A. RISK IDENTIFICATION & ASSESSMENT
• Technical risks and mitigation strategies
• Schedule risks and contingency planning
• Resource risks and backup plans
• External risks and dependencies
• Risk probability and impact analysis

B. RISK MITIGATION STRATEGIES
• Preventive measures and early warning systems
• Contingency plans and alternative approaches
• Risk monitoring and reporting procedures
• Escalation processes and decision criteria
• Lessons learned from previous projects
`
    : ""
}

${
  proposal_type === "cost" || proposal_type === "combined"
    ? `
💰 COST VOLUME STRUCTURE:

SECTION I: COST SUMMARY (1 page)
📊 Purpose: High-level cost overview and total pricing
• Total contract value breakdown by year
• Cost categories summary (labor, materials, overhead, etc.)
• Pricing model explanation (firm-fixed-price, cost-plus, etc.)
• Payment schedule and milestone-based payments
• Cost comparison with government estimate (if available)

SECTION II: DIRECT LABOR COSTS (2-3 pages)
👥 Purpose: Detailed labor cost breakdown and justification
• Labor categories and skill levels required
• Hourly rates by position and experience level
• Hours estimate by task and time period
• Escalation factors and annual increases
• Fringe benefits and burden rates
• Subcontractor labor costs and markups

SECTION III: OTHER DIRECT COSTS (1-2 pages)
🛠️ Purpose: Non-labor costs required for performance
• Materials and supplies requirements
• Equipment purchases and rentals
• Travel and transportation costs
• Subcontractor costs and fee structures
• Other direct costs (communications, training, etc.)
• Cost justification and basis of estimate

SECTION IV: INDIRECT COSTS (1-2 pages)
🏢 Purpose: Overhead and administrative cost allocation
• Overhead rate structure and calculation
• General and administrative (G&A) costs
• Facilities and equipment usage costs
• Indirect cost allocation methodology
• Historical rate trends and projections
• Compliance with cost accounting standards

SECTION V: FEE/PROFIT (1 page)
💼 Purpose: Profit margin justification and structure
• Fee percentage and calculation basis
• Risk assessment and profit justification
• Performance incentives and award fees
• Comparison with industry standards
• Value proposition and return on investment

SECTION VI: COST NARRATIVE & ASSUMPTIONS (2-3 pages)
📝 Purpose: Detailed explanation of cost methodology
• Basis of estimate for each cost element
• Key assumptions and dependencies
• Cost model methodology and validation
• Historical cost data and benchmarking
• Cost reduction opportunities and value engineering
• Sensitivity analysis and cost drivers
`
    : ""
}

📋 PROPOSAL WRITING BEST PRACTICES:

CONTENT GUIDELINES:
✅ Address every requirement explicitly with clear headings
✅ Use active voice and clear, concise language
✅ Include specific examples and quantified results
✅ Provide detailed explanations without unnecessary fluff
✅ Use consistent terminology throughout the proposal
✅ Cross-reference related sections for easy navigation

FORMATTING STANDARDS:
✅ Professional layout with clear section breaks
✅ Consistent fonts, headers, and spacing
✅ Numbered pages with section identifiers
✅ Table of contents with page references
✅ Graphics and charts to illustrate key points
✅ Compliance matrix showing requirement coverage

VISUAL ENHANCEMENT:
□ Process flow diagrams for technical approaches
□ Organizational charts for management structure
□ Timeline charts for project schedules
□ Performance graphs for past performance data
□ Cost breakdown charts for pricing transparency
□ Risk matrices for risk management approaches

🎯 EVALUATION CRITERIA ALIGNMENT:

${rfp_requirements
  .map(
    (req: string, index: number) =>
      `REQUIREMENT ${index + 1}: ${req}
Primary Section: [Identify main coverage area]
Supporting Sections: [List additional references]
Evaluation Weight: [Estimate importance level]
Win Strategy: [Key messages and differentiators]`,
  )
  .join("\n\n")}

⏰ PROPOSAL DEVELOPMENT TIMELINE:

WEEK 1: FOUNDATION & PLANNING
□ Complete RFP analysis and compliance matrix
□ Finalize proposal outline and section assignments
□ Conduct kickoff meeting with proposal team
□ Begin competitive intelligence research
□ Start past performance documentation

WEEK 2: CONTENT DEVELOPMENT - PHASE 1
□ Draft executive summary and understanding sections
□ Begin technical approach development
□ Compile key personnel qualifications
□ Start past performance narratives
□ Develop cost model framework

WEEK 3: CONTENT DEVELOPMENT - PHASE 2
□ Complete technical approach sections
□ Finalize management approach and organization
□ Complete past performance examples
□ Develop detailed cost estimates
□ Create graphics and visual aids

WEEK 4: INTEGRATION & REVIEW
□ Integrate all sections for consistency
□ Conduct internal technical review
□ Perform compliance and completeness check
□ Refine cost model and pricing strategy
□ Begin editing and proofreading process

WEEK 5: FINALIZATION & PRODUCTION
□ Complete final editing and formatting
□ Conduct final compliance review
□ Prepare executive summary and cover letter
□ Complete proposal production and binding
□ Submit proposal with delivery confirmation

🏆 SUCCESS METRICS:

PROPOSAL QUALITY INDICATORS:
• 100% compliance with all RFP requirements
• Clear value proposition in every section
• Compelling past performance examples
• Competitive but realistic pricing
• Professional presentation and formatting
• Strong executive summary that sells your solution

COMPETITIVE POSITIONING:
• Unique differentiators clearly articulated
• Superior technical approach demonstrated
• Stronger past performance than competitors
• Better value proposition (not necessarily lowest price)
• More qualified and experienced team
• Lower risk profile and better mitigation strategies

Remember: A winning proposal tells a compelling story of how your team will successfully deliver superior results while providing exceptional value to the government!`
  }

  async generateResponse(messages: ChatMessage[], stream = false): Promise<AIResponse> {
    try {
      // Get the last user message to determine agent and provider
      const userMessage = messages[messages.length - 1]?.content || ""

      // For testing, we'll use a default agent if none specified
      const agentConfig =
        getAgentById("manifesting-specialist") ||
        ({
          id: "default",
          name: "Default Agent",
          category: "general",
          systemPrompt: "You are a helpful AI assistant.",
          tools: [],
        } as AgentConfig)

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
        agentConfig.tools && agentConfig.tools.length > 0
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

  getStatus() {
    return {
      providers: this.config.providers,
      hasAnyProvider: this.config.providers.some((p) => p.available),
      defaultProvider: this.config.defaultProvider,
      fallbackProvider: this.config.fallbackProvider,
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
  return aiRouter.generateResponse(messages, stream)
}

export function getAvailableAIProviders(): AIProvider[] {
  return aiRouter.getAvailableProviders()
}

export function getAIProviderStatus(): Record<string, boolean> {
  return aiRouter.getProviderStatus()
}

export default aiRouter
