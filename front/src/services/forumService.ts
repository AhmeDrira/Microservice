import { requestJson } from './api';

export type PostStatus = 'PUBLISHED' | 'DRAFT' | 'CLOSED';

export interface ForumPost {
  id: number;
  title: string;
  content: string;
  keycloakId: string;
  status: PostStatus;
  category: string;
  tags: string;
  viewCount: number;
  commentCount: number;
  upvoteCount: number;
  downvoteCount: number;
  createdAt: string;
  updatedAt: string;
  authorFirstName: string | null;
  authorLastName: string | null;
  authorEmail: string | null;
}

export interface CreatePostData {
  title: string;
  content: string;
  category: string;
  tags: string;
  keycloakId: string;
  status?: PostStatus;
}

export interface UpdatePostData {
  title: string;
  content: string;
  category: string;
  tags: string;
  status: PostStatus;
}

export const forumService = {
  getAll(token?: string): Promise<ForumPost[]> {
    return requestJson<ForumPost[]>('/posts', {}, token).then((r) => r ?? []);
  },

  getById(id: number, token?: string): Promise<ForumPost | null> {
    return requestJson<ForumPost>(`/posts/${id}`, {}, token);
  },

  create(data: CreatePostData, token: string): Promise<ForumPost | null> {
    return requestJson<ForumPost>('/posts', { method: 'POST', body: JSON.stringify(data) }, token);
  },

  update(id: number, data: UpdatePostData, token: string): Promise<ForumPost | null> {
    return requestJson<ForumPost>(`/posts/${id}`, { method: 'PUT', body: JSON.stringify(data) }, token);
  },

  delete(id: number, token: string): Promise<unknown> {
    return requestJson<unknown>(`/posts/${id}`, { method: 'DELETE' }, token);
  },

  upvote(id: number, token?: string): Promise<unknown> {
    return requestJson<unknown>(`/posts/${id}/upvote`, { method: 'POST' }, token);
  },

  downvote(id: number, token?: string): Promise<unknown> {
    return requestJson<unknown>(`/posts/${id}/downvote`, { method: 'POST' }, token);
  },

  comment(id: number, token?: string): Promise<unknown> {
    return requestJson<unknown>(`/posts/${id}/comment`, { method: 'POST' }, token);
  },
};
