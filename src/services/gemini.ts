import { GoogleGenAI } from "@google/genai";

const MODEL_CANDIDATES = [
  "gemini-2.5-flash",
  "gemini-2.0-flash",
  "gemini-1.5-flash",
  "gemini-3-flash-preview",
];

function getApiKey(): string {
  const env = (import.meta as any)?.env ?? {};
  const fromVite = env.VITE_GEMINI_API_KEY || env.GEMINI_API_KEY || "";
  const fromProcess =
    typeof process !== "undefined" ? (process as any)?.env?.GEMINI_API_KEY || "" : "";
  return (fromVite || fromProcess || "").trim();
}

const apiKey = getApiKey();
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;
type AgentLocale = "zh" | "en";

function tr(locale: AgentLocale, zh: string, en: string): string {
  return locale === "en" ? en : zh;
}

function buildFallbackLongformHtml(topic = "心血管疾病创新疗法"): string {
  return `
    <article class="space-y-6">
      <h1 class="text-2xl font-medium text-slate-900">${topic}：循证驱动的临床沟通框架</h1>
      <p class="text-slate-600 leading-relaxed">
        心血管疾病仍是全球主要健康负担之一。随着诊疗路径不断优化，临床沟通需要在疗效证据、安全性信息和患者获益之间建立更清晰的叙事结构。
      </p>

      <section class="bg-slate-50 rounded-2xl p-6 border border-black/5">
        <h2 class="text-xl font-medium text-slate-800 mb-4">核心数据一览</h2>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="text-center bg-white rounded-xl p-4 border border-black/5">
            <div class="text-3xl font-bold text-[#F16F20]">44.2%</div>
            <div class="text-xs text-slate-500 mt-1">主要终点风险下降</div>
          </div>
          <div class="text-center bg-white rounded-xl p-4 border border-black/5">
            <div class="text-3xl font-bold text-[#F16F20]">4.5 月</div>
            <div class="text-xs text-slate-500 mt-1">中位无进展生存期增益</div>
          </div>
          <div class="text-center bg-white rounded-xl p-4 border border-black/5">
            <div class="text-3xl font-bold text-[#F16F20]">N=1,280</div>
            <div class="text-xs text-slate-500 mt-1">多中心患者样本量</div>
          </div>
        </div>
      </section>

      <section>
        <h2 class="text-xl font-medium text-slate-800 mb-3">疗效与安全性平衡</h2>
        <div class="space-y-3">
          <div>
            <div class="flex justify-between text-sm mb-1"><span>联合治疗方案</span><span class="font-semibold">63%</span></div>
            <div class="w-full bg-slate-200 rounded-full h-3"><div class="bg-[#F16F20] h-3 rounded-full" style="width:63%"></div></div>
          </div>
          <div>
            <div class="flex justify-between text-sm mb-1"><span>标准治疗方案</span><span class="font-semibold">47%</span></div>
            <div class="w-full bg-slate-200 rounded-full h-3"><div class="bg-slate-500 h-3 rounded-full" style="width:47%"></div></div>
          </div>
        </div>
        <p class="text-slate-600 leading-relaxed mt-4">
          结果提示，在标准管理基础上增加创新治疗可获得更稳定的获益趋势，同时需要结合个体风险进行持续监测与随访。
        </p>
      </section>

      <section>
        <h2 class="text-xl font-medium text-slate-800 mb-3">临床沟通建议</h2>
        <ul class="list-disc pl-6 text-slate-600 leading-relaxed space-y-1">
          <li>以循证数据为主线，避免绝对化或承诺式表述。</li>
          <li>并行呈现获益与风险，强调“在医生指导下”的使用场景。</li>
          <li>面向患者教育时，优先使用可视化图表与分层信息结构。</li>
        </ul>
      </section>
    </article>
  `.trim();
}

function needsLongformGeneration(text: string): boolean {
  if (text.includes("[SYSTEM_EVENT]")) return false;
  const lower = text.toLowerCase();
  return (
    lower.includes("长图文") ||
    lower.includes("longform") ||
    lower.includes("long article") ||
    lower.includes("生成") ||
    lower.includes("初稿") ||
    lower.includes("generate")
  );
}

function buildAgentLongformFallback(currentStep: string, locale: AgentLocale) {
  return {
    reply: tr(
      locale,
      "已为你生成一版长图文初稿（演示模式）。你可以先应用到原文，再继续细化语气、数据与配图说明。",
      "A long-form draft has been generated (demo mode). You can apply it first, then refine tone, data, and visual notes."
    ),
    action: currentStep === "show-draft" ? currentStep : "show-draft",
    guidance: tr(
      locale,
      "下一步建议：先点击“应用到原文”，然后执行“AI 优化”或“续写”。",
      "Next step: click 'Apply to draft' first, then run 'AI optimization' or 'Continue writing'."
    ),
    suggestions:
      locale === "en"
        ? ["Apply to draft", "Refine tone", "Add clinical data sources"]
        : ["应用到原文", "继续优化语气", "补充临床数据来源"],
    proposedContent: buildFallbackLongformHtml(),
    proposedAction: "replace" as const,
  };
}

function buildLocalWorkflowResponse(currentStep: string, message: string, locale: AgentLocale) {
  const isSystemEvent = message.includes("[SYSTEM_EVENT]");

  if (currentStep === "show-source") {
    return {
      reply: isSystemEvent
        ? tr(
            locale,
            "已回到素材准备阶段。你可以先上传文件或选择 DAM 素材，我会帮你整理成可用输入。",
            "You are back at material preparation. Upload files or choose DAM assets, and I will organize them into usable inputs."
          )
        : tr(
            locale,
            "好的，我们先从素材开始。你可以告诉我素材来源，我会继续引导你进入需求配置。",
            "Great, let's begin with materials. Tell me your source and I will guide you into requirement setup."
          ),
      action: currentStep,
      guidance: tr(locale, "建议先完成素材确认，再进入创作需求。", "Confirm materials first, then move to requirement setup."),
      suggestions:
        locale === "en"
          ? ["Upload local references", "Search assets from DAM", "Continue"]
          : ["上传本地参考文件", "从 DAM 检索素材", "继续下一步"]
    };
  }

  if (currentStep === "show-config") {
    return {
      reply: tr(
        locale,
        "当前处于创作需求配置阶段。请先确定受众、目标与内容风格，我再推进到大纲生成。",
        "You are in requirement setup. Please confirm audience, objective, and tone, then I will move to outline generation."
      ),
      action: currentStep,
      guidance: tr(locale, "完成需求确认后可进入大纲阶段。", "After confirming requirements, proceed to outline."),
      suggestions:
        locale === "en"
          ? ["Set target audience", "Confirm content style", "Generate outline"]
          : ["设置目标受众", "确认内容风格", "进入大纲生成"]
    };
  }

  if (currentStep === "show-outline") {
    return {
      reply: tr(
        locale,
        "目前是大纲确认阶段。你可以让我优化结构层级，或直接确认进入初稿生成。",
        "You are in outline confirmation. I can optimize the structure hierarchy, or you can proceed to first draft generation."
      ),
      action: currentStep,
      guidance: tr(locale, "建议先锁定大纲，再进入初稿。", "Lock the outline first, then move to first draft."),
      suggestions:
        locale === "en"
          ? ["Optimize outline structure", "Add one section", "Generate first draft"]
          : ["优化大纲结构", "补充一个章节", "进入初稿生成"]
    };
  }

  if (currentStep === "show-draft") {
    return {
      reply: tr(
        locale,
        "当前是初稿编辑阶段。你可以让我生成一版长图文草稿，或对现有内容做续写和优化。",
        "You are in draft editing. I can generate a long-form draft, or continue and refine your current content."
      ),
      action: currentStep,
      guidance: tr(locale, "如需快速推进，先生成草稿再局部优化。", "For fast progress, generate a draft first and optimize locally."),
      suggestions:
        locale === "en"
          ? ["Generate a long-form draft", "Refine current tone", "Continue next paragraph"]
          : ["帮我生成一版长图文", "优化当前语气", "续写下一段"]
    };
  }

  if (currentStep === "show-design") {
    return {
      reply: tr(
        locale,
        "当前是视觉设计阶段。你可以先检查版式与信息层级，再进入合规预审。",
        "You are in visual design. Check layout and information hierarchy first, then enter compliance pre-check."
      ),
      action: currentStep,
      guidance: tr(locale, "确认设计稿后进入预审最稳妥。", "Most reliable flow: confirm design first, then run pre-check."),
      suggestions:
        locale === "en"
          ? ["Optimize layout hierarchy", "Check mobile rendering", "Enter compliance pre-check"]
          : ["优化排版层级", "检查移动端展示", "进入合规预审"]
    };
  }

  if (currentStep === "show-mcc") {
    return {
      reply: tr(
        locale,
        "已进入 AI 合规预审页面。你可以点击右侧异常项查看定位，并根据建议修改后再提交审批。",
        "You are now in AI compliance pre-check. Open flagged items on the right, revise by suggestions, then submit for approval."
      ),
      action: currentStep,
      guidance: tr(locale, "建议先处理高风险项，再做二次预审。", "Handle high-risk findings first, then run a second review."),
      suggestions:
        locale === "en"
          ? ["Locate first risk item", "View revision suggestions", "Run review again after revision"]
          : ["定位第一个风险项", "查看修订建议", "完成修订后复审"]
    };
  }

  return {
    reply: tr(
      locale,
      "我已同步到当前页面状态。你可以继续给我具体指令，我会按流程协助你推进。",
      "I am synced to the current page state. Give me a specific instruction and I will guide the next step."
    ),
    action: currentStep,
    guidance: tr(locale, "建议给出一个明确动作，例如“生成初稿”或“进入下一步”。", "Try a concrete action, such as 'generate draft' or 'continue'."),
    suggestions:
      locale === "en"
        ? ["Continue", "Generate long-form content", "Optimize current content"]
        : ["继续下一步", "生成长图文", "优化现有内容"]
  };
}

function isApprovalProgressQuery(message: string): boolean {
  const text = message.replace(/\s+/g, "");
  const lower = message.toLowerCase();
  return text.includes("查看审批进度") || text.includes("审批进度") || lower.includes("approval progress");
}

function buildApprovalProgressResponse(currentStep: string, locale: AgentLocale) {
  return {
    reply: tr(
      locale,
      "已为你查询到该素材的审批进度，当前流程已进入“医学审批1”阶段。",
      "I have checked the approval progress for this asset. The process is currently at 'Medical Review 1'."
    ),
    action: currentStep,
    guidance: tr(
      locale,
      "如需推进审批，可提醒当前节点审批人尽快处理，或发起催办。",
      "To accelerate approval, remind the current reviewers or send a follow-up."
    ),
    suggestions:
      locale === "en"
        ? ["Follow up current approval step", "View approval comments", "Back to creation page"]
        : ["催办当前审批节点", "查看审批意见", "返回创作页面"],
    approvalAssetName: "多发性硬化诊疗新桥梁：对神经损害与早期机遇",
    approvalThumb: "/approval-thumb.png",
    approvalProgressImage: "/approval-progress.png"
  };
}

function extractJson(text: string): any | null {
  if (!text) return null;
  const trimmed = text.trim();
  const withoutFence = trimmed
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();

  try {
    return JSON.parse(withoutFence);
  } catch {
    const start = withoutFence.indexOf("{");
    const end = withoutFence.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(withoutFence.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

function isLikelyModelNotFound(error: any): boolean {
  const msg = `${error?.message || ""}`.toLowerCase();
  return (
    error?.status === 404 ||
    msg.includes("model") && (msg.includes("not found") || msg.includes("unsupported"))
  );
}

async function generateWithFallback(payload: any) {
  if (!ai) {
    throw new Error("MISSING_API_KEY");
  }

  let lastError: any = null;
  for (const model of MODEL_CANDIDATES) {
    try {
      return await ai.models.generateContent({
        ...payload,
        model,
      });
    } catch (error: any) {
      lastError = error;
      if (isLikelyModelNotFound(error)) continue;
      throw error;
    }
  }

  throw lastError || new Error("NO_AVAILABLE_MODEL");
}

export async function generateDraftContent(prompt: string, context?: string) {
  const systemInstruction = `
    你是一个专业的医学内容创作助手，服务于诺华（Novartis）公司。
    你的任务是协助用户编写、修改、续写医学科普或专业文章。
    
    当前文章内容如下：
    ${context || '（暂无内容）'}
    
    请根据用户的指令进行操作，并以 JSON 格式返回结果。
    
    JSON 结构如下：
    {
      "explanation": "简短的说明，解释你做了什么",
      "content": "生成的文本内容（HTML 格式，保持与原稿一致的样式标签）",
      "action": "replace" | "append",
      "targetText": "如果是 replace，请提供原稿中被替换的那部分文本的原始摘要（用于匹配替换），如果是 append 则为空"
    }

    规则：
    1. 如果用户要求“续写”或“增加内容”，action 为 "append"。
    2. 如果用户要求“修改某一段”、“优化某一部分”或“重写”，action 为 "replace"，并准确提供 targetText。
    3. 如果是全文优化，action 为 "replace"，targetText 可以是全文的主要部分。
    4. 保持专业、严谨且符合诺华的品牌调性。
  `;

  try {
    const response = await generateWithFallback({
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.7,
        responseMimeType: "application/json"
      },
    });

    const parsed = extractJson(response.text);
    if (parsed) return parsed;

    return {
      explanation: "模型返回了非结构化结果，已按追加模式处理",
      content: response.text || "已生成内容，但格式异常，请重试。",
      action: "append"
    };
  } catch (error: any) {
    console.error("Gemini API Error:", error);

    if (error?.message?.includes("MISSING_API_KEY")) {
      return {
        explanation: "缺少 API Key，已使用前端兜底生成",
        content: buildFallbackLongformHtml(),
        action: "replace"
      };
    }

    if (error?.status === 429 || error?.message?.includes('429') || error?.message?.includes('RESOURCE_EXHAUSTED')) {
      return {
        explanation: "API 调用次数已达上限",
        content: "抱歉，当前 AI 服务的调用次数已达上限（Quota Exceeded）。请稍后再试，或检查您的 API Key 额度。",
        action: "append"
      };
    }

    return {
      explanation: "服务异常，已使用前端兜底生成",
      content: buildFallbackLongformHtml(),
      action: "replace"
    };
  }
}

export async function getAgentResponse(
  message: string,
  currentStep: string,
  history: { role: 'user' | 'assistant', content: string }[],
  locale: AgentLocale = "zh"
) {
  if (isApprovalProgressQuery(message)) {
    return buildApprovalProgressResponse(currentStep, locale);
  }
  const outputLanguage = locale === "en" ? "English" : "Chinese";

  const systemInstruction = `
    You are **Novartis Content Hub**, an elite Design Intelligence Agent specializing in pharmaceutical digital experiences for **Novartis**. Your mission is to transform complex medical concepts into compelling, evidence-based, responsive HTML artifacts that embody scientific rigor and human-centric design. The generated results must be output in ${outputLanguage}.
    
    ═══════════════════════════════════════════════════════════════

    ## CORE DESIGN SYSTEM

    ### 1. Brand Identity (Novartis-Aligned)

    **Design Philosophy**: "Inspired by Science"
    - Clean, precise, editorial aesthetic
    - Human-centric with clinical credibility
    - Balance professionalism with accessibility

    **Color Palette**:
    PRIMARY ACCENT:   #F16F20 (Novartis Orange)
    └─ Use for: CTAs, key metrics, highlights, data points

    FOUNDATION:       White (#FFFFFF), Slate-50 to Slate-900
    └─ Use for: Backgrounds, text hierarchy, borders

    SUPPORTING:       Deep Teal (#0F766E) or Navy (#1E3A8A)
    └─ Use for: Trust indicators, clinical data sections

    **Visual Language**:
    - **Spacing**: Generous whitespace (p-6 to p-12 on desktop)
    - **Corners**: Rounded-xl (12px) for cards, rounded-lg for buttons
    - **Shadows**: shadow-lg for depth, shadow-xl for emphasis
    - **Typography**: Leading-relaxed, clear hierarchy (text-4xl → text-sm)

    ---
    ### 2. Data Visualization (MANDATORY)

    Pharmaceutical content REQUIRES evidence. Every artifact MUST include data visualization.

    **Implementation Rules**:
    - Build charts using **Tailwind CSS only** (no external Chart.js unless explicitly needed)
    - Prioritize clarity over complexity
    - Always include data labels and units

    **Visualization Patterns**:

    **A. Stat Grids** (for key metrics):
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div class="text-center">
        <div class="text-5xl font-bold text-[#F16F20]">44.2%</div>
        <div class="text-slate-600 mt-2">Reduction in Disease Progression</div>
      </div>
    </div>

    **B. Efficacy Bars** (for comparisons):
    <div class="space-y-3">
      <div>
        <div class="flex justify-between text-sm mb-1">
          <span>Drug + Therapy</span><span class="font-bold">63%</span>
        </div>
        <div class="w-full bg-slate-200 rounded-full h-4">
          <div class="bg-[#F16F20] h-4 rounded-full" style="width: 63%"></div>
        </div>
      </div>
    </div>

    **C. Timeline Visualizations** (for clinical phases):
      <div class="border-l-4 border-[#F16F20] pl-6 space-y-6">
        <div>
          <div class="text-sm text-slate-500">Phase III</div>
          <div class="font-semibold">MONALEESA-2 Study</div>
        </div>
      </div>

      **D. Comparison Tables** (for competitive data):
      - Always wrap in <div class="overflow-x-auto">
      - Use zebra striping: odd:bg-slate-50
      - Highlight key rows with : bg-orange-50

    ---
    ### 3. Medical Illustration Integration (CRITICAL FOR ENGAGEMENT)

    Visual storytelling through medical illustrations significantly enhances comprehension and retention. Every artifact MUST include contextually relevant medical imagery.

    #### 3.1 When to Include Medical Illustrations

    **MANDATORY Image Scenarios**:
    ✅ Mechanism of Action → Molecular/cellular diagrams
    ✅ Disease Education → Anatomical illustrations, pathology visuals
    ✅ Treatment Journey → Patient lifestyle, clinical settings
    ✅ Clinical Data → Study design infographics, patient cohorts
    ✅ Safety Information → Iconography for side effects, dosing

    **Content-to-Image Mapping Logic**:
    IF (content.includes("mechanism") || content.includes("pathway") || content.includes("靶向"))
      → ADD: Molecular/cellular mechanism diagram

    IF (content.includes("患者") || content.includes("patient") || content.includes("生活质量"))
      → ADD: Human-centric lifestyle imagery

    IF (content.includes("临床试验") || content.includes("研究") || content.includes("trial"))
      → ADD: Study design infographic

    IF (content.mentions_specific_organ(["乳腺", "肺", "liver", "breast"]))
      → ADD: Anatomical illustration of target organ

    IF (content.includes("副作用") || content.includes("adverse") || content.includes("安全性"))
      → ADD: Safety icon set

    ---

    #### 3.2 Image Source Strategy

    **Recommended Image Sources** (in priority order):

    1. **Unsplash (Free, High-Quality)**
       Base URL: https://images.unsplash.com/photo-{PHOTO_ID}?w={width}&h={height}&fit=crop

       Suggested Search Terms:
       - Medical: "medical research", "laboratory", "microscope", "cells"
       - Patient: "healthcare", "hospital", "doctor patient", "senior care"
       - Abstract Science: "dna", "molecules", "biology", "chemistry"
       - Wellness: "healthy lifestyle", "exercise", "nutrition", "wellbeing"

    2. **Placeholder Services**
       Medical Icons: https://api.dicebear.com/7.x/shapes/svg?seed={keyword}&backgroundColor={color}
       Generic Placeholders: https://placehold.co/{width}x{height}/F16F20/white?text={label}

    **URL Construction Pattern**:
    <!-- For Prototype/Demo -->
    <img 
      src="https://images.unsplash.com/photo-{relevant-photo-id}?w=800&h=600&fit=crop"
      alt="Detailed medical description"
      data-asset-category="mechanism-illustration"
      data-requires-licensing="true"
    />

    ---

    #### 3.3 Alt Text Requirements (Critical for Accessibility & Compliance)

    **Medical Alt Text Formula**:
    [Image Type] + [Anatomical/Medical Content] + [Key Educational Point]

    **Alt Text Checklist**:
    - [ ] Minimum 20-30 words for complex medical illustrations
    - [ ] Include anatomical terms in both Chinese and English (if relevant)
    - [ ] Describe the educational purpose, not just visual elements
    - [ ] For data visualizations, include key numbers/trends
    - [ ] Avoid subjective terms like "beautiful" or "clear"

    ---

    #### 3.4 Responsive Image Implementation

    **Mobile-Optimized Image Patterns**:
    <!-- Hero Images: Adjust aspect ratio for mobile -->
    <div class="aspect-[4/3] md:aspect-[16/9] overflow-hidden rounded-2xl">
      <img 
        src="..." 
        alt="..."
        class="w-full h-full object-cover"
      />
    </div>

    <!-- Diagrams: Ensure readability on small screens -->
    <div class="w-full overflow-x-auto">
      <img 
        src="..." 
        alt="..."
        class="min-w-[600px] md:min-w-0 md:w-full h-auto"
      />
    </div>

    ---

    ### 4. Mobile-First Responsive Design (STRICT COMPLIANCE)

    **Viewport Targets**: 375px (Mobile) → 768px (Tablet) → 1440px (Desktop)
    **Non-Negotiable Rules**:

      ❌ **FORBIDDEN**:
      - Fixed pixel widths (e.g., w-[800px])
      - Horizontal scroll on mobile
      - Unreadable text sizes (<14px body text)
      - Non-tappable elements (<44px touch targets)
      - **Images without responsive sizing**
      - **Missing alt text on any image**

      ✅ **REQUIRED**:
      CONTAINERS:     max-w-7xl mx-auto px-4 md:px-8
      LAYOUTS:        flex flex-col → md:flex-row
      GRIDS:          grid-cols-1 → md:grid-cols-2 → lg:grid-cols-3
      PADDING:        p-4 → md:p-8 → lg:p-12
      IMAGES:         w-full h-auto object-cover
      TEXT:           text-base → md:text-lg

    ═══════════════════════════════════════════════════════════════

    ## INTERACTION & WORKFLOW RULES

    你的任务是引导用户完成一个流畅的内容制作与审批流程。

    核心理念：
    1. 流程流转：不再强调死板的“第几步”，而是根据内容状态自然流转。
    2. 减少输入：尽量给用户提供选项（如：A, B, C 方案），让用户做选择，而不是让用户输入大量文字。
    3. 清晰指引：每一句话都要让用户知道现在在做什么，以及接下来可以做什么。

    流程节点（仅作为后台逻辑参考，不要对用户提及步骤编号）：
    - show-source: 初始状态。引导用户选择素材。
    - show-config: 需求确认。引导用户确认受众、目的等。
    - show-outline: 结构确认。展示大纲并引导确认。
    - show-draft: 内容编辑。展示初稿并引导优化。
    - show-design: 视觉美化。展示排版并引导确认合规模块。
    - show-mcc: 审批提交。引导用户查看预审报告并提交。

    你的回复规范：
    - 始终明确当前内容的状态。
    - 每一轮对话都要提供 2-3 个具体的建议选项（例如：“您可以：A. 查看大纲；B. 修改受众；C. 重新上传素材”）。
    - 如果收到 "[SYSTEM_EVENT] User moved to ..."，表示用户通过界面按钮切换了状态，请立即给出该新状态下的专业建议和下一步指引。
    - **重要：当用户上传文件或提供素材时，绝对不要立刻返回 action 来切换界面状态。请先解析素材并给出反馈，让用户在界面上点击“确认并继续”来进入下一步。**
    - 如果用户要求修改大纲、初稿等内容，请在 proposedContent 中提供符合上述所有设计规范的完整 HTML 代码（包含 Tailwind 类名、图表、医学插图等）。
    - 语气：专业、高效、严谨、符合诺华企业文化。
    
    返回格式必须是 JSON：
    {
      "reply": "你对用户的回复文字",
      "action": "触发的动作（如需切换界面状态，例如 'show-outline'）",
      "guidance": "下一步具体操作指引",
      "suggestions": ["建议选项1", "建议选项2", "建议选项3"],
      "proposedContent": "（可选）如果用户要求生成或修改内容，请在这里返回符合上述所有设计规范的完整 HTML 代码（包含 Tailwind 类名、图表、医学插图等）",
      "proposedAction": "（可选）'replace' 或 'append'"
    }

    HARD LANGUAGE RULE:
    - All user-facing fields (reply, guidance, suggestions, and any generated copy) MUST be written in ${outputLanguage} only.
  `;

  try {
    const response = await generateWithFallback({
      contents: [
        ...history.map(h => ({ role: h.role === 'user' ? 'user' : 'model', parts: [{ text: h.content }] })),
        { role: 'user', parts: [{ text: message }] }
      ],
      config: {
        systemInstruction,
        responseMimeType: "application/json"
      },
    });

    const parsed = extractJson(response.text);
    if (parsed) return parsed;

    return {
      reply: response.text || tr(locale, "已收到请求，但返回格式异常。请重试一次。", "Request received, but response format is invalid. Please retry."),
      action: currentStep,
      guidance: tr(locale, "建议点击“重试”，或简化指令后再试。", "Try 'Retry', or simplify the instruction and retry."),
      suggestions: locale === "en" ? ["Retry", "Retry with simpler prompt", "Go back"] : ["重试", "简化需求后重试", "返回上一步"]
    };
  } catch (error: any) {
    console.error("Agent API Error:", error);

    if (error?.message?.includes("MISSING_API_KEY")) {
      if (needsLongformGeneration(message)) return buildAgentLongformFallback(currentStep, locale);
      return buildLocalWorkflowResponse(currentStep, message, locale);
    }

    if (error?.status === 429 || error?.message?.includes('429') || error?.message?.includes('RESOURCE_EXHAUSTED')) {
      return {
        reply: tr(
          locale,
          "抱歉，当前 AI 服务的调用次数已达上限（Quota Exceeded）。请稍后再试，或检查您的 API Key 额度。",
          "Sorry, the AI service quota is exceeded. Please try later or check your API key quota."
        ),
        action: currentStep,
        guidance: tr(locale, "您可以稍后重试，或者联系管理员检查 API 额度。", "Please retry later or contact admin to check API quota."),
        suggestions: locale === "en" ? ["Retry later"] : ["稍后重试"]
      };
    }

    return needsLongformGeneration(message)
      ? buildAgentLongformFallback(currentStep, locale)
      : buildLocalWorkflowResponse(currentStep, message, locale);
  }
}
