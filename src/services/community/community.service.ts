import { apiFetch } from "@/services/http";

export type JoinPolicy = "open" | "approval" | "invite";
export type AccessPolicy = "admins" | "moderators" | "members";
export type MemberRole = "admin" | "moderator" | "member";
export type MemberStatus = "pending" | "active" | "left" | "banned";
export type MemberAction = "approve" | "reject" | "remove" | "ban" | "unban";

export interface CommunityGroup {
  uid: string;
  name: string;
  description: string | null;
  cover_url: string | null;
  join_policy: JoinPolicy;
  post_policy: AccessPolicy;
  comment_policy: AccessPolicy;
  is_active: boolean;
  sort_order: number;
  members_count: number;
  posts_count: number;
  pending_count: number;
  last_post_at: string | null;
}

export type CommunityGroupInput = Pick<
  CommunityGroup,
  | "name"
  | "description"
  | "join_policy"
  | "post_policy"
  | "comment_policy"
  | "is_active"
>;

export interface CommunityAuthor {
  name: string;
  avatar_url: string | null;
  role: MemberRole;
}

export interface CommunityMedia {
  uid: string;
  kind: "image" | "audio" | "video" | "file";
  url: string;
  mime_type: string | null;
  /** Solo audio */
  duration_seconds: number | null;
}

export interface CommunityPost {
  uid: string;
  type: string;
  status: "draft" | "published" | "hidden";
  body: string | null;
  is_pinned: boolean;
  published_at: string | null;
  edited_at: string | null;
  author: CommunityAuthor;
  media: CommunityMedia[];
  comments_count: number;
  likes_count: number;
}

export interface CommunityComment {
  uid: string;
  body: string | null;
  is_hidden: boolean;
  created_at: string;
  author: CommunityAuthor;
  replies_count: number;
  likes_count: number;
}

export interface CommunityMember {
  id: number;
  name: string;
  email: string;
  avatar_url: string | null;
  role: MemberRole;
  status: MemberStatus;
  /** null = aplica la regla del grupo */
  can_post: boolean | null;
  can_comment: boolean | null;
  muted_until: string | null;
  joined_at: string | null;
  requested_at: string | null;
}

export type CommunityMemberInput = Partial<
  Pick<CommunityMember, "role" | "can_post" | "can_comment" | "muted_until">
>;

export interface Paginated<T> {
  data: T[];
  meta: { current_page: number; last_page: number; total: number };
}

/** Deben coincidir con CommunityMediaService en el backend. */
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const MAX_POST_IMAGES = 10;
export const MAX_AUDIO_BYTES = 25 * 1024 * 1024;
export const MAX_AUDIO_SECONDS = 600;

const base = (workspaceUid: string) =>
  `/org-companies/${workspaceUid}/community`;

const send = (method: "POST" | "PUT" | "DELETE", body?: unknown) => ({
  method,
  ...(body !== undefined && { body: JSON.stringify(body) }),
});

const unwrap = async <T>(request: Promise<{ data: T }>) => (await request).data;

export const CommunityService = {
  // Grupos
  listGroups: (workspaceUid: string): Promise<CommunityGroup[]> =>
    unwrap(apiFetch(`${base(workspaceUid)}/groups`)),

  getGroup: (workspaceUid: string, groupUid: string): Promise<CommunityGroup> =>
    unwrap(apiFetch(`${base(workspaceUid)}/groups/${groupUid}`)),

  createGroup: (
    workspaceUid: string,
    input: CommunityGroupInput,
  ): Promise<CommunityGroup> =>
    unwrap(apiFetch(`${base(workspaceUid)}/groups`, send("POST", input))),

  updateGroup: (
    workspaceUid: string,
    groupUid: string,
    input: Partial<CommunityGroupInput>,
  ): Promise<CommunityGroup> =>
    unwrap(
      apiFetch(`${base(workspaceUid)}/groups/${groupUid}`, send("PUT", input)),
    ),

  deleteGroup: (workspaceUid: string, groupUid: string) =>
    apiFetch(`${base(workspaceUid)}/groups/${groupUid}`, send("DELETE")),

  /** Sube una foto o un audio directo al bucket privado y devuelve el uid para adjuntarlo. */
  uploadFile: async (
    workspaceUid: string,
    groupUid: string,
    file: File,
    durationSeconds?: number,
  ): Promise<string> => {
    const { uid, upload_url } = await unwrap<{
      uid: string;
      upload_url: string;
    }>(
      apiFetch(
        `${base(workspaceUid)}/groups/${groupUid}/media`,
        send("POST", {
          file_name: file.name,
          mime_type: file.type,
          duration_seconds: durationSeconds,
        }),
      ),
    );

    const response = await fetch(upload_url, {
      method: "PUT",
      headers: { "Content-Type": file.type },
      body: file,
    });
    if (!response.ok) throw new Error("upload_failed");

    return uid;
  },

  setCover: (
    workspaceUid: string,
    groupUid: string,
    mediaUid: string | null,
  ): Promise<CommunityGroup> =>
    unwrap(
      apiFetch(
        `${base(workspaceUid)}/groups/${groupUid}/cover`,
        send("PUT", { media: mediaUid }),
      ),
    ),

  // Publicaciones
  listPosts: (
    workspaceUid: string,
    groupUid: string,
    page: number,
  ): Promise<Paginated<CommunityPost>> =>
    apiFetch(`${base(workspaceUid)}/groups/${groupUid}/posts?page=${page}`),

  createPost: (
    workspaceUid: string,
    groupUid: string,
    input: { body: string | null; media: string[] },
  ): Promise<CommunityPost> =>
    unwrap(
      apiFetch(
        `${base(workspaceUid)}/groups/${groupUid}/posts`,
        send("POST", input),
      ),
    ),

  updatePost: (
    workspaceUid: string,
    postUid: string,
    input: Partial<Pick<CommunityPost, "body" | "is_pinned" | "status">>,
  ): Promise<CommunityPost> =>
    unwrap(
      apiFetch(`${base(workspaceUid)}/posts/${postUid}`, send("PUT", input)),
    ),

  deletePost: (workspaceUid: string, postUid: string) =>
    apiFetch(`${base(workspaceUid)}/posts/${postUid}`, send("DELETE")),

  // Comentarios (con parentUid, las respuestas de ese comentario)
  listComments: (
    workspaceUid: string,
    postUid: string,
    page: number,
    parentUid?: string,
  ): Promise<Paginated<CommunityComment>> => {
    const query = new URLSearchParams({ page: String(page) });
    if (parentUid) query.set("parent", parentUid);

    return apiFetch(
      `${base(workspaceUid)}/posts/${postUid}/comments?${query}`,
    );
  },

  createComment: (
    workspaceUid: string,
    postUid: string,
    body: string,
    parentUid?: string,
  ): Promise<CommunityComment> =>
    unwrap(
      apiFetch(
        `${base(workspaceUid)}/posts/${postUid}/comments`,
        send("POST", { body, parent: parentUid }),
      ),
    ),

  setCommentHidden: (
    workspaceUid: string,
    commentUid: string,
    isHidden: boolean,
  ): Promise<CommunityComment> =>
    unwrap(
      apiFetch(
        `${base(workspaceUid)}/comments/${commentUid}`,
        send("PUT", { is_hidden: isHidden }),
      ),
    ),

  deleteComment: (workspaceUid: string, commentUid: string) =>
    apiFetch(`${base(workspaceUid)}/comments/${commentUid}`, send("DELETE")),

  // Miembros
  listMembers: (
    workspaceUid: string,
    groupUid: string,
    params: { status: MemberStatus; search: string; page: number },
  ): Promise<Paginated<CommunityMember>> => {
    const query = new URLSearchParams({
      status: params.status,
      page: String(params.page),
    });
    if (params.search) query.set("search", params.search);

    return apiFetch(
      `${base(workspaceUid)}/groups/${groupUid}/members?${query}`,
    );
  },

  addMember: (
    workspaceUid: string,
    groupUid: string,
    userId: number,
    role: MemberRole,
  ): Promise<CommunityMember> =>
    unwrap(
      apiFetch(
        `${base(workspaceUid)}/groups/${groupUid}/members`,
        send("POST", { user_id: userId, role }),
      ),
    ),

  updateMember: (
    workspaceUid: string,
    groupUid: string,
    memberId: number,
    input: CommunityMemberInput,
  ): Promise<CommunityMember> =>
    unwrap(
      apiFetch(
        `${base(workspaceUid)}/groups/${groupUid}/members/${memberId}`,
        send("PUT", input),
      ),
    ),

  memberAction: (
    workspaceUid: string,
    groupUid: string,
    memberId: number,
    action: MemberAction,
  ): Promise<CommunityMember> =>
    unwrap(
      apiFetch(
        `${base(workspaceUid)}/groups/${groupUid}/members/${memberId}/${action}`,
        send("POST"),
      ),
    ),
};
