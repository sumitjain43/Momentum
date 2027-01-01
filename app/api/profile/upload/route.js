import crypto from "crypto";
import { auth } from "@/auth";
import { apiError, AppError } from "@/lib/errors";
import { isAllowedUpload, MAX_ATTACHMENT_BYTES } from "@/lib/attachment-policy.mjs";

export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) throw new AppError("Unauthorized", 401);

    const formData = await request.formData();
    const file = formData.get("file");
    const type = String(formData.get("type") || "profileImage");
    const userId = session.user.id;

    if (!file || typeof file.arrayBuffer !== "function") {
      throw new AppError("A valid file is required.", 400);
    }
    if (!["profileImage", "coverImage"].includes(type)) throw new AppError("Unsupported image upload type.", 422);
    if (Number(file.size) > MAX_ATTACHMENT_BYTES || !isAllowedUpload({ type, contentType: file.type, size: file.size })) {
      throw new AppError("Only JPEG, PNG or WebP images up to 25 MB are allowed.", 422);
    }

    const folder = type === "coverImage" ? "momentum/cover-images" : "momentum/profile-images";
    const publicId = `${userId}-${Date.now()}`;
    const timestamp = Math.floor(Date.now() / 1000);
    const paramsToSign = `folder=${encodeURIComponent(folder)}&public_id=${encodeURIComponent(publicId)}&resource_type=image&timestamp=${timestamp}`;
    const signature = crypto.createHash("sha1").update(`${paramsToSign}${process.env.CLOUDINARY_API_SECRET}`).digest("hex");

    const uploadFormData = new FormData();
    uploadFormData.append("file", file);
    uploadFormData.append("api_key", process.env.CLOUDINARY_API_KEY);
    uploadFormData.append("signature", signature);
    uploadFormData.append("timestamp", String(timestamp));
    uploadFormData.append("folder", folder);
    uploadFormData.append("public_id", publicId);
    uploadFormData.append("resource_type", "image");

    const response = await fetch(`https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload`, {
      method: "POST",
      body: uploadFormData
    });

    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.secure_url) {
      throw new AppError(result.error?.message || "Image upload failed.", 500);
    }

    return Response.json({ success: true, url: result.secure_url, publicId: result.public_id, resourceType: result.resource_type }, { status: 200 });
  } catch (error) {
    return apiError(error);
  }
}
