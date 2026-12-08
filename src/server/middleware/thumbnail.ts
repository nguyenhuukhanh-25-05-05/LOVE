import type { NextFunction, Request, Response } from "express";
import fs from "fs";
import path from "path";
import { env } from "../config.js";

// Tải sharp khi cần để ứng dụng vẫn chạy nếu thư viện không tải được trên nền tảng hiện tại.
let sharpInstance: any = null;
let sharpLoadTried = false;

async function getSharp() {
  if (sharpLoadTried) return sharpInstance;
  sharpLoadTried = true;
  try {
    const mod = await import("sharp");
    sharpInstance = mod.default || mod;
  } catch (err) {
    console.error("Failed to load sharp module:", err);
  }
  return sharpInstance;
}

const ALLOWED_WIDTHS = [120, 240, 360, 480, 720, 1080];
const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".tiff", ".gif"];

export async function thumbnailMiddleware(req: Request, res: Response, next: NextFunction) {
  if (req.method !== "GET") {
    return next();
  }

  const w = req.query.w || req.query.width;
  if (!w) {
    return next();
  }

  const width = parseInt(w as string, 10);
  if (isNaN(width) || width <= 0) {
    return next();
  }

  // Chặn truy cập tệp ngoài thư mục tải lên.
  const cleanPath = path.normalize(req.path).replace(/^(\.\.(\/|\\|$))+/, "");
  const originalPath = path.join(env.uploadDir, cleanPath);

  // Xác nhận tệp nằm trong thư mục uploads.
  if (!originalPath.startsWith(env.uploadDir)) {
    return res.status(403).json({ message: 'Quyền truy cập bị từ chối' });
  }

  const ext = path.extname(originalPath).toLowerCase();
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return next();
  }

  try {
    if (!fs.existsSync(originalPath)) {
      return next();
    }

    const sharp = await getSharp();
    if (!sharp) {
      console.warn("Sharp module is not available. Serving original file.");
      return next();
    }

    // Chọn chiều rộng gần nhất trong các mức cho phép để giới hạn số biến thể được lưu.
    const targetWidth = ALLOWED_WIDTHS.reduce((prev, curr) =>
      Math.abs(curr - width) < Math.abs(prev - width) ? curr : prev
    );

    // Đường dẫn bộ nhớ đệm, ví dụ uploads/.cache/w_720/users/...
    const cachePath = path.join(env.uploadDir, ".cache", `w_${targetWidth}`, cleanPath);
    const originalStat = await fs.promises.stat(originalPath);

    // Tự tạo thư mục con cho bộ nhớ đệm.
    const cacheDir = path.dirname(cachePath);
    if (!fs.existsSync(cacheDir)) {
      await fs.promises.mkdir(cacheDir, { recursive: true });
    }

    // Dùng tệp đã lưu nếu tệp đó mới hơn ảnh gốc.
    if (fs.existsSync(cachePath)) {
      const cacheStat = await fs.promises.stat(cachePath);
      if (cacheStat.mtimeMs >= originalStat.mtimeMs) {
        return res.sendFile(cachePath);
      }
    }

    // Dùng sharp để đổi kích thước và lưu ảnh vào bộ nhớ đệm.
    await sharp(originalPath)
      .resize({ width: targetWidth, withoutEnlargement: true })
      .toFile(cachePath);

    return res.sendFile(cachePath);
  } catch (error) {
    console.error("Failed to generate thumbnail for", originalPath, ":", error);
    return next(); // Dùng ảnh gốc khi không tạo được ảnh thu nhỏ.
  }
}
