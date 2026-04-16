import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { Plus, MessageSquare, ThumbsUp, Eye, Search, Filter, Edit2, Trash2 } from 'lucide-react';
import { motion } from 'motion/react';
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

export function ForumPage() {
  const { keycloak } = useKeycloak();
  const { user } = useAuth();

  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingPost, setEditingPost] = useState<ForumPost | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [formTitle, setFormTitle] = useState('');
  const [formContent, setFormContent] = useState('');
  const [formCategory, setFormCategory] = useState(CATEGORIES[0]);
  const [formTags, setFormTags] = useState('');
  const [formStatus, setFormStatus] = useState<PostStatus>('PUBLISHED');

  const loadPosts = async () => {
    setLoading(true);
    try {
      const data = await forumService.getAll(keycloak.token);
      setPosts(data);
    } catch (err) {
      console.error('Failed to load posts', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const filteredPosts = posts.filter((post) => {
    const matchesSearch =
      !searchQuery ||
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategory === 'All Categories' || post.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const resetForm = () => {
    setFormTitle('');
    setFormContent('');
    setFormCategory(CATEGORIES[0]);
    setFormTags('');
    setFormStatus('PUBLISHED');
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !keycloak.token) return;
    setSubmitting(true);
    try {
      const created = await forumService.create(
        {
          title: formTitle,
          content: formContent,
          category: formCategory,
          tags: formTags,
          keycloakId: user.id,
          status: formStatus,
        },
        keycloak.token,
      );
      if (created) {
        setPosts((prev) => [created, ...prev]);
      }
      setShowCreateModal(false);
      resetForm();
    } catch (err) {
      console.error('Failed to create post', err);
    } finally {
      setSubmitting(false);
    }
  };

  const openEditModal = (post: ForumPost, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setEditingPost(post);
    setFormTitle(post.title);
    setFormContent(post.content);
    setFormCategory(post.category ?? CATEGORIES[0]);
    setFormTags(post.tags ?? '');
    setFormStatus(post.status);
    setShowEditModal(true);
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPost || !keycloak.token) return;
    setSubmitting(true);
    try {
      const updated = await forumService.update(
        editingPost.id,
        {
          title: formTitle,
          content: formContent,
          category: formCategory,
          tags: formTags,
          status: formStatus,
        },
        keycloak.token,
      );
      if (updated) {
        setPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      }
      setShowEditModal(false);
      setEditingPost(null);
      resetForm();
    } catch (err) {
      console.error('Failed to update post', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (post: ForumPost, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!keycloak.token) return;
    if (!window.confirm(`Supprimer "${post.title}" ?`)) return;
    try {
      await forumService.delete(post.id, keycloak.token);
      setPosts((prev) => prev.filter((p) => p.id !== post.id));
    } catch (err) {
      console.error('Failed to delete post', err);
    }
  };

  const handleUpvote = async (post: ForumPost, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await forumService.upvote(post.id, keycloak.token);
      setPosts((prev) =>
        prev.map((p) => (p.id === post.id ? { ...p, upvoteCount: p.upvoteCount + 1 } : p)),
      );
    } catch (err) {
      console.error('Failed to upvote', err);
    }
  };

  const PostFormFields = () => (
    <>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Title *</label>
        <input
          type="text"
          required
          value={formTitle}
          onChange={(e) => setFormTitle(e.target.value)}
          placeholder="What's your question or discussion topic?"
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
          placeholder="Provide details about your question or topic..."
          className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
        />
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Category *</label>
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
            placeholder="e.g., React, TypeScript"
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
    </>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Forum</h1>
          <p className="text-gray-600 mt-1">Ask questions and share knowledge with the community</p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setShowCreateModal(true);
          }}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors shadow-sm"
        >
          <Plus className="w-5 h-5" />
          Create Post
        </button>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search discussions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            >
              <option>All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All Categories');
              }}
              className="flex items-center gap-2 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl hover:bg-gray-100 transition-colors"
            >
              <Filter className="w-5 h-5 text-gray-600" />
              <span className="text-gray-700">Reset</span>
            </button>
          </div>
        </div>
      </div>

      {/* Posts List */}
      {loading ? (
        <div className="text-center py-12 text-gray-500">Loading posts...</div>
      ) : filteredPosts.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          {posts.length === 0 ? 'No posts yet. Be the first to create one!' : 'No posts match your search.'}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredPosts.map((post, index) => (
            <motion.div
              key={post.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Link
                to={`/forum/${post.id}`}
                className="block bg-white rounded-2xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition-all group"
              >
                <div className="flex gap-6">
                  {/* Vote Section */}
                  <div className="flex flex-col items-center gap-2">
                    <button
                      onClick={(e) => handleUpvote(post, e)}
                      className="p-2 hover:bg-indigo-50 rounded-lg transition-colors"
                    >
                      <ThumbsUp className="w-5 h-5 text-gray-600 group-hover:text-indigo-600" />
                    </button>
                    <span className="font-bold text-lg text-gray-900">{post.upvoteCount}</span>
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[post.status] ?? 'bg-gray-100 text-gray-700'}`}
                          >
                            {statusLabels[post.status] ?? post.status}
                          </span>
                          <span className="text-sm text-gray-600">{post.category}</span>
                        </div>
                        <h3 className="text-xl font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors mb-2">
                          {post.title}
                        </h3>
                        <p className="text-gray-600 line-clamp-2">{post.content}</p>
                      </div>

                      {/* Edit/Delete for post owner */}
                      {user?.id === post.keycloakId && (
                        <div className="flex gap-1 flex-shrink-0">
                          <button
                            onClick={(e) => openEditModal(post, e)}
                            className="p-2 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Edit"
                          >
                            <Edit2 className="w-4 h-4 text-blue-600" />
                          </button>
                          <button
                            onClick={(e) => handleDelete(post, e)}
                            className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 mb-3 flex-wrap">
                      {(post.tags ?? '')
                        .split(',')
                        .filter(Boolean)
                        .map((tag) => (
                          <span
                            key={tag.trim()}
                            className="px-3 py-1 bg-gray-100 text-gray-700 rounded-lg text-sm"
                          >
                            {tag.trim()}
                          </span>
                        ))}
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <span className="text-sm text-gray-600">{getAuthorName(post)}</span>
                        <span className="text-sm text-gray-500">
                          {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
                        </span>
                      </div>

                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <MessageSquare className="w-4 h-4" />
                          {post.commentCount}
                        </div>
                        <div className="flex items-center gap-1">
                          <Eye className="w-4 h-4" />
                          {post.viewCount}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}

      {/* Create Post Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-8 max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Create New Post</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <PostFormFields />
              <div className="flex items-center justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    resetForm();
                  }}
                  className="px-6 py-2.5 border-2 border-gray-200 rounded-xl hover:bg-gray-50 transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-medium disabled:opacity-60"
                >
                  {submitting ? 'Creating...' : 'Create Post'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Post Modal */}
      {showEditModal && editingPost && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-8 max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Edit Post</h2>
            <form onSubmit={handleEdit} className="space-y-4">
              <PostFormFields />
              <div className="flex items-center justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false);
                    setEditingPost(null);
                    resetForm();
                  }}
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
