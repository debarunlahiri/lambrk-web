import {
  nodeMutation,
  nodeRequest,
  nodeUpload,
  absoluteMediaUrl,
} from "../node";
import type { NodeUser } from "../node-types";
import { prepareVideo } from "@/lib/media";

export interface StoryTrayItem {
  user: NodeUser;
  storyCount: number;
  hasUnseen: boolean;
  latestAt: string;
}
export interface Story {
  id: string;
  mediaUrl: string;
  mediaType: string;
  caption: string | null;
  durationMs: number | null;
  createdAt: string;
  expiresAt: string;
  seen: boolean;
  viewCount?: number;
  user?: NodeUser;
}
export interface StoryViewer extends NodeUser {
  viewedAt: string;
}
const mapStory = (story: Story) => ({
  ...story,
  mediaUrl: absoluteMediaUrl(story.mediaUrl) || "",
});
export async function getStoryTray() {
  return (await nodeRequest<{ items: StoryTrayItem[] }>("/api/stories")).items;
}
export async function getUserStories(userId: string) {
  const data = await nodeRequest<{ stories: Story[] }>(
    `/api/stories/user/${encodeURIComponent(userId)}`,
  );
  return data.stories.map(mapStory);
}
export async function createStory(
  file: File,
  caption: string,
  signal?: AbortSignal,
  onProgress?: (fraction: number) => void,
) {
  if (file.size > 60 * 1024 * 1024)
    throw new Error("Stories must be under 60 MB.");
  const body = new FormData();
  const video = file.type.startsWith("video/");
  if (video) {
    const info = await prepareVideo(file, signal);
    if (info.durationMs > 30500)
      throw new Error("Choose a video up to 30 seconds long.");
    body.append("durationMs", String(info.durationMs));
  }
  body.append(video ? "video" : "image", file);
  body.append("caption", caption.slice(0, 200));
  const data = await nodeUpload<{ story: Story }>(
    "/api/stories",
    body,
    signal,
    onProgress,
  );
  return mapStory(data.story);
}
export async function viewStory(id: string) {
  await nodeMutation(`/api/stories/${encodeURIComponent(id)}/view`);
}
export async function deleteStory(id: string) {
  await nodeMutation(
    `/api/stories/${encodeURIComponent(id)}`,
    undefined,
    "DELETE",
  );
}
export async function getStoryViewers(id: string) {
  return (
    await nodeRequest<{ viewers: StoryViewer[] }>(
      `/api/stories/${encodeURIComponent(id)}/viewers`,
    )
  ).viewers;
}
