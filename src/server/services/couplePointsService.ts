import { prisma } from '../db.js'

const PRESET_COUPONS = [
  {
    key: 'massage',
    name: 'Phiếu mát-xa',
    category: 'reward',
    description: 'Sử dụng phiếu này để nhận được dịch vụ massage thân mật',
    price: 50,
    expiryDays: 30
  },
  {
    key: 'no-dishes',
    name: 'Phiếu miễn rửa bát',
    category: 'reward',
    description: 'Với phiếu này, bạn có thể được miễn một công việc rửa bát',
    price: 30,
    expiryDays: 30
  },
  {
    key: 'movie-night',
    name: 'Phiếu xem phim cùng nhau',
    category: 'activity',
    description: 'Với phiếu này, bạn có thể rủ người khác xem phim cùng mình',
    price: 80,
    expiryDays: 60
  },
  {
    key: 'breakfast-in-bed',
    name: 'Phiếu ăn sáng tại giường',
    category: 'reward',
    description: 'Sử dụng voucher này để nhận dịch vụ bữa sáng cạnh giường ngủ',
    price: 60,
    expiryDays: 30
  },
  {
    key: 'apology',
    name: 'Phiếu nhận lỗi',
    category: 'punishment',
    description: 'Sử dụng phiếu này để yêu cầu bên kia thành thật thừa nhận sai lầm của mình một lần',
    price: 20,
    expiryDays: 30
  },
  {
    key: 'back-hug',
    name: 'Phiếu ôm từ phía sau',
    category: 'reward',
    description: 'Sử dụng phiếu này để nhận được một cái ôm ấm áp từ phía sau',
    price: 10,
    expiryDays: 30
  }
]

export async function ensureCouple(userId: string) {
  const couple = await prisma.couple.findFirst({
    where: { OR: [{ userAId: userId }, { userBId: userId }] }
  })
  return couple
}

export function getPartnerId(
  couple: { userAId: string; userBId: string },
  userId: string
) {
  return couple.userAId === userId ? couple.userBId : couple.userAId
}

export async function ensurePointSettings(coupleId: string) {
  return prisma.couplePointSettings.upsert({
    where: { coupleId },
    update: {},
    create: { coupleId }
  })
}

export async function ensurePointBalance(userId: string, coupleId: string) {
  return prisma.pointBalance.upsert({
    where: { userId_coupleId: { userId, coupleId } },
    update: {},
    create: { userId, coupleId }
  })
}

export function todayDate() {
  const now = new Date()
  return new Date(
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0, 0)
  )
}

export function addDays(date: Date, days: number) {
  const d = new Date(date)
  d.setUTCDate(d.getUTCDate() + days)
  return d
}

export function calculateLongestStreak(dates: Date[]): number {
  if (dates.length === 0) return 0
  const sorted = [...dates].sort((a, b) => a.getTime() - b.getTime())
  let longestStreak = 1
  let tempStreak = 1
  for (let i = 1; i < sorted.length; i++) {
    const prev = sorted[i - 1]
    const curr = sorted[i]
    if (addDays(prev, 1).getTime() === curr.getTime()) {
      tempStreak += 1
    } else {
      tempStreak = 1
    }
    longestStreak = Math.max(longestStreak, tempStreak)
  }
  return longestStreak
}

export function calculateCheckInPoints(
  consecutiveDays: number,
  baseScore: number
): number {
  return Math.max(1, consecutiveDays) * Math.max(1, baseScore)
}

export function canTransfer(
  balance: number,
  amount: number
): { ok: boolean; reason?: string } {
  if (!Number.isInteger(amount) || amount <= 0) {
    return { ok: false, reason: 'Số điểm chuyển phải là số nguyên dương' }
  }
  if (balance < amount) {
    return { ok: false, reason: 'Không đủ điểm' }
  }
  return { ok: true }
}

export function resolveCouponStatus(
  currentStatus: string,
  now: Date,
  expiresAt?: Date | null,
  usedAt?: Date | null
): string {
  if (currentStatus === 'used' || usedAt) return 'used'
  if (currentStatus === 'expired') return 'expired'
  if (expiresAt && expiresAt < now) return 'expired'
  return 'unused'
}

export async function getCheckInStatus(userId: string, coupleId: string) {
  const today = todayDate()
  const [todayCheckIn, yesterdayCheckIn, allCheckIns] = await Promise.all([
    prisma.checkIn.findFirst({
      where: { userId, coupleId, date: today }
    }),
    prisma.checkIn.findFirst({
      where: { userId, coupleId, date: addDays(today, -1) }
    }),
    prisma.checkIn.findMany({
      where: { userId, coupleId },
      orderBy: { date: 'desc' }
    })
  ])

  let currentStreak = 0
  if (todayCheckIn) {
    currentStreak = todayCheckIn.consecutiveDays
  } else if (yesterdayCheckIn) {
    currentStreak = yesterdayCheckIn.consecutiveDays
  }

  const longestStreak = calculateLongestStreak(allCheckIns.map((ci) => ci.date))

  return {
    todayChecked: Boolean(todayCheckIn),
    currentStreak,
    longestStreak: Math.max(longestStreak, currentStreak),
    checkedDates: allCheckIns.map((ci) => formatLocalDate(ci.date))
  }
}

function formatLocalDate(date: Date): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(date.getUTCDate()).padStart(2, '0')}`
}

export async function performCheckIn(userId: string, coupleId: string) {
  const today = todayDate()
  const existing = await prisma.checkIn.findFirst({
    where: { userId, coupleId, date: today }
  })
  if (existing) {
    throw new Error('Đã đăng nhập hôm nay')
  }

  const yesterday = addDays(today, -1)
  const yesterdayCheckIn = await prisma.checkIn.findFirst({
    where: { userId, coupleId, date: yesterday }
  })

  const consecutiveDays = yesterdayCheckIn
    ? yesterdayCheckIn.consecutiveDays + 1
    : 1
  const settings = await ensurePointSettings(coupleId)
  const pointsEarned = calculateCheckInPoints(
    consecutiveDays,
    settings.baseScore
  )

  await prisma.$transaction(async (tx) => {
    await tx.checkIn.create({
      data: {
        date: today,
        userId,
        coupleId,
        consecutiveDays,
        pointsEarned
      }
    })

    await tx.pointBalance.upsert({
      where: { userId_coupleId: { userId, coupleId } },
      update: {
        balance: { increment: pointsEarned },
        totalEarned: { increment: pointsEarned }
      },
      create: {
        userId,
        coupleId,
        balance: pointsEarned,
        totalEarned: pointsEarned
      }
    })

    await tx.pointTransaction.create({
      data: {
        userId,
        coupleId,
        amount: pointsEarned,
        type: 'check_in',
        description: `Đăng nhập liên tục trong ${consecutiveDays} ngày`
      }
    })
  })

  return { consecutiveDays, pointsEarned }
}

export async function getPointOverview(userId: string, coupleId: string) {
  const couple = await prisma.couple.findUnique({ where: { id: coupleId } })
  const partnerId = couple
    ? couple.userAId === userId
      ? couple.userBId
      : couple.userAId
    : null

  const [myBalance, partnerBalance, settings, myStatus, partnerStatus] =
    await Promise.all([
      ensurePointBalance(userId, coupleId),
      partnerId ? ensurePointBalance(partnerId, coupleId) : null,
      ensurePointSettings(coupleId),
      getCheckInStatus(userId, coupleId),
      partnerId ? getCheckInStatus(partnerId, coupleId) : null
    ])

  const today = todayDate()
  const todayCheckIn = await prisma.checkIn.findFirst({
    where: { userId, coupleId, date: today }
  })

  return {
    myBalance: myBalance.balance,
    myTotalEarned: myBalance.totalEarned,
    myTotalSpent: myBalance.totalSpent,
    partnerBalance: partnerBalance?.balance ?? 0,
    partnerTotalEarned: partnerBalance?.totalEarned ?? 0,
    partnerTotalSpent: partnerBalance?.totalSpent ?? 0,
    myStreak: myStatus.currentStreak,
    partnerStreak: partnerStatus?.currentStreak ?? 0,
    todayPoints: todayCheckIn?.pointsEarned ?? 0,
    baseScore: settings.baseScore,
    checkInReminder: settings.checkInReminder
  }
}

export async function getTransactions(
  userId: string,
  coupleId: string,
  limit = 50
) {
  return prisma.pointTransaction.findMany({
    where: { userId, coupleId },
    orderBy: { createdAt: 'desc' },
    take: limit
  })
}

export async function transferPoints(
  senderId: string,
  coupleId: string,
  amount: number,
  note?: string
) {
  const couple = await prisma.couple.findUnique({ where: { id: coupleId } })
  if (!couple) {
    throw new Error('Mối quan hệ vợ chồng không tồn tại')
  }
  const receiverId =
    couple.userAId === senderId ? couple.userBId : couple.userAId

  await prisma.$transaction(async (tx) => {
    const senderBalance = await tx.pointBalance.findUnique({
      where: { userId_coupleId: { userId: senderId, coupleId } }
    })
    const check = canTransfer(senderBalance?.balance ?? 0, amount)
    if (!check.ok) {
      throw new Error(check.reason)
    }

    await tx.pointBalance.update({
      where: { id: senderBalance.id },
      data: {
        balance: { decrement: amount },
        totalSpent: { increment: amount }
      }
    })

    await tx.pointBalance.upsert({
      where: { userId_coupleId: { userId: receiverId, coupleId } },
      update: {
        balance: { increment: amount },
        totalEarned: { increment: amount }
      },
      create: {
        userId: receiverId,
        coupleId,
        balance: amount,
        totalEarned: amount
      }
    })

    await tx.pointTransaction.create({
      data: {
        userId: senderId,
        coupleId,
        amount: -amount,
        type: 'transfer_out',
        relatedUserId: receiverId,
        description: note || 'Chuyển tiền tới TA'
      }
    })

    await tx.pointTransaction.create({
      data: {
        userId: receiverId,
        coupleId,
        amount,
        type: 'transfer_in',
        relatedUserId: senderId,
        description: note || 'Chuyển từ TA'
      }
    })

    const now = new Date()
    const timeStr = now.toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit'
    })
    await tx.message.create({
      data: {
        content: `💸 Chuyển điểm · Chuyển sang điểm TA ${amount} · PS: ${note || 'Không có'} · Thời gian giao dịch: ${timeStr}`,
        senderId,
        userId: senderId,
        timestamp: timeStr
      }
    })
  })

  return { receiverId, amount }
}

export async function ensurePresetCoupons(
  coupleId: string,
  createdById: string
) {
  const existing = await prisma.couponTemplate.findFirst({
    where: { coupleId, isPreset: true }
  })
  if (existing) return

  await prisma.couponTemplate.createMany({
    data: PRESET_COUPONS.map((preset) => ({
      coupleId,
      name: preset.name,
      description: preset.description,
      category: preset.category,
      price: preset.price,
      expiryDays: preset.expiryDays,
      isPreset: true,
      presetKey: preset.key,
      createdById
    }))
  })
}

export async function getStoreTemplates(coupleId: string, createdById: string) {
  await ensurePresetCoupons(coupleId, createdById)
  return prisma.couponTemplate.findMany({
    where: { coupleId, isDeleted: false },
    orderBy: [{ isPreset: 'desc' }, { createdAt: 'desc' }]
  })
}

export async function createCouponTemplate(
  coupleId: string,
  createdById: string,
  data: {
    name: string
    description?: string
    category: string
    price: number
    expiryDays?: number | null
  }
) {
  return prisma.couponTemplate.create({
    data: {
      coupleId,
      createdById,
      name: data.name,
      description: data.description,
      category: data.category,
      price: data.price,
      expiryDays: data.expiryDays ?? null,
      isPreset: false
    }
  })
}

export async function updateCouponTemplate(
  templateId: string,
  coupleId: string,
  data: {
    name?: string
    description?: string
    category?: string
    price?: number
    expiryDays?: number | null
  }
) {
  const template = await prisma.couponTemplate.findFirst({
    where: { id: templateId, coupleId, isDeleted: false }
  })
  if (!template) {
    throw new Error('Mẫu không tồn tại hoặc không thể chỉnh sửa')
  }

  return prisma.couponTemplate.update({
    where: { id: templateId },
    data: {
      name: data.name,
      description: data.description,
      category: data.category,
      price: data.price,
      expiryDays: data.expiryDays ?? null
    }
  })
}

export async function deleteCouponTemplate(
  templateId: string,
  coupleId: string
) {
  const template = await prisma.couponTemplate.findFirst({
    where: { id: templateId, coupleId }
  })
  if (!template) {
    throw new Error('Mẫu không tồn tại hoặc không thể xóa được')
  }

  return prisma.couponTemplate.update({
    where: { id: templateId },
    data: { isDeleted: true }
  })
}

export async function buyCoupon(
  buyerId: string,
  coupleId: string,
  templateId: string,
  note?: string
) {
  const template = await prisma.couponTemplate.findFirst({
    where: { id: templateId, coupleId, isDeleted: false }
  })
  if (!template) {
    throw new Error('Sản phẩm không tồn tại')
  }

  const balance = await ensurePointBalance(buyerId, coupleId)
  if (balance.balance < template.price) {
    throw new Error('Không đủ điểm')
  }

  const expiresAt = template.expiryDays
    ? addDays(todayDate(), template.expiryDays)
    : null

  const userCoupon = await prisma.$transaction(async (tx) => {
    await tx.pointBalance.update({
      where: { id: balance.id },
      data: {
        balance: { decrement: template.price },
        totalSpent: { increment: template.price }
      }
    })

    await tx.pointTransaction.create({
      data: {
        userId: buyerId,
        coupleId,
        amount: -template.price,
        type: 'purchase',
        relatedCouponId: templateId,
        description: `Mua "${template.name}"`
      }
    })

    return tx.userCoupon.create({
      data: {
        templateId,
        ownerId: buyerId,
        coupleId,
        status: 'unused',
        expiresAt,
        note
      }
    })
  })

  return userCoupon
}

export async function getMyCoupons(userId: string, coupleId: string) {
  const now = new Date()
  const coupons = await prisma.userCoupon.findMany({
    where: { ownerId: userId, coupleId },
    include: { template: true },
    orderBy: { boughtAt: 'desc' }
  })

  const updated: typeof coupons = []
  for (const coupon of coupons) {
    const resolved = resolveCouponStatus(
      coupon.status,
      now,
      coupon.expiresAt,
      coupon.usedAt
    )
    if (resolved !== coupon.status) {
      await prisma.userCoupon.update({
        where: { id: coupon.id },
        data: { status: resolved }
      })
      coupon.status = resolved
    }
    updated.push(coupon)
  }

  return updated
}

export async function sendCoupon(
  senderId: string,
  coupleId: string,
  couponId: string,
  note?: string
) {
  const couple = await prisma.couple.findUnique({ where: { id: coupleId } })
  if (!couple) {
    throw new Error('Mối quan hệ vợ chồng không tồn tại')
  }
  const receiverId =
    couple.userAId === senderId ? couple.userBId : couple.userAId

  const coupon = await prisma.userCoupon.findFirst({
    where: { id: couponId, ownerId: senderId, coupleId, status: 'unused' },
    include: { template: true }
  })
  if (!coupon) {
    throw new Error('Phiếu không tồn tại hoặc đã được sử dụng')
  }

  await prisma.$transaction(async (tx) => {
    await tx.userCoupon.update({
      where: { id: couponId },
      data: {
        ownerId: receiverId,
        sentAt: new Date(),
        sentById: senderId,
        note: note || coupon.note
      }
    })

    await tx.pointTransaction.create({
      data: {
        userId: senderId,
        coupleId,
        amount: 0,
        type: 'send',
        relatedUserId: receiverId,
        relatedCouponId: couponId,
        description: `Tặng quà "${coupon.template.name}" cho TA`
      }
    })

    await tx.pointTransaction.create({
      data: {
        userId: receiverId,
        coupleId,
        amount: 0,
        type: 'receive',
        relatedUserId: senderId,
        relatedCouponId: couponId,
        description: `Nhận được quà "${coupon.template.name}" từ TA`
      }
    })

    const now = new Date()
    const timeStr = now.toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit'
    })
    const expiresAtStr = coupon.expiresAt
      ? coupon.expiresAt.toLocaleDateString('vi-VN')
      : 'Có hiệu lực vĩnh viễn'
    await tx.message.create({
      data: {
        content: `🎁 Phiếu quà tặng · Tặng cho TA "${coupon.template.name}" (trị giá ${coupon.template.price} điểm, mã ${coupon.id.slice(-6)}) · PS: ${note || 'Không có'} · Có hiệu lực đến ${expiresAtStr} · Thời gian giao dịch: ${timeStr}`,
        senderId,
        userId: senderId,
        timestamp: timeStr
      }
    })
  })

  return { receiverId }
}

export async function useCoupon(
  userId: string,
  coupleId: string,
  couponId: string
) {
  const coupon = await prisma.userCoupon.findFirst({
    where: { id: couponId, ownerId: userId, coupleId, status: 'unused' },
    include: { template: true }
  })
  if (!coupon) {
    throw new Error('Phiếu không tồn tại hoặc đã được sử dụng')
  }

  if (coupon.expiresAt && coupon.expiresAt < new Date()) {
    await prisma.userCoupon.update({
      where: { id: couponId },
      data: { status: 'expired' }
    })
    throw new Error('Phiếu đã hết hạn')
  }

  await prisma.$transaction(async (tx) => {
    await tx.userCoupon.update({
      where: { id: couponId },
      data: { status: 'used', usedAt: new Date() }
    })

    await tx.pointTransaction.create({
      data: {
        userId,
        coupleId,
        amount: 0,
        type: 'use',
        relatedCouponId: couponId,
        description: `Sử dụng "${coupon.template.name}"`
      }
    })

    const now = new Date()
    const timeStr = now.toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit'
    })
    const expiresAtStr = coupon.expiresAt
      ? coupon.expiresAt.toLocaleDateString('vi-VN')
      : 'Có hiệu lực vĩnh viễn'
    await tx.message.create({
      data: {
        content: `🎫 Voucher · "${coupon.template.name}" (trị giá ${coupon.template.price} điểm, mã ${coupon.id.slice(-6)}) · Có hiệu lực đến ${expiresAtStr} · Thời gian giao dịch: ${timeStr}`,
        senderId: userId,
        userId,
        timestamp: timeStr
      }
    })
  })

  return coupon
}

export async function updatePointSettings(
  coupleId: string,
  data: { baseScore?: number; checkInReminder?: boolean }
) {
  return prisma.couplePointSettings.update({
    where: { coupleId },
    data
  })
}
