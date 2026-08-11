import { AppError } from "@/lib/errors";

const folders = {
  profileImage: "momentum/profile-images",
  coverImage: "momentum/cover-images",
  taskAttachment: "momentum/task-attachments",
  document: "momentum/documents",
  voiceNote: "momentum/voice-notes"
};

export function cloudinaryReady() {
  return Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);
}

export function getUploadPreset(type = "document") {
  if (!folders[type]) throw new AppError("Unsupported upload type.", 422);
  return {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || "",
    folder: folders[type],
    resourceType: type === "voiceNote" ? "video" : "auto",
    maxBytes: type === "profileImage" ? 2_000_000 : 25_000_000
  };
}

export async function createUploadIntent({ type = "document", user, filename, contentType }) {
  const preset = getUploadPreset(type);
  return {
    provider: "cloudinary",
    configured: cloudinaryReady(),
    user,
    filename,
    contentType,
    ...preset
  };
}

export async function uploadMediaToCloudinary({ file, type = "profileImage", userId }) {
  if (!cloudinaryReady()) {
    throw new AppError("Cloudinary is not configured.", 503);
  }

  if (!file) {
    throw new AppError("A file is required for upload.", 400);
  }

  const folder = folders[type] || folders.profileImage;
  const publicId = `${userId || "user"}-${Date.now()}`;
  const resourceType = type === "voiceNote" ? "video" : "image";

  const formData = new FormData();
  formData.append("file", file);
  formData.append("folder", folder);
  formData.append("public_id", publicId);
  formData.append("resource_type", resourceType);

  const response = await fetch(`/api/profile/upload?type=${encodeURIComponent(type)}&userId=${encodeURIComponent(userId || "user")}`, {
    method: "POST",
    body: formData
  });

  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.secure_url) {
    throw new AppError(result.message || result.error?.message || "Image upload failed.", 500);
  }

  return {
    url: result.secure_url,
    publicId: result.public_id,
    resourceType: result.resource_type
  };
}
