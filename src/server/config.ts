import "dotenv/config";
import path from "path";

type StorageDriver = "local" | "s3" | "supabase";
type AiProvider = "openai-compatible" | "gemini" | "claude";

// Kiểm tra các biến môi trường bắt buộc ngay khi khởi động.
function required(name: string) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

// Giá trị trống trong biến tùy chọn được coi là chưa cấu hình, giúp .env.example giữ được các mục mẫu.
function optional(name: string) {
  const value = process.env[name]?.trim();
  return value || undefined;
}

function readPositiveNumber(name: string) {
  const value = Number(required(name));
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`${name} must be a positive number`);
  }
  return value;
}

function readStorageDriver(): StorageDriver {
  const value = (process.env.STORAGE_DRIVER || "local").trim().toLowerCase();
  if (value !== "local" && value !== "s3" && value !== "supabase") {
    throw new Error('STORAGE_DRIVER must be "local", "s3", or "supabase"');
  }
  return value;
}

// AI_PROVIDER chọn một nhà cung cấp cố định, không tự chuyển hay luân phiên khi có lỗi.
function readAiProvider(): AiProvider {
  const value = (process.env.AI_PROVIDER || "openai-compatible").trim().toLowerCase();
  if (value !== "openai-compatible" && value !== "gemini" && value !== "claude") {
    throw new Error('AI_PROVIDER must be "openai-compatible", "gemini", or "claude"');
  }
  return value;
}

function readBoolean(name: string) {
  const value = optional(name);
  if (!value) return false;
  return ["1", "true", "yes", "on"].includes(value.toLowerCase());
}

function readOptionalPositiveInteger(name: string, fallback: number) {
  const value = optional(name);
  if (!value) return fallback;
  const number = Number(value);
  if (!Number.isInteger(number) || number <= 0) {
    throw new Error(`${name} must be a positive integer`);
  }
  return number;
}

function readOptionalNumber(name: string, fallback: number) {
  const value = optional(name);
  if (!value) return fallback;
  const number = Number(value);
  if (!Number.isFinite(number)) {
    throw new Error(`${name} must be a number`);
  }
  return number;
}

const maxUploadMb = readPositiveNumber("MAX_UPLOAD_MB");
const storageDriver = readStorageDriver();
const aiProvider = readAiProvider();
const privateMedia = process.env.VERCEL === "1" || storageDriver === "supabase";

if (privateMedia && storageDriver === "local") {
  throw new Error('Vercel requires STORAGE_DRIVER="supabase" or "s3"');
}

const supabase = storageDriver === "supabase" ? {
  url: required("SUPABASE_URL"),
  secretKey: required("SUPABASE_SECRET_KEY"),
  bucket: required("SUPABASE_STORAGE_BUCKET"),
} : undefined;

// Chỉ đọc các biến môi trường bắt buộc của S3 khi chọn lưu trữ S3.
const s3 =
  storageDriver === "s3"
    ? {
        region: required("S3_REGION"),
        bucket: required("S3_BUCKET"),
        accessKeyId: required("S3_ACCESS_KEY_ID"),
        secretAccessKey: required("S3_SECRET_ACCESS_KEY"),
        endpoint: optional("S3_ENDPOINT"),
        publicUrl: privateMedia ? undefined : required("S3_PUBLIC_URL").replace(/\/+$/, ""),
        forcePathStyle: readBoolean("S3_FORCE_PATH_STYLE"),
      }
    : undefined;

export const env = {
  appUrl: process.env.APP_URL || "",
  ai: {
    provider: aiProvider,
    // API tương thích OpenAI dùng /chat/completions. baseUrl cần chứa đường dẫn phiên bản, ví dụ https://api.openai.com/v1.
    openaiCompatible: {
      apiKey: optional("OPENAI_COMPATIBLE_API_KEY"),
      baseUrl: optional("OPENAI_COMPATIBLE_BASE_URL")?.replace(/\/+$/, ""),
      maxTokens: readOptionalPositiveInteger("OPENAI_COMPATIBLE_MAX_TOKENS", 2048),
      model: optional("OPENAI_COMPATIBLE_MODEL"),
      temperature: readOptionalNumber("OPENAI_COMPATIBLE_TEMPERATURE", 0.7),
      timeoutMs: readOptionalPositiveInteger("OPENAI_COMPATIBLE_TIMEOUT_MS", 60000),
    },
    // Gemini dùng Google GenAI SDK và chọn mô hình mặc định khi chưa cấu hình tên mô hình.
    gemini: {
      apiKey: optional("GEMINI_API_KEY"),
      maxTokens: readOptionalPositiveInteger("GEMINI_MAX_TOKENS", 2048),
      model: optional("GEMINI_MODEL") || "gemini-3.5-flash",
      temperature: readOptionalNumber("GEMINI_TEMPERATURE", 0.7),
      timeoutMs: readOptionalPositiveInteger("GEMINI_TIMEOUT_MS", 60000),
    },
    // Claude dùng Anthropic SDK và để mặc định temperature để tương thích với các mô hình mới.
    claude: {
      apiKey: optional("CLAUDE_API_KEY"),
      maxTokens: readOptionalPositiveInteger("CLAUDE_MAX_TOKENS", 2048),
      model: optional("CLAUDE_MODEL") || "claude-opus-4-8",
      timeoutMs: readOptionalPositiveInteger("CLAUDE_TIMEOUT_MS", 60000),
    },
  },
  stockImages: {
    pexelsApiKey: optional("PEXELS_API_KEY"),
    pixabayApiKey: optional("PIXABAY_API_KEY"),
  },
  databaseUrl: required("DATABASE_URL"),
  jwtSecret: required("JWT_SECRET"),
  maxUploadBytes: maxUploadMb * 1024 * 1024,
  maxUploadMb,
  host: optional("HOST") || "0.0.0.0",
  port: Number(process.env.PORT || "3000"),
  privateMedia,
  s3,
  storageDriver,
  supabase,
  uploadDir: path.resolve(process.cwd(), process.env.UPLOAD_DIR || "uploads"),
};
