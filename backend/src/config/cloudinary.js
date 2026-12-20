import { v2 as cloudinary } from "cloudinary";
import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

const PLACEHOLDER_PREFIXES = ["your_", "<", "placeholder", "changeme"];
export const UPLOADS_ROOT = path.resolve(process.cwd(), "uploads");

function isConfiguredValue(val) {
  if (!val || typeof val !== "string") return false;
  const trimmed = val.trim();
  if (!trimmed) return false;
  const lower = trimmed.toLowerCase();
  return !PLACEHOLDER_PREFIXES.some((prefix) => lower.startsWith(prefix));
}

export function isCloudinaryConfigured() {
  return (
    isConfiguredValue(process.env.CLOUDINARY_CLOUD_NAME) &&
    isConfiguredValue(process.env.CLOUDINARY_API_KEY) &&
    isConfiguredValue(process.env.CLOUDINARY_API_SECRET)
  );
}

export function configureCloudinary() {
  if (!isCloudinaryConfigured()) return false;
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME.trim(),
    api_key: process.env.CLOUDINARY_API_KEY.trim(),
    api_secret: process.env.CLOUDINARY_API_SECRET.trim(),
    secure: true,
  });
  return true;
}

function sanitizeFolder(folder = "general") {
  return String(folder || "general").replace(/[^a-zA-Z0-9_-]/g, "") || "general";
}

function extFromMime(mimeType, originalName) {
  const lower = String(mimeType || "").toLowerCase();
  if (lower.includes("png")) return "png";
  if (lower.includes("webp")) return "webp";
  if (lower.includes("jpeg") || lower.includes("jpg")) return "jpg";
  const ext = path.extname(originalName || "").replace(".", "").toLowerCase();
  return ["jpg", "jpeg", "png", "webp"].includes(ext) ? ext : "jpg";
}

export async function uploadImageAsset(buffer, { folder = "general", mimeType = "", originalName = "", baseUrl = "" } = {}) {
  const safeFolder = sanitizeFolder(folder);

  if (configureCloudinary()) {
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: `campusconnect/${safeFolder}`,
          resource_type: "image",
          transformation: [{ quality: "auto", fetch_format: "auto" }],
        },
        (error, res) => {
          if (error) return reject(error);
          return resolve(res);
        }
      );
      stream.end(buffer);
    });

    return {
      provider: "cloudinary",
      url: result.secure_url,
      publicId: result.public_id,
      format: result.format || "",
      bytes: result.bytes || buffer.length,
      width: result.width || 0,
      height: result.height || 0,
    };
  }

  if (process.env.VERCEL) {
    const err = new Error(
      "Cloudinary credentials (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET) must be configured in Vercel Environment Variables for cloud image uploads."
    );
    err.statusCode = 503;
    err.code = "CLOUDINARY_NOT_CONFIGURED";
    throw err;
  }

  // Persistent local disk storage fallback when Cloudinary credentials are not configured locally
  const ext = extFromMime(mimeType, originalName);
  const fileName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}.${ext}`;
  const targetDir = path.join(UPLOADS_ROOT, safeFolder);
  await fs.mkdir(targetDir, { recursive: true });
  const targetPath = path.join(targetDir, fileName);
  await fs.writeFile(targetPath, buffer);

  const relativePath = `/uploads/${safeFolder}/${fileName}`;
  const url = baseUrl ? `${baseUrl}${relativePath}` : relativePath;

  return {
    provider: "local",
    url,
    publicId: `local:${safeFolder}/${fileName}`,
    format: ext,
    bytes: buffer.length,
    width: 0,
    height: 0,
  };
}

export async function deleteImageAsset(publicId) {
  if (!publicId || String(publicId).startsWith("preset:")) return { result: "skipped" };

  if (String(publicId).startsWith("local:")) {
    const rel = String(publicId).slice("local:".length);
    const resolved = path.resolve(UPLOADS_ROOT, rel);
    if (!resolved.startsWith(UPLOADS_ROOT + path.sep)) {
      return { result: "invalid_path" };
    }
    try {
      await fs.unlink(resolved);
      return { result: "ok" };
    } catch (err) {
      if (err.code === "ENOENT") return { result: "not_found" };
      throw err;
    }
  }

  if (!configureCloudinary()) return { result: "skipped" };
  return cloudinary.uploader.destroy(publicId, { resource_type: "image" });
}

export default cloudinary;
