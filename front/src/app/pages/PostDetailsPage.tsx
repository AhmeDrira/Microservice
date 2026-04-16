import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router';
import { ArrowLeft, ThumbsUp, ThumbsDown, MessageSquare, Eye, Share2, Edit2, Trash2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useKeycloak } from '@react-keycloak/web';
import { useAuth } from '../context/AuthContext';
import { forumService, ForumPost, PostStatus } from '../../services/forumService';

const statusColors: Record<string, string> = {
  PUBLISHED: 'bg-green-100 text-green-700',
  DRAFT: 'bg-yellow-100 text-yellow-700',
  CLOSED: 'bg-gray-100 text-gray-700',
};

const statusLabels: Record<string, string> = {
  PUBLISHED: 'Active',
  DRAFT: 'Draft',
  CLOSED: 'Closed',
};

const CATEGORIES = ['Web Development', 'Backend', 'Design', 'Programming', 'Mobile', 'DevOps', 'Other'];

function getAuthorName(post: ForumPost): string {
  const first = post.authorFirstName ?? '';
  const last = post.authorLastName ?? '';
  const full = `${first} ${last}`.trim();
  return full || post.authorEmail || 'Unknown';
}

export function PostDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { keycloak } = useKeycloak();
  const { user } = useAuth();

  const [post, setPost] = useState<ForumPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  const [showEditModal, setShowEditModal] = useState(false);
  const [formTitle, setFormTitle] = useState('');
  const [formContent, setFormContent] = useState('');
  const [formCategory, setFormCategory] = useState('');
  const [formTags, setFormTags] = useState('');
  const [formStatus, setFormStatus] = useState<PostStatus>('PUBLISHED');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchPost = async () => {
      if (!id) return;
      setLoading(true);
      try {
        const data = await forumService.getById(Number(id), keycloak.token);
        setPost(data);
      } catch (err) {
        console.error('Failed to load post', err);
      } finally {
        setLoading(false);
      }
    };
    fetchPost();
  }, [id]);

  const handleUpvote = async () => {
    if (!post) return;
    try {
      await forumService.upvote(post.id, keycloak.token);
      setPost((p) => (p ? { ...p, upvoteCount: p.upvoteCount + 1 } : p));
    } catch (err) {
      console.error('Failed to upvote', err);
    }
  };

  const handleDownvote = async () => {
    if (!post) return;
    try {
      await forumService.downvote(post.id, keycloak.token);
      setPost((p) => (p ? { ...p, downvoteCount: p.downvoteCount + 1 } : p));
    } catch (err) {
      console.error('Failed to downvote', err);
    }
  };

  const handleComment = async () => {
    if (!post || !newComment.trim()) return;
    setSubmittingComment(true);
    try {
      await forumService.comment(post.id, keycloak.token);
      setPost((p) => (p ? { ...p, commentCount: p.commentCount + 1 } : p));
      setNewComment('');
    } catch (err) {
      console.error('Failed to post comment', err);
    } finally {
      setSubmittingComment(false);
    }
  };

  const openEdit = () => {
    if (!post) return;
    setFormTitle(post.title);
    setFormContent(post.content);
    setFormCategory(post.category ?? CATEGORIES[0]);
    setFormTags(post.tags ?? '');
    setFormStatus(post.status);
    setShowEditModal(true);
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!post || !keycloak.token) return;
    setSubmitting(true);
    try {
      const updated = await forumService.update(
        post.id,
        {
          title: formTitle,
          content: formContent,
          category: formCategory,
          tags: formTags,
          status: formStatus,
        },
        keycloak.token,
      );
      if (updated) setPost(updated);
      setShowEditModal(false);
    } catch (err) {
      console.error('Failed to update post', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!post || !keycloak.token) return;
    if (!window.confirm(`Supprimer "${post.title}" ?`)) return;
    try {
      await forumService.delete(post.id, keycloak.token);
      navigate('/forum');
    } catch (err) {
      console.error('Failed to delete post', err);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto text-center py-12 text-gray-500">Loading post...</div>
    );
  }

  if (!post) {
    return (
      <div className="max-w-4xl mx-auto">
        <Link
          to="/forum"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Forum
        </Link>
        <div className="text-center py-12 text-gray-500 mt-6">Post not found.</div>
      </div>
    );
  }

  const isOwner = user?.id === post.keycloakId;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back Button + Owner Actions */}
      <div className="flex items-center justify-between">
        <Link
          to="/forum"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Forum
        </Link>
        {isOwner && (
          <div className="flex gap-2">
            <button
              onClick={openEdit}
              className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-colors font-medium"
            >
              <Edit2 className="w-4 h-4" /> Edit
            </button>
            <button
              onClick={handleDelete}
              className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-colors font-medium"
            >
              <Trash2 className="w-4 h-4" /> Delete
            </button>
          </div>
        )}
      </div>

      {/* Post Card */}
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-200">
        <div className="p-8">
          {/* Author Header */}
          <div className="flex items-start gap-4 mb-6">
            <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-xl flex-shrink-0">
              {getAuthorName(post).charAt(0).toUpperCase()}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-1">
                <h3 className="font-semibold text-gray-900">{getAuthorName(post)}</h3>
                {post.authorEmail && (
                  <span className="text-sm text-gray-500">{post.authorEmail}</span>
                )}
              </div>
              <p className="text-sm text-gray-600">
                Posted {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`px-3 py-1 rounded-full text-sm font-medium ${statusColors[post.status] ?? 'bg-gray-100 text-gray-700'}`}
              >
                {statusLabels[post.status] ?? post.status}
              </span>
              <button
                onClick={() => navigator.clipboard?.writeText(window.location.href)}
                className="p-2 hover:bg-gray-50 rounded-lg transition-colors"
                title="Copy link"
              >
                <Share2 className="w-5 h-5 text-gray-600" />
              </button>
            </div>
          </div>

          {/* Post Title & Content */}
          <h1 className="text-3xl font-bold text-gray-900 mb-4">{post.title}</h1>

          <div className="flex items-center gap-2 mb-3">
            <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-lg text-sm">
              {post.category}
            </span>
          </div>

          <div className="flex items-center gap-2 mb-6 flex-wrap">
            {(post.tags ?? '')
              .split(',')
              .filter(Boolean)
              .map((tag) => (
                <span
                  key={tag.trim()}
                  className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-lg text-sm font-medium"
                >
                  {tag.trim()}
                </span>
              ))}
          </div>

          <div className="text-gray-700 whitespace-pre-line mb-6 leading-relaxed">
            {post.content}
          </div>

          {/* Stats & Vote Actions */}
          <div className="flex items-center justify-between pt-6 border-t border-gray-200">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <button
                  onClick={handleUpvote}
                  className="p-2 hover:bg-indigo-50 rounded-lg transition-colors"
                  title="Upvote"
                >
                  <ThumbsUp className="w-5 h-5 text-gray-600" />
                </button>
                <span className="font-semibold text-gray-900">{post.upvoteCount}</span>
                <button
                  onClick={handleDownvote}
                  className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                  title="Downvote"
                >
                  <ThumbsDown className="w-5 h-5 text-gray-600" />
                </button>
                <span className="text-sm text-gray-500">({post.downvoteCount})</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <MessageSquare className="w-5 h-5" />
                <span>{post.commentCount} comments</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <Eye className="w-5 h-5" />
                <span>{post.viewCount} views</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Comments Section */}
      <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">{post.commentCount} Comments</h2>

        <div className="mb-6">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Share your thoughts..."
            rows={4}
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none mb-3"
          />
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-400">
              Posting a comment increments the comment counter.
            </p>
            <button
              onClick={handleComment}
              disabled={submittingComment || !newComment.trim()}
              className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-medium disabled:opacity-60"
            >
              {submittingComment ? 'Posting...' : 'Post Comment'}
            </button>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-8 max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Edit Post</h2>
            <form onSubmit={handleEdit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Title *</label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Content *</label>
                <textarea
                  required
                  rows={6}
                  value={formContent}
                  onChange={(e) => setFormContent(e.target.value)}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Tags</label>
                  <input
                    type="text"
                    value={formTags}
                    onChange={(e) => setFormTags(e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                <select
                  value={formStatus}
                  onChange={(e) => setFormStatus(e.target.value as PostStatus)}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                  <option value="PUBLISHED">Active (Published)</option>
                  <option value="DRAFT">Draft</option>
                  <option value="CLOSED">Closed</option>
                </select>
              </div>
              <div className="flex items-center justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-6 py-2.5 border-2 border-gray-200 rounded-xl hover:bg-gray-50 transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-medium disabled:opacity-60"
                >
                  {submitting ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
