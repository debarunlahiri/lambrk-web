import { absoluteMediaUrl } from "./node";
import type {
  NodeComment,
  NodeCommunity,
  NodeNotification,
  NodePost,
  NodeUser,
} from "./node-types";
import type { UserProfile } from "./types/user";
import type { Community } from "./types/community";
import type { FeedPost, PostMedia } from "./types/post";
import type { ApiComment } from "./types/comment";
import type { NotificationResponse } from "./types/notification";

export function mapNodeUser(user: NodeUser): UserProfile {
  return {
    id: user.id,
    username: user.username,
    displayName: user.displayName || user.username,
    avatarUrl: absoluteMediaUrl(user.avatarUrl),
    headerImageUrl: absoluteMediaUrl(user.coverUrl),
    bio: user.bio ?? null,
    location: user.location ?? null,
    website: user.website ?? null,
    karma: user.karma ?? 0,
    isActive: !user.isBanned,
    isVerified: false,
    createdAt: user.createdAt || "",
    updatedAt: user.updatedAt || user.createdAt || "",
    followerCount: user.followerCount,
    followingCount: user.followingCount,
    followedByCurrentUser: user.isFollowedByMe,
    canShowAddFriendButton: false,
    canShowFollowButton: true,
    canViewFollowerCount: true,
    canViewFollowingCount: true,
    canViewFollowerList: true,
    canViewFollowingList: true,
    messageButtonEnabled: true,
  };
}

export function mapNodeCommunity(community: NodeCommunity): Community {
  return {
    id: community.id,
    name: community.name,
    title: community.displayName || community.name,
    description: community.description || "",
    sidebarText: community.description || "",
    iconImageUrl: absoluteMediaUrl(community.iconUrl),
    headerImageUrl: null,
    isPublic: community.isPublic ?? true,
    isRestricted: false,
    isOver18: false,
    memberCount: community.memberCount ?? 0,
    subscriberCount: community.memberCount ?? 0,
    activeUserCount: 0,
    createdBy: {
      ...mapNodeUser(
        community.creator || { id: community.creatorId || "", username: "" },
      ),
      updatedAt: community.createdAt || "",
    },
    createdAt: community.createdAt || "",
    updatedAt: community.createdAt || "",
    isUserSubscribed: community.isUserSubscribed ?? false,
    isUserModerator: false,
    categories: [],
  };
}

export function mapNodeVote(vote: NodePost["userVote"]) {
  if (vote === 1 || vote === "upvote" || vote === "LIKE") return "LIKE";
  if (vote === -1 || vote === "downvote" || vote === "DISLIKE")
    return "DISLIKE";
  return null;
}

export function mapNodePost(post: NodePost): FeedPost {
  const media: PostMedia[] = [];
  const mainUrl = absoluteMediaUrl(post.videoUrl || post.imageUrl);
  if (mainUrl) {
    media.push({
      id: `${post.id}-0`,
      url: mainUrl,
      thumbnailUrl: absoluteMediaUrl(
        post.videoUrl ? post.imageUrl || post.thumbnailUrl : post.thumbnailUrl,
      ),
      type: post.videoUrl ? "VIDEO" : "IMAGE",
      mimeType: post.videoUrl
        ? "video/mp4"
        : post.isGif
          ? "image/gif"
          : "image/jpeg",
      altText: post.altText,
    });
  }
  for (const [index, extra] of (post.extraMedia || []).entries()) {
    const url = absoluteMediaUrl(extra.url);
    if (!url) continue;
    media.push({
      id: `${post.id}-${index + 1}`,
      url,
      thumbnailUrl: absoluteMediaUrl(extra.thumbnailUrl),
      type: extra.mediaType === "VIDEO" ? "VIDEO" : "IMAGE",
      mimeType:
        extra.mediaType === "VIDEO"
          ? "video/mp4"
          : extra.mediaType === "GIF"
            ? "image/gif"
            : "image/jpeg",
      altText: post.altText,
    });
  }
  return {
    id: post.id,
    title: null,
    content: post.caption || "",
    url: mainUrl,
    postType: post.videoUrl ? "VIDEO" : "IMAGE",
    thumbnailUrl: absoluteMediaUrl(post.thumbnailUrl),
    flairText: null,
    flairCssClass: null,
    isSpoiler: false,
    isStickied: false,
    isLocked: false,
    isArchived: false,
    isOver18: false,
    score: post.netScore ?? 0,
    likeCount: post.upvotes ?? 0,
    dislikeCount: post.downvotes ?? 0,
    commentCount: post.commentCount ?? 0,
    shortCode: post.shortCode ?? null,
    viewCount: 0,
    awardCount: 0,
    author: mapNodeUser(post.user),
    community: post.community ? mapNodeCommunity(post.community) : null,
    media,
    createdAt: post.createdAt,
    updatedAt: post.createdAt,
    archivedAt: null,
    userVote: mapNodeVote(post.userVote),
    userSaved: post.isSaved ?? !!post.savedAt,
    isLoopMix: post.isLoopMix ?? false,
    durationMs: post.durationMs ?? null,
  };
}

export function mapNodeComment(comment: NodeComment): ApiComment {
  return {
    id: comment.id,
    content: comment.content,
    flairText: null,
    isEdited: false,
    isDeleted: comment.isDeleted ?? false,
    isRemoved: false,
    isCollapsed: false,
    isStickied: false,
    score: comment.netScore ?? 0,
    likeCount: comment.upvotes ?? 0,
    dislikeCount: comment.downvotes ?? 0,
    replyCount: 0,
    awardCount: 0,
    depthLevel: comment.depth ?? 0,
    author: { ...mapNodeUser(comment.user), updatedAt: comment.createdAt },
    postId: comment.postId || "",
    parentId: comment.parentId ?? null,
    replies: [],
    createdAt: comment.createdAt,
    updatedAt: comment.createdAt,
    editedAt: null,
    userVote: mapNodeVote(comment.userVote),
    imageUrl: absoluteMediaUrl(comment.imageUrl),
  };
}

export function mapNodeNotification(
  row: NodeNotification,
): NotificationResponse {
  return {
    id: row.id,
    type: row.type.toUpperCase(),
    recipientId: "",
    title: row.actorUsername ? `@${row.actorUsername}` : "Lambrk",
    message: row.content,
    relatedPostId: row.postId ?? null,
    relatedPostTitle: null,
    relatedCommentId: row.commentId ?? null,
    relatedCommentPreview: null,
    relatedUserId: null,
    relatedUsername: row.actorUsername ?? null,
    actionUrl: row.conversationId
      ? `/messages?conversation=${encodeURIComponent(row.conversationId)}`
      : row.postId
        ? `/post/${row.postId}`
        : row.actorUsername
          ? `/user/${encodeURIComponent(row.actorUsername)}`
          : null,
    actionText: null,
    isRead: row.isRead,
    createdAt: row.createdAt,
    readAt: null,
  };
}
