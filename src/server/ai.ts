import Anthropic from '@anthropic-ai/sdk'
import { GoogleGenAI } from '@google/genai'
import { env } from './config.js'
import { prisma } from './db.js'

// Ứng dụng dùng chung cấu trúc tin nhắn này. Bộ chuyển đổi của mỗi nhà cung cấp định dạng lại yêu cầu theo API tương ứng.
export type AiMessageRole = 'system' | 'user' | 'assistant'

export type AiMessage = {
  role: AiMessageRole
  content: string
}

export type AiChatOptions = {
  maxTokens?: number
  model?: string
  temperature?: number
  timeoutMs?: number
}

export type AiChatResult = {
  content: string
  model?: string
  usage?: unknown
}

// Các tuyến API nhận diện AiError để trả thông báo lỗi nhất quán cho giao diện.
export class AiError extends Error {
  provider?: string
  status?: number

  constructor(message: string, status?: number, provider?: string) {
    super(message)
    this.name = 'AiError'
    this.status = status
    this.provider = provider
  }
}

// Chỉ kiểm tra cấu hình bắt buộc của nhà cung cấp được chọn qua AI_PROVIDER.
export async function isAiConfigured() {
  const cfg = await getEffectiveAiConfig()
  return cfg.configured
}

type EffectiveAiConfig = {
  provider: 'openai-compatible' | 'gemini' | 'claude'
  configured: boolean
  openaiCompatible: {
    apiKey?: string
    baseUrl?: string
    model?: string
    maxTokens: number
    temperature: number
    timeoutMs: number
  }
  gemini: {
    apiKey?: string
    model: string
    maxTokens: number
    temperature: number
    timeoutMs: number
  }
  claude: {
    apiKey?: string
    model: string
    maxTokens: number
    timeoutMs: number
  }
}

// Gộp cấu hình mặc định từ .env với bản ghi AiConfig. Các trường có giá trị trong cơ sở dữ liệu được ưu tiên.
export async function getEffectiveAiConfig(): Promise<EffectiveAiConfig> {
  let row: any = null
  try {
    row = await prisma.aiConfig.findUnique({ where: { id: 'singleton' } })
  } catch {
    row = null
  }
  const base = env.ai
  const useDb = Boolean(row && row.enabled)

  const openaiCompatible = {
    apiKey: (useDb && row.openaiApiKey) || base.openaiCompatible.apiKey,
    baseUrl: (
      (useDb && row.openaiBaseUrl) ||
      base.openaiCompatible.baseUrl
    )?.replace(/\/+$/, ''),
    model: (useDb && row.openaiModel) || base.openaiCompatible.model,
    maxTokens:
      (useDb && row.openaiMaxTokens) || base.openaiCompatible.maxTokens,
    temperature:
      useDb && typeof row.openaiTemperature === 'number'
        ? row.openaiTemperature
        : base.openaiCompatible.temperature,
    timeoutMs: (useDb && row.openaiTimeoutMs) || base.openaiCompatible.timeoutMs
  }
  const gemini = {
    apiKey: (useDb && row.geminiApiKey) || base.gemini.apiKey,
    model: (useDb && row.geminiModel) || base.gemini.model,
    maxTokens: (useDb && row.geminiMaxTokens) || base.gemini.maxTokens,
    temperature:
      useDb && typeof row.geminiTemperature === 'number'
        ? row.geminiTemperature
        : base.gemini.temperature,
    timeoutMs: (useDb && row.geminiTimeoutMs) || base.gemini.timeoutMs
  }
  const claude = {
    apiKey: (useDb && row.claudeApiKey) || base.claude.apiKey,
    model: (useDb && row.claudeModel) || base.claude.model,
    maxTokens: (useDb && row.claudeMaxTokens) || base.claude.maxTokens,
    timeoutMs: (useDb && row.claudeTimeoutMs) || base.claude.timeoutMs
  }

  const provider = (useDb && row.provider) || base.provider
  let configured = false
  if (provider === 'openai-compatible') {
    configured = Boolean(
      openaiCompatible.apiKey &&
      openaiCompatible.baseUrl &&
      openaiCompatible.model
    )
  } else if (provider === 'gemini') {
    configured = Boolean(gemini.apiKey)
  } else if (provider === 'claude') {
    configured = Boolean(claude.apiKey)
  }

  return { provider, configured, openaiCompatible, gemini, claude }
}

function assertConfigured(configured: boolean, provider: string) {
  if (!configured) {
    throw new AiError(`${provider} AI is not configured`, 503, provider)
  }
}

function readErrorMessage(payload: unknown) {
  if (!payload || typeof payload !== 'object') return undefined
  const data = payload as any
  if (typeof data.message === 'string') return data.message
  if (typeof data.detail === 'string') return data.detail
  if (typeof data.error === 'string') return data.error
  if (data.error && typeof data.error.message === 'string')
    return data.error.message
  return undefined
}

async function readResponseBody(res: Response) {
  const text = await res.text()
  if (!text) return undefined
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

// Áp dụng cùng một giới hạn thời gian cho Gemini và Claude vì hai SDK này có cơ chế hủy yêu cầu riêng.
async function withTimeout<T>(
  task: Promise<T>,
  timeoutMs: number,
  provider: string
): Promise<T> {
  let timeout: ReturnType<typeof setTimeout> | undefined
  const timeoutTask = new Promise<never>((_, reject) => {
    timeout = setTimeout(
      () =>
        reject(
          new AiError(
            `${provider} AI request timed out after ${timeoutMs}ms`,
            504,
            provider
          )
        ),
      timeoutMs
    )
  })

  try {
    return await Promise.race([task, timeoutTask])
  } finally {
    if (timeout) clearTimeout(timeout)
  }
}

// Claude và Gemini nhận chỉ dẫn hệ thống ở trường riêng. API tương thích OpenAI đặt chỉ dẫn này trong danh sách messages.
function splitSystemMessages(messages: AiMessage[]) {
  const system = messages
    .filter((message) => message.role === 'system')
    .map((message) => message.content)
    .join('\n\n')
  const chatMessages = messages.filter(
    (message) => message.role !== 'system'
  ) as Array<AiMessage & { role: 'user' | 'assistant' }>
  return { system, chatMessages }
}

// Các nhà cung cấp hỗ trợ giao thức OpenAI Chat Completions gồm OpenAI, DeepSeek, chế độ tương thích của Qwen và Moonshot.
async function chatWithOpenAiCompatible(
  messages: AiMessage[],
  options: AiChatOptions
): Promise<AiChatResult> {
  const provider = 'openai-compatible'
  const effective = await getEffectiveAiConfig()
  const config = effective.openaiCompatible
  assertConfigured(
    effective.provider === provider &&
      Boolean(config.apiKey && config.baseUrl && config.model),
    provider
  )

  const timeoutMs = options.timeoutMs ?? config.timeoutMs
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), timeoutMs)

  try {
    const res = await fetch(`${config.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: options.model ?? config.model,
        messages,
        max_tokens: options.maxTokens ?? config.maxTokens,
        temperature: options.temperature ?? config.temperature
      }),
      signal: controller.signal
    })

    const payload = await readResponseBody(res)
    if (!res.ok) {
      const message =
        readErrorMessage(payload) ||
        `OpenAI-compatible AI request failed with status ${res.status}`
      throw new AiError(message, res.status, provider)
    }

    const data = payload as any
    const content = data?.choices?.[0]?.message?.content
    if (typeof content !== 'string') {
      throw new AiError('Invalid OpenAI-compatible AI response', 502, provider)
    }

    return {
      content,
      model: typeof data.model === 'string' ? data.model : undefined,
      usage: data.usage
    }
  } catch (error) {
    if (error instanceof AiError) throw error
    if (error instanceof Error && error.name === 'AbortError') {
      throw new AiError(
        `OpenAI-compatible AI request timed out after ${timeoutMs}ms`,
        504,
        provider
      )
    }
    throw error
  } finally {
    clearTimeout(timeout)
  }
}

// Gemini dùng model làm tên vai trò của trợ lý và đặt văn bản trong parts.
function toGeminiContents(
  messages: Array<AiMessage & { role: 'user' | 'assistant' }>
) {
  return messages.map((message) => ({
    role: message.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: message.content }]
  }))
}

// Bộ chuyển đổi Gemini đưa maxTokens và temperature vào config của generateContent.
async function chatWithGemini(
  messages: AiMessage[],
  options: AiChatOptions
): Promise<AiChatResult> {
  const provider = 'gemini'
  const effective = await getEffectiveAiConfig()
  const config = effective.gemini
  assertConfigured(
    effective.provider === provider && Boolean(config.apiKey),
    provider
  )

  const { system, chatMessages } = splitSystemMessages(messages)
  const client = new GoogleGenAI({ apiKey: config.apiKey })
  const model = options.model ?? config.model
  const timeoutMs = options.timeoutMs ?? config.timeoutMs

  try {
    const response = await withTimeout(
      client.models.generateContent({
        model,
        contents: toGeminiContents(chatMessages),
        config: {
          ...(system ? { systemInstruction: system } : {}),
          maxOutputTokens: options.maxTokens ?? config.maxTokens,
          temperature: options.temperature ?? config.temperature
        }
      }),
      timeoutMs,
      provider
    )
    const data = response as any
    const content = typeof data.text === 'string' ? data.text : ''
    if (!content) {
      throw new AiError('Invalid Gemini AI response', 502, provider)
    }

    return {
      content,
      model: typeof data.modelVersion === 'string' ? data.modelVersion : model,
      usage: data.usageMetadata
    }
  } catch (error) {
    if (error instanceof AiError) throw error
    const status =
      typeof (error as any)?.status === 'number'
        ? (error as any).status
        : undefined
    const message =
      error instanceof Error ? error.message : 'Gemini AI request failed'
    throw new AiError(message, status, provider)
  }
}

// Claude SDK nhận tin nhắn với vai trò user hoặc assistant. Truyền chỉ dẫn hệ thống qua tham số riêng của messages.create.
function toClaudeMessages(
  messages: Array<AiMessage & { role: 'user' | 'assistant' }>
): Anthropic.MessageParam[] {
  return messages.map((message) => ({
    role: message.role,
    content: message.content
  }))
}

// Claude có thể trả nhiều khối nội dung. Nối các khối văn bản thành trường content mà giao diện sử dụng.
function readClaudeContent(response: Anthropic.Message) {
  return response.content
    .filter((block): block is Anthropic.TextBlock => block.type === 'text')
    .map((block) => block.text)
    .join('')
}

// Để Claude dùng cấu hình lấy mẫu mặc định vì các mô hình mới có mức hỗ trợ tham số khác nhau.
async function chatWithClaude(
  messages: AiMessage[],
  options: AiChatOptions
): Promise<AiChatResult> {
  const provider = 'claude'
  const effective = await getEffectiveAiConfig()
  const config = effective.claude
  assertConfigured(
    effective.provider === provider && Boolean(config.apiKey),
    provider
  )

  const { system, chatMessages } = splitSystemMessages(messages)
  const client = new Anthropic({ apiKey: config.apiKey })
  const model = options.model ?? config.model
  const timeoutMs = options.timeoutMs ?? config.timeoutMs

  try {
    const response = await withTimeout(
      client.messages.create({
        model,
        max_tokens: options.maxTokens ?? config.maxTokens,
        ...(system ? { system } : {}),
        messages: toClaudeMessages(chatMessages)
      }),
      timeoutMs,
      provider
    )
    const content = readClaudeContent(response)
    if (!content) {
      throw new AiError('Invalid Claude AI response', 502, provider)
    }

    return {
      content,
      model: response.model,
      usage: response.usage
    }
  } catch (error) {
    if (error instanceof AiError) throw error
    if (error instanceof Anthropic.APIError) {
      throw new AiError(error.message, error.status, provider)
    }
    const message =
      error instanceof Error ? error.message : 'Claude AI request failed'
    throw new AiError(message, undefined, provider)
  }
}

// Mã nghiệp vụ gọi chung hàm này để nhận content, model và usage từ mọi nhà cung cấp.
export async function chatWithAi(
  messages: AiMessage[],
  options: AiChatOptions = {}
): Promise<AiChatResult> {
  const effective = await getEffectiveAiConfig()
  switch (effective.provider) {
    case 'openai-compatible':
      return chatWithOpenAiCompatible(messages, options)
    case 'gemini':
      return chatWithGemini(messages, options)
    case 'claude':
      return chatWithClaude(messages, options)
  }
}
