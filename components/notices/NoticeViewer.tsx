'use client';

import { useState, useEffect } from 'react';
import { Notice, Comment } from '@/types/notice';
import { formatDate, formatRelativeTime } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PriorityBadge } from './PriorityBadge';
import { 
  Calendar, 
  User, 
  Eye, 
  ThumbsUp, 
  Bookmark, 
  MessageSquare,
  Download,
  Share2
} from 'lucide-react';

interface NoticeViewerProps {
  notice: Notice;
  showComments?: boolean;
}

export function NoticeViewer({ notice, showComments = true }: NoticeViewerProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (showComments) {
      fetchComments();
    }
  }, [notice.id]);

  const fetchComments = async () => {
    try {
      const response = await fetch(`/api/comments?noticeId=${notice.id}`);
      const data = await response.json();
      setComments(data.comments || []);
    } catch (error) {
      console.error('Error fetching comments:', error);
    }
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setLoading(true);
    try {
      const response = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          noticeId: notice.id,
          content: newComment,
        }),
      });

      if (response.ok) {
        setNewComment('');
        fetchComments();
      }
    } catch (error) {
      console.error('Error posting comment:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Main Notice Card */}
      <Card>
        <CardContent className="p-8">
          {/* Header */}
          <div className="flex items-start justify-between mb-6">
            <div className="flex-1">
              <h1 className="text-4xl font-bold text-gray-900 mb-4">
                {notice.title}
              </h1>
              <div className="flex flex-wrap gap-2">
                <PriorityBadge priority={notice.priority} />
                <Badge variant="secondary">{notice.category}</Badge>
                <Badge variant="outline">{notice.department}</Badge>
              </div>
            </div>
          </div>

          {/* Metadata */}
          <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-6 pb-6 border-b">
            <span className="flex items-center gap-2">
              <User className="w-4 h-4" />
              {notice.author?.name || 'Unknown'}
            </span>
            <span className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              {formatDate(notice.createdAt)}
            </span>
            <span className="flex items-center gap-2">
              <Eye className="w-4 h-4" />
              {notice.views} views
            </span>
          </div>

          {/* Content */}
          <div className="prose prose-lg max-w-none mb-8">
            <div className="whitespace-pre-wrap text-gray-700 leading-relaxed">
              {notice.content}
            </div>
          </div>

          {/* Attachments */}
          {notice.attachments && notice.attachments.length > 0 && (
            <div className="mb-6">
              <h3 className="font-semibold text-lg mb-3">📎 Attachments</h3>
              <div className="space-y-2">
                {notice.attachments.map((attachment) => (
                  
                    key={attachment.id}
                    href={attachment.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <span className="font-medium">{attachment.fileName}</span>
                      <span className="text-xs text-gray-500">
                        ({(attachment.fileSize / 1024).toFixed(1)} KB)
                      </span>
                    </span>
                    <Download className="w-4 h-4 text-gray-600" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Expiry Date */}
          {notice.expiryDate && (
            <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
              <p className="text-orange-800">
                <strong>Valid until:</strong> {formatDate(notice.expiryDate)}
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-6 border-t">
            <Button variant="outline" className="gap-2">
              <ThumbsUp className="w-4 h-4" />
              Like
            </Button>
            <Button variant="outline" className="gap-2">
              <Bookmark className="w-4 h-4" />
              Save
            </Button>
            <Button variant="outline" className="gap-2">
              <Share2 className="w-4 h-4" />
              Share
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Comments Section */}
      {showComments && (
        <Card>
          <CardContent className="p-6">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <MessageSquare className="w-6 h-6" />
              Comments ({comments.length})
            </h2>

            {/* Comment Form */}
            <form onSubmit={handleSubmitComment} className="mb-6">
              <Textarea
                placeholder="Add a comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                rows={3}
                className="mb-3"
              />
              <Button type="submit" disabled={loading || !newComment.trim()}>
                {loading ? 'Posting...' : 'Post Comment'}
              </Button>
            </form>

            {/* Comments List */}
            <div className="space-y-4">
              {comments.map((comment) => (
                <div key={comment.id} className="border-l-2 border-gray-200 pl-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-blue-500 text-white rounded-full flex items-center justify-center font-semibold">
                      {comment.author.name?.charAt(0) || 'U'}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold">{comment.author.name}</span>
                        <span className="text-sm text-gray-500">
                          {formatRelativeTime(comment.createdAt)}
                        </span>
                      </div>
                      <p className="text-gray-700">{comment.content}</p>

                      {/* Replies */}
                      {comment.replies && comment.replies.length > 0 && (
                        <div className="mt-3 space-y-3 ml-6">
                          {comment.replies.map((reply) => (
                            <div key={reply.id} className="flex items-start gap-2">
                              <div className="w-8 h-8 bg-gray-400 text-white rounded-full flex items-center justify-center text-sm font-semibold">
                                {reply.author.name?.charAt(0) || 'U'}
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="font-medium text-sm">{reply.author.name}</span>
                                  <span className="text-xs text-gray-500">
                                    {formatRelativeTime(reply.createdAt)}
                                  </span>
                                </div>
                                <p className="text-sm text-gray-700">{reply.content}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}