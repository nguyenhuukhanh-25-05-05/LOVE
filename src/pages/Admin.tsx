import {
  Shield,
  Users,
  Heart,
  Book,
  Image,
  MessageSquare,
  RefreshCw,
  ArrowLeft,
  UserCog,
  ChevronRight,
  X,
  Save
} from 'lucide-react'
import { useState, useEffect, useCallback } from 'react'
import { cn } from '../lib/utils'

// ============================================================================
// Kiểu dữ liệu
// ============================================================================

interface AdminUser {
  id: string
  username: string
  email: string
  role: string
  partnerId: string | null
  createdAt: string
}

interface AdminUserDetail {
  id: string
  username: string
  email: string
  role: string
  avatar: string | null
  bio: string | null
  momentStatus: string | null
  momentStatusText: string | null
  momentStatusUpdatedAt: string | null
  inviteCode: string
  partnerId: string | null
  createdAt: string
  updatedAt: string
}

interface AdminCouple {
  id: string
  userA: { id: string; username: string; email: string }
  userB: { id: string; username: string; email: string }
}

interface AdminStats {
  userCount: number
  coupleCount: number
  diaryCount: number
  albumCount: number
  messageCount: number
}

// ============================================================================
// Các hàm gọi API
// ============================================================================

const getHeaders = () => {
  const token = localStorage.getItem('token')
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  }
}

async function fetchAdmin<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { headers: getHeaders(), ...init })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: 'Yêu cầu không thành công' }))
    throw new Error(err.message || 'Yêu cầu không thành công')
  }
  return res.json()
}

// ============================================================================
// Thành phần giao diện
// ============================================================================

export default function Admin({ onBack }: { onBack: () => void }) {
  const [tab, setTab] = useState<'stats' | 'users' | 'couples'>('stats')
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [users, setUsers] = useState<AdminUser[]>([])
  const [couples, setCouples] = useState<AdminCouple[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [userSearch, setUserSearch] = useState('')
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null)
  const [userDetail, setUserDetail] = useState<AdminUserDetail | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [detailError, setDetailError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState<
    Partial<AdminUserDetail & { password: string }>
  >({})

  const loadStats = useCallback(async () => {
    try {
      setError(null)
      const data = await fetchAdmin<AdminStats>('/api/admin/stats')
      setStats(data)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Tải không thành công')
    }
  }, [])

  const loadUsers = useCallback(async () => {
    try {
      setError(null)
      const data = await fetchAdmin<AdminUser[]>('/api/admin/users')
      setUsers(data)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Tải không thành công')
    }
  }, [])

  const loadCouples = useCallback(async () => {
    try {
      setError(null)
      const data = await fetchAdmin<AdminCouple[]>('/api/admin/couples')
      setCouples(data)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Tải không thành công')
    }
  }, [])

  useEffect(() => {
    setLoading(true)
    Promise.all([loadStats(), loadUsers(), loadCouples()]).finally(() =>
      setLoading(false)
    )
  }, [loadStats, loadUsers, loadCouples])

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      await fetchAdmin(`/api/admin/users/${userId}/role`, {
        method: 'PUT',
        body: JSON.stringify({ role: newRole })
      })
      await loadUsers()
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Thao tác không thành công')
    }
  }

  const openUserDetail = async (user: AdminUser) => {
    setSelectedUser(user)
    setDetailLoading(true)
    setDetailError(null)
    try {
      const detail = await fetchAdmin<AdminUserDetail>(
        `/api/admin/users/${user.id}`
      )
      setUserDetail(detail)
      setForm({
        username: detail.username,
        email: detail.email,
        role: detail.role,
        avatar: detail.avatar || '',
        bio: detail.bio || '',
        momentStatus: detail.momentStatus || '',
        momentStatusText: detail.momentStatusText || '',
        password: ''
      })
    } catch (e) {
      setDetailError(e instanceof Error ? e.message : 'Tải không thành công')
    } finally {
      setDetailLoading(false)
    }
  }

  const closeUserDetail = () => {
    setSelectedUser(null)
    setUserDetail(null)
    setForm({})
    setDetailError(null)
  }

  const handleSaveUser = async () => {
    if (!selectedUser) return
    setSaving(true)
    try {
      const body: any = {
        username: form.username,
        email: form.email,
        role: form.role,
        avatar: form.avatar || null,
        bio: form.bio || null,
        momentStatus: form.momentStatus || null,
        momentStatusText: form.momentStatusText || null
      }
      if (form.password) {
        body.password = form.password
      }
      await fetchAdmin(`/api/admin/users/${selectedUser.id}`, {
        method: 'PUT',
        body: JSON.stringify(body)
      })
      await loadUsers()
      closeUserDetail()
    } catch (e) {
      setDetailError(e instanceof Error ? e.message : 'Không thể lưu')
    } finally {
      setSaving(false)
    }
  }

  const filteredUsers = users.filter(
    (u) =>
      u.username.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(userSearch.toLowerCase())
  )

  const tabs = [
    { id: 'stats' as const, label: 'Tổng quan', icon: Shield },
    { id: 'users' as const, label: 'người dùng', icon: Users },
    { id: 'couples' as const, label: 'cặp đôi', icon: Heart }
  ]

  return (
    <div className="mx-auto min-h-dvh max-w-2xl px-4 pb-24 pt-4">
      {/* Đầu trang */}
      <div className="mb-6 flex items-center gap-3">
        <button
          onClick={onBack}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 transition-colors hover:bg-gray-200"
        >
          <ArrowLeft size={16} />
        </button>
        <div>
          <h1 className="text-lg font-black text-gray-800">Nền tảng quản lý</h1>
          <p className="text-[10px] font-bold text-gray-400">Quản trị</p>
        </div>
      </div>

      {/* Thông báo lỗi */}
      {error && (
        <div className="mb-4 rounded-2xl bg-red-50 p-4 text-xs font-bold text-red-500">
          {error}
          <button
            onClick={() => setError(null)}
            className="ml-2 underline"
          >
            đóng
          </button>
        </div>
      )}

      {/* Trạng thái đang tải */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <RefreshCw
            size={24}
            className="animate-spin text-gray-300"
          />
        </div>
      ) : (
        <>
          {/* Chuyển thẻ */}
          <div className="mb-4 flex gap-2">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={cn(
                  'flex items-center gap-1.5 rounded-xl px-4 py-2 text-[11px] font-black transition-all',
                  tab === t.id
                    ? 'bg-accent text-on-accent shadow-md'
                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                )}
              >
                <t.icon size={14} />
                {t.label}
              </button>
            ))}
          </div>

          {/* Tổng quan */}
          {tab === 'stats' && stats && (
            <div className="grid grid-cols-2 gap-3">
              {[
                {
                  label: 'Số lượng người dùng',
                  value: stats.userCount,
                  icon: Users,
                  color: 'bg-blue-500'
                },
                {
                  label: 'Số lượng cặp đôi',
                  value: stats.coupleCount,
                  icon: Heart,
                  color: 'bg-rose-500'
                },
                {
                  label: 'Số lượng nhật ký',
                  value: stats.diaryCount,
                  icon: Book,
                  color: 'bg-amber-500'
                },
                {
                  label: 'album ảnh',
                  value: stats.albumCount,
                  icon: Image,
                  color: 'bg-green-500'
                },
                {
                  label: 'Số lượng tin nhắn',
                  value: stats.messageCount,
                  icon: MessageSquare,
                  color: 'bg-purple-500'
                }
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm"
                >
                  <div className="mb-2 flex items-center gap-2">
                    <div
                      className={cn(
                        'flex h-7 w-7 items-center justify-center rounded-lg text-white',
                        item.color
                      )}
                    >
                      <item.icon size={14} />
                    </div>
                    <span className="text-[10px] font-black text-gray-400">
                      {item.label}
                    </span>
                  </div>
                  <p className="text-2xl font-black text-gray-800">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Quản lý người dùng */}
          {tab === 'users' && (
            <div>
              <div className="mb-3">
                <input
                  type="text"
                  placeholder="Tìm kiếm tên người dùng hoặc email..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-2.5 text-xs font-bold outline-none transition-colors placeholder:text-gray-300 focus:border-accent"
                />
              </div>
              <div className="space-y-2">
                {filteredUsers.map((u) => (
                  <div
                    key={u.id}
                    onClick={() => openUserDetail(u)}
                    className="flex cursor-pointer items-center justify-between rounded-2xl border border-gray-100 bg-white p-3 shadow-sm transition-colors hover:bg-gray-50"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-black text-gray-800">
                        {u.username}
                      </p>
                      <p className="truncate text-[10px] font-bold text-gray-400">
                        {u.email}
                      </p>
                      {u.partnerId && (
                        <p className="text-[9px] font-bold text-rose-400">
                          ràng buộc
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={u.role}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => handleRoleChange(u.id, e.target.value)}
                        className={cn(
                          'rounded-xl border px-3 py-1.5 text-[10px] font-black outline-none transition-colors',
                          u.role === 'admin'
                            ? 'border-rose-200 bg-rose-50 text-rose-600'
                            : 'border-gray-200 bg-gray-50 text-gray-500'
                        )}
                      >
                        <option value="user">người dùng</option>
                        <option value="admin">Quản trị viên</option>
                      </select>
                      <ChevronRight
                        size={14}
                        className="text-gray-300"
                      />
                    </div>
                  </div>
                ))}
                {filteredUsers.length === 0 && (
                  <p className="py-8 text-center text-xs font-bold text-gray-400">
                    Không có người dùng phù hợp
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Quản lý cặp đôi */}
          {tab === 'couples' && (
            <div className="space-y-2">
              {couples.map((c) => (
                <div
                  key={c.id}
                  className="rounded-2xl border border-gray-100 bg-white p-3 shadow-sm"
                >
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-rose-100 text-[10px] font-black text-rose-500">
                      {c.userA.username[0]}
                    </span>
                    <ChevronRight
                      size={12}
                      className="text-gray-300"
                    />
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-rose-100 text-[10px] font-black text-rose-500">
                      {c.userB.username[0]}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs font-bold text-gray-500">
                    {c.userA.username} ({c.userA.email}) & {c.userB.username} (
                    {c.userB.email})
                  </p>
                </div>
              ))}
              {couples.length === 0 && (
                <p className="py-8 text-center text-xs font-bold text-gray-400">
                  Chưa có mối quan hệ nào
                </p>
              )}
            </div>
          )}
        </>
      )}

      {/* Hộp thoại chỉnh sửa thông tin người dùng */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="max-h-[85vh] w-full max-w-md overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-black text-gray-800">Chỉnh sửa người dùng</h2>
                <p className="text-[10px] font-bold text-gray-400">
                  ID: {selectedUser.id}
                </p>
              </div>
              <button
                onClick={closeUserDetail}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-gray-500 transition-colors hover:bg-gray-200"
              >
                <X size={16} />
              </button>
            </div>

            {detailLoading ? (
              <div className="flex items-center justify-center py-12">
                <RefreshCw
                  size={24}
                  className="animate-spin text-gray-300"
                />
              </div>
            ) : detailError ? (
              <div className="mb-4 rounded-2xl bg-red-50 p-4 text-xs font-bold text-red-500">
                {detailError}
              </div>
            ) : (
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-[10px] font-black uppercase tracking-wider text-gray-400">
                    Tên người dùng
                  </label>
                  <input
                    type="text"
                    value={form.username || ''}
                    onChange={(e) =>
                      setForm({ ...form, username: e.target.value })
                    }
                    className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-xs font-bold outline-none focus:border-accent"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[10px] font-black uppercase tracking-wider text-gray-400">
                    Email
                  </label>
                  <input
                    type="email"
                    value={form.email || ''}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-xs font-bold outline-none focus:border-accent"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[10px] font-black uppercase tracking-wider text-gray-400">
                    Mật khẩu mới (để trống để không thay đổi)
                  </label>
                  <input
                    type="password"
                    value={form.password || ''}
                    onChange={(e) =>
                      setForm({ ...form, password: e.target.value })
                    }
                    placeholder="Nhập mật khẩu mới"
                    className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-xs font-bold outline-none focus:border-accent"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[10px] font-black uppercase tracking-wider text-gray-400">
                    URL hình đại diện
                  </label>
                  <input
                    type="text"
                    value={form.avatar || ''}
                    onChange={(e) =>
                      setForm({ ...form, avatar: e.target.value })
                    }
                    placeholder="https://..."
                    className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-xs font-bold outline-none focus:border-accent"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[10px] font-black uppercase tracking-wider text-gray-400">
                    Hồ sơ
                  </label>
                  <textarea
                    value={form.bio || ''}
                    onChange={(e) => setForm({ ...form, bio: e.target.value })}
                    rows={3}
                    className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-xs font-bold outline-none focus:border-accent"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-[10px] font-black uppercase tracking-wider text-gray-400">
                      Trạng thái hiện tại
                    </label>
                    <input
                      type="text"
                      value={form.momentStatus || ''}
                      onChange={(e) =>
                        setForm({ ...form, momentStatus: e.target.value })
                      }
                      placeholder="biểu tượng cảm xúc hoặc văn bản"
                      className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-xs font-bold outline-none focus:border-accent"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] font-black uppercase tracking-wider text-gray-400">
                      Lời nhắn trạng thái
                    </label>
                    <input
                      type="text"
                      value={form.momentStatusText || ''}
                      onChange={(e) =>
                        setForm({ ...form, momentStatusText: e.target.value })
                      }
                      placeholder="Điều tôi muốn nói lúc này"
                      className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-xs font-bold outline-none focus:border-accent"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[10px] font-black uppercase tracking-wider text-gray-400">
                    vai trò
                  </label>
                  <select
                    value={form.role || 'user'}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-xs font-bold outline-none focus:border-accent"
                  >
                    <option value="user">người dùng</option>
                    <option value="admin">Quản trị viên</option>
                  </select>
                </div>

                {userDetail && (
                  <div className="rounded-2xl bg-gray-50 p-3 text-[10px] font-bold text-gray-400">
                    <p>Mã mời:{userDetail.inviteCode}</p>
                    <p>
                      Trạng thái ghép đôi:{userDetail.partnerId ? 'Đã ghép đôi' : 'Chưa ghép đôi'}
                    </p>
                    <p>
                      Thời gian đăng ký:
                      {new Date(userDetail.createdAt).toLocaleString('vi-VN')}
                    </p>
                    <p>
                      Thời gian cập nhật:
                      {new Date(userDetail.updatedAt).toLocaleString('vi-VN')}
                    </p>
                  </div>
                )}

                {detailError && (
                  <div className="rounded-2xl bg-red-50 p-3 text-xs font-bold text-red-500">
                    {detailError}
                  </div>
                )}

                <button
                  onClick={handleSaveUser}
                  disabled={saving}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-accent py-3 text-sm font-black text-on-accent transition-all disabled:opacity-60"
                >
                  {saving ? (
                    <RefreshCw
                      size={16}
                      className="animate-spin"
                    />
                  ) : (
                    <Save size={16} />
                  )}
                  {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
