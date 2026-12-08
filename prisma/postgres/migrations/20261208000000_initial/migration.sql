-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "internal_app";

-- CreateTable
CREATE TABLE "internal_app"."users" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'user',
    "avatar" TEXT,
    "bio" TEXT,
    "momentStatus" TEXT,
    "momentStatusText" TEXT,
    "momentStatusUpdatedAt" TIMESTAMP(3),
    "inviteCode" TEXT NOT NULL,
    "partnerId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "internal_app"."couples" (
    "id" TEXT NOT NULL,
    "name" TEXT,
    "bio" TEXT,
    "coverImage" TEXT,
    "coverCarousel" JSONB,
    "themeConfig" JSONB,
    "notificationConfig" JSONB,
    "startDate" DATE,
    "userAId" TEXT NOT NULL,
    "userBId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "couples_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "internal_app"."anniversaries" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "isImportant" BOOLEAN NOT NULL DEFAULT false,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "anniversaries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "internal_app"."album_images" (
    "id" TEXT NOT NULL,
    "src" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "mediaType" TEXT NOT NULL DEFAULT 'image',
    "height" TEXT,
    "date" TIMESTAMP(3) NOT NULL,
    "category" TEXT,
    "locationAddress" TEXT,
    "lat" DOUBLE PRECISION,
    "lng" DOUBLE PRECISION,
    "locationSource" TEXT,
    "locationAccuracyMeters" DOUBLE PRECISION,
    "locationPoiId" TEXT,
    "locationPoiName" TEXT,
    "locationAdcode" TEXT,
    "locationCoordinateSystem" TEXT DEFAULT 'GCJ02',
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "album_images_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "internal_app"."album_comments" (
    "id" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "albumImageId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "album_comments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "internal_app"."album_likes" (
    "id" TEXT NOT NULL,
    "albumImageId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "album_likes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "internal_app"."diaries" (
    "id" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "mood" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "location" TEXT,
    "images" JSONB,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "diaries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "internal_app"."todos" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "targetDate" TIMESTAMP(3),
    "completed" BOOLEAN NOT NULL DEFAULT false,
    "completedAt" TIMESTAMP(3),
    "completedById" TEXT,
    "memoryNote" TEXT,
    "memoryImages" JSONB,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "category" TEXT NOT NULL,
    "autoSource" TEXT,
    "autoSourceKey" TEXT,
    "autoDate" DATE,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "todos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "internal_app"."messages" (
    "id" TEXT NOT NULL,
    "senderId" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "imageUrl" TEXT,
    "timestamp" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "replyToId" TEXT,

    CONSTRAINT "messages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "internal_app"."daily_ratings" (
    "id" TEXT NOT NULL,
    "score" INTEGER NOT NULL,
    "note" TEXT,
    "date" DATE NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "daily_ratings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "internal_app"."menu_dishes" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "description" TEXT,
    "imageUrl" TEXT,
    "coupleId" TEXT NOT NULL,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "menu_dishes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "internal_app"."meal_order_items" (
    "id" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "dishName" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "note" TEXT,
    "description" TEXT,
    "imageUrl" TEXT,
    "coupleId" TEXT NOT NULL,
    "createdById" TEXT NOT NULL,
    "dishId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "meal_order_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "internal_app"."kitchen_recipes" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "summary" TEXT,
    "imageUrl" TEXT,
    "difficulty" TEXT,
    "cookTime" INTEGER,
    "servings" INTEGER,
    "ingredients" JSONB,
    "steps" JSONB,
    "coupleId" TEXT NOT NULL,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "kitchen_recipes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "internal_app"."kitchen_recipe_favorites" (
    "id" TEXT NOT NULL,
    "recipeId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "kitchen_recipe_favorites_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "internal_app"."kitchen_shopping_lists" (
    "id" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "coupleId" TEXT NOT NULL,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "kitchen_shopping_lists_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "internal_app"."kitchen_shopping_list_items" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "quantity" DOUBLE PRECISION,
    "unit" TEXT,
    "note" TEXT,
    "checked" BOOLEAN NOT NULL DEFAULT false,
    "listId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "kitchen_shopping_list_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "internal_app"."kitchen_cook_checkins" (
    "id" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "recipeId" TEXT,
    "title" TEXT NOT NULL,
    "imageUrl" TEXT,
    "note" TEXT,
    "rating" INTEGER,
    "coupleId" TEXT NOT NULL,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "kitchen_cook_checkins_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "internal_app"."period_records" (
    "id" TEXT NOT NULL,
    "startDate" DATE NOT NULL,
    "endDate" DATE,
    "flow" TEXT,
    "painLevel" INTEGER,
    "symptoms" JSONB,
    "note" TEXT,
    "coupleId" TEXT NOT NULL,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "period_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "internal_app"."period_daily_logs" (
    "id" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "flow" TEXT,
    "painLevel" INTEGER,
    "symptoms" JSONB,
    "moods" JSONB,
    "energyLevel" INTEGER,
    "temperatureCelsius" DECIMAL(4,2),
    "lhTestResult" TEXT,
    "intercourse" BOOLEAN NOT NULL DEFAULT false,
    "note" TEXT,
    "coupleId" TEXT NOT NULL,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "period_daily_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "internal_app"."period_settings" (
    "id" TEXT NOT NULL,
    "mode" TEXT NOT NULL DEFAULT 'cycle',
    "defaultCycleDays" INTEGER NOT NULL DEFAULT 28,
    "defaultPeriodDays" INTEGER NOT NULL DEFAULT 5,
    "reminderLeadDays" INTEGER NOT NULL DEFAULT 3,
    "autoSyncCareTodos" BOOLEAN NOT NULL DEFAULT true,
    "coupleId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "period_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "internal_app"."ai_config" (
    "id" TEXT NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT false,
    "provider" TEXT NOT NULL DEFAULT 'openai-compatible',
    "openaiApiKey" TEXT,
    "openaiBaseUrl" TEXT,
    "openaiModel" TEXT,
    "openaiTemperature" DOUBLE PRECISION,
    "openaiMaxTokens" INTEGER,
    "openaiTimeoutMs" INTEGER,
    "geminiApiKey" TEXT,
    "geminiModel" TEXT,
    "geminiTemperature" DOUBLE PRECISION,
    "geminiMaxTokens" INTEGER,
    "geminiTimeoutMs" INTEGER,
    "claudeApiKey" TEXT,
    "claudeModel" TEXT,
    "claudeMaxTokens" INTEGER,
    "claudeTimeoutMs" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ai_config_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "internal_app"."notifications" (
    "id" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "read" BOOLEAN NOT NULL DEFAULT false,
    "userId" TEXT NOT NULL,
    "coupleId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "internal_app"."check_ins" (
    "id" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "userId" TEXT NOT NULL,
    "coupleId" TEXT NOT NULL,
    "consecutiveDays" INTEGER NOT NULL DEFAULT 1,
    "pointsEarned" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "check_ins_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "internal_app"."point_balances" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "coupleId" TEXT NOT NULL,
    "balance" INTEGER NOT NULL DEFAULT 0,
    "totalEarned" INTEGER NOT NULL DEFAULT 0,
    "totalSpent" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "point_balances_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "internal_app"."point_transactions" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "coupleId" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "type" TEXT NOT NULL,
    "relatedUserId" TEXT,
    "relatedCouponId" TEXT,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "point_transactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "internal_app"."coupon_templates" (
    "id" TEXT NOT NULL,
    "coupleId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "category" TEXT NOT NULL,
    "price" INTEGER NOT NULL,
    "expiryDays" INTEGER,
    "isPreset" BOOLEAN NOT NULL DEFAULT false,
    "presetKey" TEXT,
    "icon" TEXT,
    "isDeleted" BOOLEAN NOT NULL DEFAULT false,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "coupon_templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "internal_app"."user_coupons" (
    "id" TEXT NOT NULL,
    "templateId" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "coupleId" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "boughtAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usedAt" TIMESTAMP(3),
    "sentAt" TIMESTAMP(3),
    "sentById" TEXT,
    "expiresAt" TIMESTAMP(3),
    "note" TEXT,

    CONSTRAINT "user_coupons_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "internal_app"."couple_point_settings" (
    "id" TEXT NOT NULL,
    "coupleId" TEXT NOT NULL,
    "baseScore" INTEGER NOT NULL DEFAULT 10,
    "checkInReminder" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "couple_point_settings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "internal_app"."users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "users_inviteCode_key" ON "internal_app"."users"("inviteCode");

-- CreateIndex
CREATE INDEX "couples_userAId_idx" ON "internal_app"."couples"("userAId");

-- CreateIndex
CREATE INDEX "couples_userBId_idx" ON "internal_app"."couples"("userBId");

-- CreateIndex
CREATE INDEX "anniversaries_userId_idx" ON "internal_app"."anniversaries"("userId");

-- CreateIndex
CREATE INDEX "album_images_userId_idx" ON "internal_app"."album_images"("userId");

-- CreateIndex
CREATE INDEX "album_comments_albumImageId_idx" ON "internal_app"."album_comments"("albumImageId");

-- CreateIndex
CREATE INDEX "album_comments_userId_idx" ON "internal_app"."album_comments"("userId");

-- CreateIndex
CREATE INDEX "album_likes_albumImageId_idx" ON "internal_app"."album_likes"("albumImageId");

-- CreateIndex
CREATE INDEX "album_likes_userId_idx" ON "internal_app"."album_likes"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "album_likes_albumImageId_userId_key" ON "internal_app"."album_likes"("albumImageId", "userId");

-- CreateIndex
CREATE INDEX "diaries_userId_idx" ON "internal_app"."diaries"("userId");

-- CreateIndex
CREATE INDEX "todos_userId_idx" ON "internal_app"."todos"("userId");

-- CreateIndex
CREATE INDEX "todos_completed_isFeatured_sortOrder_idx" ON "internal_app"."todos"("completed", "isFeatured", "sortOrder");

-- CreateIndex
CREATE INDEX "todos_autoSource_autoSourceKey_autoDate_idx" ON "internal_app"."todos"("autoSource", "autoSourceKey", "autoDate");

-- CreateIndex
CREATE INDEX "messages_userId_idx" ON "internal_app"."messages"("userId");

-- CreateIndex
CREATE INDEX "messages_replyToId_idx" ON "internal_app"."messages"("replyToId");

-- CreateIndex
CREATE INDEX "daily_ratings_userId_idx" ON "internal_app"."daily_ratings"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "daily_ratings_userId_date_key" ON "internal_app"."daily_ratings"("userId", "date");

-- CreateIndex
CREATE INDEX "menu_dishes_coupleId_idx" ON "internal_app"."menu_dishes"("coupleId");

-- CreateIndex
CREATE INDEX "menu_dishes_createdById_idx" ON "internal_app"."menu_dishes"("createdById");

-- CreateIndex
CREATE UNIQUE INDEX "menu_dishes_coupleId_name_key" ON "internal_app"."menu_dishes"("coupleId", "name");

-- CreateIndex
CREATE INDEX "meal_order_items_coupleId_date_idx" ON "internal_app"."meal_order_items"("coupleId", "date");

-- CreateIndex
CREATE INDEX "meal_order_items_createdById_idx" ON "internal_app"."meal_order_items"("createdById");

-- CreateIndex
CREATE INDEX "meal_order_items_dishId_idx" ON "internal_app"."meal_order_items"("dishId");

-- CreateIndex
CREATE UNIQUE INDEX "meal_order_items_coupleId_date_dishName_key" ON "internal_app"."meal_order_items"("coupleId", "date", "dishName");

-- CreateIndex
CREATE INDEX "kitchen_recipes_coupleId_idx" ON "internal_app"."kitchen_recipes"("coupleId");

-- CreateIndex
CREATE INDEX "kitchen_recipes_createdById_idx" ON "internal_app"."kitchen_recipes"("createdById");

-- CreateIndex
CREATE UNIQUE INDEX "kitchen_recipes_coupleId_title_key" ON "internal_app"."kitchen_recipes"("coupleId", "title");

-- CreateIndex
CREATE INDEX "kitchen_recipe_favorites_userId_idx" ON "internal_app"."kitchen_recipe_favorites"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "kitchen_recipe_favorites_recipeId_userId_key" ON "internal_app"."kitchen_recipe_favorites"("recipeId", "userId");

-- CreateIndex
CREATE INDEX "kitchen_shopping_lists_createdById_idx" ON "internal_app"."kitchen_shopping_lists"("createdById");

-- CreateIndex
CREATE UNIQUE INDEX "kitchen_shopping_lists_coupleId_date_key" ON "internal_app"."kitchen_shopping_lists"("coupleId", "date");

-- CreateIndex
CREATE INDEX "kitchen_shopping_list_items_listId_idx" ON "internal_app"."kitchen_shopping_list_items"("listId");

-- CreateIndex
CREATE INDEX "kitchen_cook_checkins_coupleId_date_idx" ON "internal_app"."kitchen_cook_checkins"("coupleId", "date");

-- CreateIndex
CREATE INDEX "kitchen_cook_checkins_createdById_idx" ON "internal_app"."kitchen_cook_checkins"("createdById");

-- CreateIndex
CREATE INDEX "period_records_coupleId_startDate_idx" ON "internal_app"."period_records"("coupleId", "startDate");

-- CreateIndex
CREATE INDEX "period_records_createdById_idx" ON "internal_app"."period_records"("createdById");

-- CreateIndex
CREATE INDEX "period_daily_logs_createdById_idx" ON "internal_app"."period_daily_logs"("createdById");

-- CreateIndex
CREATE UNIQUE INDEX "period_daily_logs_coupleId_date_key" ON "internal_app"."period_daily_logs"("coupleId", "date");

-- CreateIndex
CREATE UNIQUE INDEX "period_settings_coupleId_key" ON "internal_app"."period_settings"("coupleId");

-- CreateIndex
CREATE INDEX "notifications_userId_idx" ON "internal_app"."notifications"("userId");

-- CreateIndex
CREATE INDEX "notifications_coupleId_idx" ON "internal_app"."notifications"("coupleId");

-- CreateIndex
CREATE INDEX "check_ins_coupleId_userId_date_idx" ON "internal_app"."check_ins"("coupleId", "userId", "date");

-- CreateIndex
CREATE UNIQUE INDEX "check_ins_userId_coupleId_date_key" ON "internal_app"."check_ins"("userId", "coupleId", "date");

-- CreateIndex
CREATE INDEX "point_balances_coupleId_idx" ON "internal_app"."point_balances"("coupleId");

-- CreateIndex
CREATE UNIQUE INDEX "point_balances_userId_coupleId_key" ON "internal_app"."point_balances"("userId", "coupleId");

-- CreateIndex
CREATE INDEX "point_transactions_userId_coupleId_createdAt_idx" ON "internal_app"."point_transactions"("userId", "coupleId", "createdAt");

-- CreateIndex
CREATE INDEX "coupon_templates_coupleId_category_idx" ON "internal_app"."coupon_templates"("coupleId", "category");

-- CreateIndex
CREATE INDEX "user_coupons_ownerId_status_idx" ON "internal_app"."user_coupons"("ownerId", "status");

-- CreateIndex
CREATE INDEX "user_coupons_coupleId_ownerId_idx" ON "internal_app"."user_coupons"("coupleId", "ownerId");

-- CreateIndex
CREATE UNIQUE INDEX "couple_point_settings_coupleId_key" ON "internal_app"."couple_point_settings"("coupleId");

-- AddForeignKey
ALTER TABLE "internal_app"."couples" ADD CONSTRAINT "couples_userAId_fkey" FOREIGN KEY ("userAId") REFERENCES "internal_app"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_app"."couples" ADD CONSTRAINT "couples_userBId_fkey" FOREIGN KEY ("userBId") REFERENCES "internal_app"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_app"."anniversaries" ADD CONSTRAINT "anniversaries_userId_fkey" FOREIGN KEY ("userId") REFERENCES "internal_app"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_app"."album_images" ADD CONSTRAINT "album_images_userId_fkey" FOREIGN KEY ("userId") REFERENCES "internal_app"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_app"."album_comments" ADD CONSTRAINT "album_comments_albumImageId_fkey" FOREIGN KEY ("albumImageId") REFERENCES "internal_app"."album_images"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_app"."album_comments" ADD CONSTRAINT "album_comments_userId_fkey" FOREIGN KEY ("userId") REFERENCES "internal_app"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_app"."album_likes" ADD CONSTRAINT "album_likes_albumImageId_fkey" FOREIGN KEY ("albumImageId") REFERENCES "internal_app"."album_images"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_app"."album_likes" ADD CONSTRAINT "album_likes_userId_fkey" FOREIGN KEY ("userId") REFERENCES "internal_app"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_app"."diaries" ADD CONSTRAINT "diaries_userId_fkey" FOREIGN KEY ("userId") REFERENCES "internal_app"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_app"."todos" ADD CONSTRAINT "todos_userId_fkey" FOREIGN KEY ("userId") REFERENCES "internal_app"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_app"."messages" ADD CONSTRAINT "messages_userId_fkey" FOREIGN KEY ("userId") REFERENCES "internal_app"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_app"."messages" ADD CONSTRAINT "messages_replyToId_fkey" FOREIGN KEY ("replyToId") REFERENCES "internal_app"."messages"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_app"."daily_ratings" ADD CONSTRAINT "daily_ratings_userId_fkey" FOREIGN KEY ("userId") REFERENCES "internal_app"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_app"."menu_dishes" ADD CONSTRAINT "menu_dishes_coupleId_fkey" FOREIGN KEY ("coupleId") REFERENCES "internal_app"."couples"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_app"."menu_dishes" ADD CONSTRAINT "menu_dishes_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "internal_app"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_app"."meal_order_items" ADD CONSTRAINT "meal_order_items_coupleId_fkey" FOREIGN KEY ("coupleId") REFERENCES "internal_app"."couples"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_app"."meal_order_items" ADD CONSTRAINT "meal_order_items_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "internal_app"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_app"."meal_order_items" ADD CONSTRAINT "meal_order_items_dishId_fkey" FOREIGN KEY ("dishId") REFERENCES "internal_app"."menu_dishes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_app"."kitchen_recipes" ADD CONSTRAINT "kitchen_recipes_coupleId_fkey" FOREIGN KEY ("coupleId") REFERENCES "internal_app"."couples"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_app"."kitchen_recipes" ADD CONSTRAINT "kitchen_recipes_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "internal_app"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_app"."kitchen_recipe_favorites" ADD CONSTRAINT "kitchen_recipe_favorites_userId_fkey" FOREIGN KEY ("userId") REFERENCES "internal_app"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_app"."kitchen_shopping_lists" ADD CONSTRAINT "kitchen_shopping_lists_coupleId_fkey" FOREIGN KEY ("coupleId") REFERENCES "internal_app"."couples"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_app"."kitchen_shopping_lists" ADD CONSTRAINT "kitchen_shopping_lists_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "internal_app"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_app"."kitchen_shopping_list_items" ADD CONSTRAINT "kitchen_shopping_list_items_listId_fkey" FOREIGN KEY ("listId") REFERENCES "internal_app"."kitchen_shopping_lists"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_app"."kitchen_cook_checkins" ADD CONSTRAINT "kitchen_cook_checkins_coupleId_fkey" FOREIGN KEY ("coupleId") REFERENCES "internal_app"."couples"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_app"."kitchen_cook_checkins" ADD CONSTRAINT "kitchen_cook_checkins_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "internal_app"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_app"."period_records" ADD CONSTRAINT "period_records_coupleId_fkey" FOREIGN KEY ("coupleId") REFERENCES "internal_app"."couples"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_app"."period_records" ADD CONSTRAINT "period_records_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "internal_app"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_app"."period_daily_logs" ADD CONSTRAINT "period_daily_logs_coupleId_fkey" FOREIGN KEY ("coupleId") REFERENCES "internal_app"."couples"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_app"."period_daily_logs" ADD CONSTRAINT "period_daily_logs_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "internal_app"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_app"."period_settings" ADD CONSTRAINT "period_settings_coupleId_fkey" FOREIGN KEY ("coupleId") REFERENCES "internal_app"."couples"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_app"."notifications" ADD CONSTRAINT "notifications_userId_fkey" FOREIGN KEY ("userId") REFERENCES "internal_app"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_app"."notifications" ADD CONSTRAINT "notifications_coupleId_fkey" FOREIGN KEY ("coupleId") REFERENCES "internal_app"."couples"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_app"."check_ins" ADD CONSTRAINT "check_ins_userId_fkey" FOREIGN KEY ("userId") REFERENCES "internal_app"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_app"."check_ins" ADD CONSTRAINT "check_ins_coupleId_fkey" FOREIGN KEY ("coupleId") REFERENCES "internal_app"."couples"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_app"."point_balances" ADD CONSTRAINT "point_balances_userId_fkey" FOREIGN KEY ("userId") REFERENCES "internal_app"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_app"."point_balances" ADD CONSTRAINT "point_balances_coupleId_fkey" FOREIGN KEY ("coupleId") REFERENCES "internal_app"."couples"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_app"."point_transactions" ADD CONSTRAINT "point_transactions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "internal_app"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_app"."point_transactions" ADD CONSTRAINT "point_transactions_coupleId_fkey" FOREIGN KEY ("coupleId") REFERENCES "internal_app"."couples"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_app"."coupon_templates" ADD CONSTRAINT "coupon_templates_coupleId_fkey" FOREIGN KEY ("coupleId") REFERENCES "internal_app"."couples"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_app"."coupon_templates" ADD CONSTRAINT "coupon_templates_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "internal_app"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_app"."user_coupons" ADD CONSTRAINT "user_coupons_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "internal_app"."coupon_templates"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_app"."user_coupons" ADD CONSTRAINT "user_coupons_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "internal_app"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_app"."user_coupons" ADD CONSTRAINT "user_coupons_coupleId_fkey" FOREIGN KEY ("coupleId") REFERENCES "internal_app"."couples"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internal_app"."couple_point_settings" ADD CONSTRAINT "couple_point_settings_coupleId_fkey" FOREIGN KEY ("coupleId") REFERENCES "internal_app"."couples"("id") ON DELETE CASCADE ON UPDATE CASCADE;
