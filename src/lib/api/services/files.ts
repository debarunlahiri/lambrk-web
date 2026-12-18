import { nodeUpload, absoluteMediaUrl } from "../node";

/** Image attachments for comments; posts and profile images use their own multipart endpoints. */
export async function uploadCommentImage(file: File) {
  if (!file.type.startsWith("image/")) throw new Error("Choose an image.");
  if (file.size > 15 * 1024 * 1024)
    throw new Error("Choose an image under 15 MB.");
  const body = new FormData();
  body.append("image", file);
  const result = await nodeUpload<{ url: string }>("/api/media/upload", body);
  const url = absoluteMediaUrl(result.url);
  if (!url) throw new Error("The server did not return the uploaded image.");
  return url;
}
