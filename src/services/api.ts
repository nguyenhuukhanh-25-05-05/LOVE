import {
  DiaryEntry,
  TodoItem,
  Message,
  User,
  AuthState,
  Anniversary,
  AlbumImage,
  AlbumMapData,
  AlbumOverview,
  AlbumPage,
  Couple,
  DailyRating,
  MenuDish,
  MealOrderDay,
  MealOrderItem,
  KitchenRecipe,
  KitchenShoppingList,
  KitchenShoppingListItem,
  KitchenCookCheckin,
  PeriodOverview,
  PeriodRecord,
  PeriodDailyLog,
  PeriodSettings,
  MomentStatusPayload,
  AiGenerateResponse,
  AiGenerateType,
  CheckInStatus,
  PointOverview,
  PointTransaction,
  PointSettings,
  CouponTemplate,
  UserCoupon
} from '../types'

const API_BASE = '/api'

// Các yêu cầu cần xác thực dùng chung tiêu đề lấy mã đăng nhập từ localStorage.
const getAuthHeaders = () => {
  const token = localStorage.getItem('token')
  return {
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  }
}

// Tiêu đề mặc định cho yêu cầu JSON. Khi tải tệp lên, để trình duyệt tự đặt ranh giới phân tách các phần của FormData.
const getHeaders = () => ({
  'Content-Type': 'application/json',
  ...getAuthHeaders()
})

// Khi máy chủ trả lỗi dưới dạng { message }, ưu tiên hiển thị thông báo đó trên giao diện.
const parseError = async (res: Response, fallback: string) => {
  try {
    const error = await res.json()
    return error.message || fallback
  } catch {
    return fallback
  }
}

const ensureOk = async (res: Response, fallback: string) => {
  if (!res.ok) {
    throw new Error(await parseError(res, fallback))
  }
  return res
}

export const uploadService = {
  async upload(file: File): Promise<string> {
    const data = await this.uploadDetailed(file)
    return data.key
  },
  async uploadDetailed(file: File): Promise<{ key: string; url: string }> {
    if (import.meta.env.VITE_PRIVATE_MEDIA) {
      const ticket = await fetch(`${API_BASE}/uploads/presign`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ type: file.type, size: file.size })
      })
      await ensureOk(ticket, 'Không thể chuẩn bị tải tệp lên')
      const { key, url, upload } = await ticket.json() as {
        key: string
        url: string
        upload: { method: 'POST'; url: string; fields: Record<string, string> } | { method: 'PUT'; url: string }
      }
      const form = new FormData()
      if (upload.method === 'PUT') {
        form.append('cacheControl', '300')
        form.append('', file)
      } else {
        for (const [name, value] of Object.entries(upload.fields)) form.append(name, value)
        form.append('file', file)
      }
      const result = await fetch(upload.url, { method: upload.method, body: form })
      await ensureOk(result, 'Không thể tải tệp lên kho lưu trữ')
      return { key, url }
    }

    const formData = new FormData()
    formData.append('file', file)
    const res = await fetch(`${API_BASE}/uploads`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: formData
    })
    await ensureOk(res, 'Không thể tải tệp lên')
    const data = await res.json()
    return { key: data.key || data.url, url: data.url }
  }
}

export const aiService = {
  // Giao diện gửi loại nội dung, yêu cầu và ngữ cảnh tùy chọn qua cùng một API cho OpenAI, Gemini và Claude.
  async generate(request: {
    type: AiGenerateType
    prompt: string
    context?: unknown
  }): Promise<AiGenerateResponse> {
    const res = await fetch(`${API_BASE}/ai/generate`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(request)
    })
    await ensureOk(res, 'AI chưa tạo được nội dung')
    return res.json()
  }
}

export const authService = {
  async register(
    username: string,
    email: string,
    password: string
  ): Promise<AuthState> {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password })
    })
    await ensureOk(res, 'Đăng ký không thành công')
    const data = await res.json()
    localStorage.setItem('token', data.token)
    return data
  },

  async login(email: string, password: string): Promise<AuthState> {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    })
    await ensureOk(res, 'Đăng nhập không thành công')
    const data = await res.json()
    localStorage.setItem('token', data.token)
    return data
  },

  async me(): Promise<User> {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: getHeaders()
    })
    await ensureOk(res, 'Không thể tải người dùng')
    return res.json()
  },

  async bind(inviteCode: string): Promise<User> {
    const res = await fetch(`${API_BASE}/auth/bind`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ inviteCode })
    })
    await ensureOk(res, 'Không thể ghép đôi')
    return res.json()
  },

  async unbind(): Promise<User> {
    const res = await fetch(`${API_BASE}/auth/unbind`, {
      method: 'POST',
      headers: getHeaders()
    })
    await ensureOk(res, 'Không thể hủy kết nối')
    return res.json()
  },

  async logout() {
    if (import.meta.env.VITE_PRIVATE_MEDIA) {
      const res = await fetch(`${API_BASE}/auth/logout`, { method: 'POST', headers: getAuthHeaders() })
      await ensureOk(res, 'Không thể đăng xuất')
    }
    localStorage.removeItem('token')
  }
}

export const ratingService = {
  async getTodayStatus(): Promise<DailyRating[]> {
    const res = await fetch(`${API_BASE}/ratings/today`, {
      headers: getHeaders()
    })
    await ensureOk(res, 'Không thể tải điểm hôm nay')
    return res.json()
  },
  async submit(rating: { score: number; note?: string }): Promise<DailyRating> {
    const res = await fetch(`${API_BASE}/ratings`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(rating)
    })
    await ensureOk(res, 'Không thể gửi điểm hôm nay')
    return res.json()
  }
}

export const periodService = {
  async getAll(): Promise<PeriodOverview> {
    const res = await fetch(`${API_BASE}/periods`, { headers: getHeaders() })
    await ensureOk(res, 'Không thể tải ghi chép chu kỳ')
    return res.json()
  },
  async create(
    record: Omit<PeriodRecord, 'id' | 'createdById'>
  ): Promise<PeriodOverview> {
    const res = await fetch(`${API_BASE}/periods`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(record)
    })
    await ensureOk(res, 'Không thể tạo ghi chép chu kỳ')
    return res.json()
  },
  async update(
    id: string,
    record: Partial<Omit<PeriodRecord, 'id' | 'createdById'>>
  ): Promise<PeriodOverview> {
    const res = await fetch(`${API_BASE}/periods/${id}`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify(record)
    })
    await ensureOk(res, 'Không thể cập nhật ghi chép chu kỳ')
    return res.json()
  },
  async delete(id: string): Promise<PeriodOverview> {
    const res = await fetch(`${API_BASE}/periods/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    })
    await ensureOk(res, 'Không thể xóa ghi chép chu kỳ')
    return res.json()
  },
  async saveLog(
    date: string,
    log: Partial<Omit<PeriodDailyLog, 'id' | 'date' | 'createdById'>>
  ): Promise<PeriodOverview> {
    const res = await fetch(`${API_BASE}/periods/logs/${date}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(log)
    })
    await ensureOk(res, 'Không thể lưu nhật ký chu kỳ')
    return res.json()
  },
  async deleteLog(date: string): Promise<PeriodOverview> {
    const res = await fetch(`${API_BASE}/periods/logs/${date}`, {
      method: 'DELETE',
      headers: getHeaders()
    })
    await ensureOk(res, 'Không thể xóa nhật ký kinh nguyệt hàng ngày')
    return res.json()
  },
  async updateSettings(
    settings: Partial<PeriodSettings>
  ): Promise<PeriodOverview> {
    const res = await fetch(`${API_BASE}/periods/settings`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify(settings)
    })
    await ensureOk(res, 'Không thể cập nhật cài đặt thời gian')
    return res.json()
  },
  async syncCareTodos(clientToday?: string): Promise<{
    skipped: boolean
    created: number
    updated: number
    predictedStartDate?: string
  }> {
    const res = await fetch(`${API_BASE}/periods/care-todos/sync`, {
      method: 'POST',
      headers: getHeaders(),
      body: clientToday ? JSON.stringify({ clientToday }) : undefined
    })
    await ensureOk(res, 'Không thể đồng bộ hóa các việc cần làm trong thời kỳ kinh nguyệt')
    return res.json()
  }
}

export const userService = {
  async updateProfile(profile: {
    username?: string
    avatar?: string
    bio?: string
  }): Promise<User> {
    const res = await fetch(`${API_BASE}/user/profile`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(profile)
    })
    await ensureOk(res, 'Không thể cập nhật hồ sơ')
    return res.json()
  },
  async updateMomentStatus(status: MomentStatusPayload): Promise<User> {
    const res = await fetch(`${API_BASE}/user/moment-status`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify(status)
    })
    await ensureOk(res, 'Không cập nhật được trạng thái khoảnh khắc')
    return res.json()
  }
}

export const coupleService = {
  async get(): Promise<Couple | null> {
    const res = await fetch(`${API_BASE}/couple`, { headers: getHeaders() })
    if (res.status === 404) return null
    await ensureOk(res, 'Không thể tải hồ sơ cặp đôi')
    return res.json()
  },
  async update(couple: Partial<Couple>): Promise<Couple> {
    const res = await fetch(`${API_BASE}/couple`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(couple)
    })
    await ensureOk(res, 'Không cập nhật được hồ sơ cặp đôi')
    return res.json()
  },
  async getCoverCarousel(): Promise<{ coverCarousel?: string[] }> {
    const res = await fetch(`${API_BASE}/couple/cover-carousel`, {
      headers: getHeaders()
    })
    if (res.status === 404) return {}
    await ensureOk(res, 'Không thể tải danh sách ảnh bìa')
    return res.json()
  },
  async updateCoverCarousel(
    coverCarousel: string[] | null
  ): Promise<{ coverCarousel?: string[] }> {
    const res = await fetch(`${API_BASE}/couple/cover-carousel`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ coverCarousel })
    })
    await ensureOk(res, 'Không thể cập nhật danh sách ảnh bìa')
    return res.json()
  },
  async getCoverCandidates(): Promise<
    Array<{ id: string; src: string; title: string; date: string }>
  > {
    const res = await fetch(`${API_BASE}/couple/cover-candidates`, {
      headers: getHeaders()
    })
    await ensureOk(res, 'Không thể tải ứng viên dự tuyển')
    const data = await res.json()
    return data.images || []
  },
  async getThemeConfig(): Promise<{ enabled: boolean; color: string } | null> {
    const res = await fetch(`${API_BASE}/couple/theme`, {
      headers: getHeaders()
    })
    if (res.status === 404) return null
    await ensureOk(res, 'Không thể tải cấu hình chủ đề')
    const data = await res.json()
    return data.themeConfig || null
  },
  async updateThemeConfig(config: {
    enabled: boolean
    color: string
  }): Promise<{ themeConfig: { enabled: boolean; color: string } }> {
    const res = await fetch(`${API_BASE}/couple/theme`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(config)
    })
    await ensureOk(res, 'Không cập nhật được cấu hình chủ đề')
    return res.json()
  }
}

export type AiProvider = 'openai-compatible' | 'gemini' | 'claude'

export type AiConfigData = {
  enabled: boolean
  provider: AiProvider
  openai: {
    apiKey: string
    baseUrl: string
    model: string
    temperature: number | null
    maxTokens: number | null
    timeoutMs: number | null
  }
  gemini: {
    apiKey: string
    model: string
    temperature: number | null
    maxTokens: number | null
    timeoutMs: number | null
  }
  claude: {
    apiKey: string
    model: string
    maxTokens: number | null
    timeoutMs: number | null
  }
}

export const aiConfigService = {
  async get(): Promise<AiConfigData> {
    const res = await fetch(`${API_BASE}/ai/config`, { headers: getHeaders() })
    await ensureOk(res, 'Không thể tải cấu hình AI')
    return res.json()
  },
  async update(config: AiConfigData): Promise<AiConfigData> {
    const res = await fetch(`${API_BASE}/ai/config`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(config)
    })
    await ensureOk(res, 'Không cập nhật được cấu hình AI')
    return res.json()
  }
}

export const aiModelService = {
  async list(
    provider: AiProvider,
    baseUrl: string,
    apiKey: string
  ): Promise<string[]> {
    const search = new URLSearchParams()
    if (baseUrl) search.set('baseUrl', baseUrl)
    if (apiKey) search.set('apiKey', apiKey)
    const query = search.toString()
    const res = await fetch(
      `${API_BASE}/ai/models/${provider}${query ? `?${query}` : ''}`,
      {
        headers: getHeaders()
      }
    )
    await ensureOk(res, 'Không thể tải mô hình')
    const data: { models: string[] } = await res.json()
    return data.models || []
  }
}

export interface NotificationConfig {
  anniversaryReminder: { enabled: boolean; daysBefore: number }
  dailyRating: { enabled: boolean; time: string }
  todoReminder: { enabled: boolean }
}

export const notificationService = {
  async get(): Promise<NotificationConfig> {
    const res = await fetch(`${API_BASE}/couple/notification-config`, {
      headers: getHeaders()
    })
    await ensureOk(res, 'Không thể tải cấu hình thông báo')
    return res.json()
  },
  async update(config: NotificationConfig): Promise<NotificationConfig> {
    const res = await fetch(`${API_BASE}/couple/notification-config`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(config)
    })
    await ensureOk(res, 'Không cập nhật được cấu hình thông báo')
    return res.json()
  }
}

export interface NotificationItem {
  id: string
  type: 'anniversary' | 'daily_rating' | 'todo'
  title: string
  message: string
  read: boolean
  userId: string
  coupleId: string
  createdAt: string
}

export interface NotificationList {
  notifications: NotificationItem[]
  unreadCount: number
}

export const notificationListService = {
  async getAll(): Promise<NotificationList> {
    const res = await fetch(`${API_BASE}/notifications`, {
      headers: getHeaders()
    })
    await ensureOk(res, 'Không thể tải thông báo')
    return res.json()
  },
  async markRead(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/notifications/${id}/read`, {
      method: 'POST',
      headers: getHeaders()
    })
    await ensureOk(res, 'Không thể đánh dấu thông báo là đã đọc')
  },
  async markAllRead(): Promise<void> {
    const res = await fetch(`${API_BASE}/notifications/read-all`, {
      method: 'POST',
      headers: getHeaders()
    })
    await ensureOk(res, 'Không thể đánh dấu tất cả thông báo là đã đọc')
  },
  async delete(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/notifications/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    })
    await ensureOk(res, 'Không xóa được thông báo')
  },
  async check(): Promise<{ created: string[] }> {
    const res = await fetch(`${API_BASE}/notifications/check`, {
      method: 'POST',
      headers: getHeaders()
    })
    await ensureOk(res, 'Không thể kiểm tra thông báo')
    return res.json()
  }
}

export const privacyService = {
  async getPersonalInfo(): Promise<any> {
    const res = await fetch(`${API_BASE}/privacy/personal-info`, {
      headers: getHeaders()
    })
    await ensureOk(res, 'Không thể tải thông tin cá nhân')
    return res.json()
  },
  async changePassword(
    oldPassword: string,
    newPassword: string,
    confirmPassword: string
  ): Promise<{ message: string }> {
    const res = await fetch(`${API_BASE}/privacy/change-password`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ oldPassword, newPassword, confirmPassword })
    })
    const body = await res.json()
    if (!res.ok) {
      throw new Error(body.message || 'Thay đổi mật khẩu không thành công')
    }
    return body
  },
  async exportData(): Promise<Blob> {
    const res = await fetch(`${API_BASE}/privacy/export-data`, {
      headers: getHeaders()
    })
    await ensureOk(res, 'Không thể xuất dữ liệu')
    return res.blob()
  },
  async importData(file: File): Promise<{ message: string; imported: any }> {
    const text = await file.text()
    const data = JSON.parse(text)
    const res = await fetch(`${API_BASE}/privacy/import-data`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data)
    })
    const body = await res.json()
    if (!res.ok) {
      throw new Error(body.message || 'Nhập dữ liệu không thành công')
    }
    return body
  }
}

export const diaryService = {
  async getAll(startDate?: string, endDate?: string): Promise<DiaryEntry[]> {
    const search = new URLSearchParams()
    if (startDate) search.set('startDate', startDate)
    if (endDate) search.set('endDate', endDate)
    const query = search.toString()
    const res = await fetch(`${API_BASE}/diaries${query ? `?${query}` : ''}`, {
      headers: getHeaders()
    })
    await ensureOk(res, 'Không thể tải nhật ký')
    return res.json()
  },
  async create(entry: Omit<DiaryEntry, 'id'>): Promise<DiaryEntry> {
    const res = await fetch(`${API_BASE}/diaries`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(entry)
    })
    await ensureOk(res, 'Không tạo được nhật ký')
    return res.json()
  },
  async update(entry: DiaryEntry): Promise<DiaryEntry> {
    const res = await fetch(`${API_BASE}/diaries/${entry.id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(entry)
    })
    await ensureOk(res, 'Không thể cập nhật nhật ký')
    return res.json()
  },
  async delete(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/diaries/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    })
    await ensureOk(res, 'Không xóa được nhật ký')
  }
}

export const todoService = {
  async getAll(): Promise<TodoItem[]> {
    const res = await fetch(`${API_BASE}/todos`, { headers: getHeaders() })
    await ensureOk(res, 'Không thể tải thông tin cần làm')
    return res.json()
  },
  async create(
    todo: Pick<TodoItem, 'title' | 'category'> &
      Partial<
        Pick<
          TodoItem,
          'description' | 'targetDate' | 'isFeatured' | 'sortOrder'
        >
      >
  ): Promise<TodoItem> {
    const res = await fetch(`${API_BASE}/todos`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(todo)
    })
    await ensureOk(res, 'Không tạo được việc cần làm')
    return res.json()
  },
  async update(id: string, todo: Partial<TodoItem>): Promise<TodoItem> {
    const res = await fetch(`${API_BASE}/todos/${id}`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify(todo)
    })
    await ensureOk(res, 'Không thể cập nhật việc cần làm')
    return res.json()
  },
  async toggle(id: string, completed: boolean): Promise<TodoItem> {
    return this.update(id, { completed })
  },
  async delete(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/todos/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    })
    await ensureOk(res, 'Không thể xóa việc cần làm')
  }
}

export const messageService = {
  async getAll(beforeId?: string, limit?: number): Promise<Message[]> {
    let path = `${API_BASE}/messages`
    const params: string[] = []
    if (beforeId) params.push(`beforeId=${encodeURIComponent(beforeId)}`)
    if (limit) params.push(`limit=${limit}`)
    if (params.length > 0) {
      path += `?${params.join('&')}`
    }

    const res = await fetch(path, { headers: getHeaders() })
    await ensureOk(res, 'Không thể tải tin nhắn')
    return res.json()
  },
  async send(
    content: string,
    imageUrl?: string,
    replyToId?: string
  ): Promise<Message> {
    const res = await fetch(`${API_BASE}/messages`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ content, imageUrl, replyToId })
    })
    await ensureOk(res, 'Không gửi được tin nhắn')
    return res.json()
  },
  async delete(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/messages/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    })
    await ensureOk(res, 'Không thể xóa tin nhắn')
  }
}

export const anniversaryService = {
  async getAll(): Promise<Anniversary[]> {
    const res = await fetch(`${API_BASE}/anniversaries`, {
      headers: getHeaders()
    })
    await ensureOk(res, 'Không thể tải ngày kỷ niệm')
    return res.json()
  },
  async create(anniversary: Omit<Anniversary, 'id'>): Promise<Anniversary> {
    const res = await fetch(`${API_BASE}/anniversaries`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(anniversary)
    })
    await ensureOk(res, 'Không tạo được ngày kỷ niệm')
    return res.json()
  },
  async update(
    id: string,
    anniversary: Partial<Anniversary>
  ): Promise<Anniversary> {
    const res = await fetch(`${API_BASE}/anniversaries/${id}`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify(anniversary)
    })
    await ensureOk(res, 'Không thể cập nhật ngày kỷ niệm')
    return res.json()
  },
  async delete(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/anniversaries/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    })
    await ensureOk(res, 'Không thể xóa ngày kỷ niệm')
  }
}

export const albumService = {
  async getOverview(): Promise<AlbumOverview> {
    const res = await fetch(`${API_BASE}/album/overview`, {
      headers: getHeaders()
    })
    await ensureOk(res, 'Không thể tải thông tin tổng quan về album')
    return res.json()
  },
  async getPage(
    params: {
      category?: string
      limit?: number
      cursor?: string
      startDate?: string
      endDate?: string
    } = {}
  ): Promise<AlbumPage> {
    const search = new URLSearchParams()
    if (params.category) search.set('category', params.category)
    if (params.limit) search.set('limit', String(params.limit))
    if (params.cursor) search.set('cursor', params.cursor)
    if (params.startDate) search.set('startDate', params.startDate)
    if (params.endDate) search.set('endDate', params.endDate)
    const query = search.toString()
    const res = await fetch(`${API_BASE}/album${query ? `?${query}` : ''}`, {
      headers: getHeaders()
    })
    await ensureOk(res, 'Không thể tải album')
    return res.json()
  },
  async getDetail(id: string): Promise<AlbumImage> {
    const res = await fetch(`${API_BASE}/album/${id}`, {
      headers: getHeaders()
    })
    await ensureOk(res, 'Không thể tải hình ảnh album')
    return res.json()
  },
  async getMapData(
    category?: string,
    startDate?: string,
    endDate?: string
  ): Promise<AlbumMapData> {
    const search = new URLSearchParams()
    if (category) search.set('category', category)
    if (startDate) search.set('startDate', startDate)
    if (endDate) search.set('endDate', endDate)
    const query = search.toString()
    const res = await fetch(
      `${API_BASE}/album/map${query ? `?${query}` : ''}`,
      {
        headers: getHeaders()
      }
    )
    await ensureOk(res, 'Không thể tải bản đồ album')
    return res.json()
  },
  async getLocationMissing(
    category?: string,
    startDate?: string,
    endDate?: string
  ): Promise<AlbumImage[]> {
    const search = new URLSearchParams()
    if (category) search.set('category', category)
    if (startDate) search.set('startDate', startDate)
    if (endDate) search.set('endDate', endDate)
    const query = search.toString()
    const res = await fetch(
      `${API_BASE}/album/location-missing${query ? `?${query}` : ''}`,
      {
        headers: getHeaders()
      }
    )
    await ensureOk(res, 'Không thể tải vị trí album bị thiếu')
    return res.json()
  },
  async create(image: Omit<AlbumImage, 'id'>): Promise<AlbumImage> {
    const res = await fetch(`${API_BASE}/album`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(image)
    })
    await ensureOk(res, 'Không thể tải hình ảnh lên')
    return res.json()
  },
  async update(id: string, image: Partial<AlbumImage>): Promise<AlbumImage> {
    const res = await fetch(`${API_BASE}/album/${id}`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify(image)
    })
    await ensureOk(res, 'Không cập nhật được hình ảnh album')
    return res.json()
  },
  async addComment(id: string, content: string): Promise<AlbumImage> {
    const res = await fetch(`${API_BASE}/album/${id}/comments`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ content })
    })
    await ensureOk(res, 'Không thể thêm nhận xét')
    return res.json()
  },
  async like(id: string): Promise<AlbumImage> {
    const res = await fetch(`${API_BASE}/album/${id}/like`, {
      method: 'POST',
      headers: getHeaders()
    })
    await ensureOk(res, 'Không thể thích hình ảnh album')
    return res.json()
  },
  async unlike(id: string): Promise<AlbumImage> {
    const res = await fetch(`${API_BASE}/album/${id}/like`, {
      method: 'DELETE',
      headers: getHeaders()
    })
    await ensureOk(res, 'Không thể bỏ thích hình ảnh album')
    return res.json()
  },
  async delete(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/album/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    })
    await ensureOk(res, 'Không xóa được ảnh album')
  }
}

export const menuService = {
  async getDishes(): Promise<MenuDish[]> {
    const res = await fetch(`${API_BASE}/menu/dishes`, {
      headers: getHeaders()
    })
    await ensureOk(res, 'Không thể tải các món ăn trong thực đơn')
    return res.json()
  },
  async createDish(dish: {
    name: string
    category: string
    description?: string
    imageUrl?: string
  }): Promise<MenuDish> {
    const res = await fetch(`${API_BASE}/menu/dishes`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(dish)
    })
    await ensureOk(res, 'Không tạo được món ăn')
    return res.json()
  },
  async deleteDish(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/menu/dishes/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    })
    await ensureOk(res, 'Không xóa được món ăn')
  }
}

export const mealOrderService = {
  async getToday(): Promise<MealOrderDay> {
    const res = await fetch(`${API_BASE}/meal-orders/today`, {
      headers: getHeaders()
    })
    await ensureOk(res, 'Không thể lấy đơn đặt bữa ăn')
    return res.json()
  },
  async getByDate(date: string): Promise<MealOrderDay> {
    const res = await fetch(
      `${API_BASE}/meal-orders?date=${encodeURIComponent(date)}`,
      { headers: getHeaders() }
    )
    await ensureOk(res, 'Không thể lấy đơn đặt bữa ăn')
    return res.json()
  },
  async addTodayItem(
    dish: Pick<
      MenuDish,
      'id' | 'name' | 'category' | 'description' | 'imageUrl'
    >
  ): Promise<MealOrderItem> {
    const res = await fetch(`${API_BASE}/meal-orders/today/items`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({
        ...(dish.id ? { dishId: dish.id } : {}),
        dishName: dish.name,
        category: dish.category,
        description: dish.description,
        imageUrl: dish.imageUrl
      })
    })
    await ensureOk(res, 'Không thể thêm món đặt món')
    return res.json()
  },
  async updateItem(
    id: string,
    item: { quantity?: number; note?: string }
  ): Promise<MealOrderItem> {
    const res = await fetch(`${API_BASE}/meal-orders/items/${id}`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify(item)
    })
    await ensureOk(res, 'Không cập nhật được món đặt món')
    return res.json()
  },
  async deleteItem(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/meal-orders/items/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    })
    await ensureOk(res, 'Không thể xóa mục đặt bữa ăn')
  }
}

export const kitchenService = {
  async getRecipes(): Promise<KitchenRecipe[]> {
    const res = await fetch(`${API_BASE}/kitchen/recipes`, {
      headers: getHeaders()
    })
    await ensureOk(res, 'Không thể tải công thức nấu ăn')
    return res.json()
  },
  async createRecipe(recipe: Partial<KitchenRecipe>): Promise<KitchenRecipe> {
    const res = await fetch(`${API_BASE}/kitchen/recipes`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(recipe)
    })
    await ensureOk(res, 'Không tạo được công thức nấu ăn')
    return res.json()
  },
  async updateRecipe(
    id: string,
    recipe: Partial<KitchenRecipe>
  ): Promise<KitchenRecipe> {
    const res = await fetch(`${API_BASE}/kitchen/recipes/${id}`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify(recipe)
    })
    await ensureOk(res, 'Không cập nhật được công thức nấu ăn')
    return res.json()
  },
  async deleteRecipe(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/kitchen/recipes/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    })
    await ensureOk(res, 'Không thể xóa công thức nấu ăn')
  },
  async favoriteRecipe(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/kitchen/recipes/${id}/favorite`, {
      method: 'POST',
      headers: getHeaders()
    })
    await ensureOk(res, 'Không thể chọn công thức yêu thích')
  },
  async unfavoriteRecipe(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/kitchen/recipes/${id}/favorite`, {
      method: 'DELETE',
      headers: getHeaders()
    })
    await ensureOk(res, 'Không thể hủy công thức yêu thích')
  },
  async getShoppingList(date: string): Promise<KitchenShoppingList> {
    const res = await fetch(
      `${API_BASE}/kitchen/shopping-lists?date=${encodeURIComponent(date)}`,
      { headers: getHeaders() }
    )
    await ensureOk(res, 'Không thể tải danh sách mua sắm')
    return res.json()
  },
  async generateShoppingList(
    date: string,
    recipeIds: string[]
  ): Promise<KitchenShoppingList> {
    const res = await fetch(`${API_BASE}/kitchen/shopping-lists/generate`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ date, recipeIds })
    })
    await ensureOk(res, 'Không tạo được danh sách mua sắm')
    return res.json()
  },
  async updateShoppingItem(
    id: string,
    item: { checked?: boolean; note?: string }
  ): Promise<KitchenShoppingListItem> {
    const res = await fetch(`${API_BASE}/kitchen/shopping-list-items/${id}`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify(item)
    })
    await ensureOk(res, 'Không thể cập nhật mặt hàng mua sắm')
    return res.json()
  },
  async deleteShoppingItem(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/kitchen/shopping-list-items/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    })
    await ensureOk(res, 'Không thể xóa mục mua sắm')
  },
  async getCheckins(): Promise<KitchenCookCheckin[]> {
    const res = await fetch(`${API_BASE}/kitchen/checkins`, {
      headers: getHeaders()
    })
    await ensureOk(res, 'Không thể lấy thông tin đăng ký nhà bếp')
    return res.json()
  },
  async createCheckin(checkin: {
    date: string
    recipeId?: string
    title: string
    imageUrl?: string
    note?: string
    rating?: number
  }): Promise<KitchenCookCheckin> {
    const res = await fetch(`${API_BASE}/kitchen/checkins`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(checkin)
    })
    await ensureOk(res, 'Không tạo được thông tin đăng ký nhà bếp')
    return res.json()
  },
  async deleteCheckin(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/kitchen/checkins/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    })
    await ensureOk(res, 'Không thể xóa đăng ký nhà bếp')
  }
}

export const checkInService = {
  async getStatus(): Promise<CheckInStatus> {
    const res = await fetch(`${API_BASE}/checkins/status`, {
      headers: getHeaders()
    })
    await ensureOk(res, 'Không thể tải trạng thái đăng ký')
    return res.json()
  },
  async checkIn(): Promise<{ consecutiveDays: number; pointsEarned: number }> {
    const res = await fetch(`${API_BASE}/checkins`, {
      method: 'POST',
      headers: getHeaders()
    })
    await ensureOk(res, 'Điểm danh không thành công')
    return res.json()
  }
}

export const pointService = {
  async getOverview(): Promise<PointOverview> {
    const res = await fetch(`${API_BASE}/points/overview`, {
      headers: getHeaders()
    })
    await ensureOk(res, 'Không thể tải thông tin tổng quan về điểm')
    return res.json()
  },
  async getTransactions(limit = 50): Promise<PointTransaction[]> {
    const res = await fetch(`${API_BASE}/points/transactions?limit=${limit}`, {
      headers: getHeaders()
    })
    await ensureOk(res, 'Không thể tải giao dịch')
    return res.json()
  },
  async transfer(
    amount: number,
    note?: string
  ): Promise<{ receiverId: string; amount: number }> {
    const res = await fetch(`${API_BASE}/points/transfer`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ amount, note })
    })
    await ensureOk(res, 'Chuyển điểm không thành công')
    return res.json()
  },
  async getSettings(): Promise<PointSettings> {
    const res = await fetch(`${API_BASE}/points/settings`, {
      headers: getHeaders()
    })
    await ensureOk(res, 'Không thể tải cài đặt điểm')
    return res.json()
  },
  async updateSettings(data: {
    baseScore?: number
    checkInReminder?: boolean
  }): Promise<PointSettings> {
    const res = await fetch(`${API_BASE}/points/settings`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify(data)
    })
    await ensureOk(res, 'Không cập nhật được cài đặt điểm')
    return res.json()
  }
}

export const couponService = {
  async getTemplates(): Promise<CouponTemplate[]> {
    const res = await fetch(`${API_BASE}/points/store`, {
      headers: getHeaders()
    })
    await ensureOk(res, 'Không thể tải các mặt hàng trong cửa hàng')
    return res.json()
  },
  async createTemplate(data: {
    name: string
    description?: string
    category: string
    price: number
    expiryDays?: number | null
  }): Promise<CouponTemplate> {
    const res = await fetch(`${API_BASE}/points/store`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data)
    })
    await ensureOk(res, 'Không tạo được mẫu phiếu')
    return res.json()
  },
  async updateTemplate(
    id: string,
    data: {
      name?: string
      description?: string
      category?: string
      price?: number
      expiryDays?: number | null
    }
  ): Promise<CouponTemplate> {
    const res = await fetch(`${API_BASE}/points/store/${id}`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify(data)
    })
    await ensureOk(res, 'Không thể cập nhật mẫu phiếu')
    return res.json()
  },
  async deleteTemplate(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/points/store/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    })
    await ensureOk(res, 'Không thể xóa mẫu phiếu')
  },
  async buy(id: string, note?: string): Promise<UserCoupon> {
    const res = await fetch(`${API_BASE}/points/store/${id}/buy`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ note })
    })
    await ensureOk(res, 'Không mua được phiếu')
    return res.json()
  },
  async getMyCoupons(): Promise<UserCoupon[]> {
    const res = await fetch(`${API_BASE}/points/coupons`, {
      headers: getHeaders()
    })
    await ensureOk(res, 'Không thể lấy phiếu')
    return res.json()
  },
  async send(id: string, note?: string): Promise<{ receiverId: string }> {
    const res = await fetch(`${API_BASE}/points/coupons/${id}/send`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ note })
    })
    await ensureOk(res, 'Không thể gửi phiếu')
    return res.json()
  },
  async use(id: string): Promise<UserCoupon> {
    const res = await fetch(`${API_BASE}/points/coupons/${id}/use`, {
      method: 'POST',
      headers: getHeaders()
    })
    await ensureOk(res, 'Không thể sử dụng phiếu')
    return res.json()
  }
}
