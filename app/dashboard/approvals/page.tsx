import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { PriorityBadge } from '@/components/notices/PriorityBadge';
import { CheckCircle, XCircle, MessageSquare } from 'lucide-react';

export const dynamic = 'force-dynamic';

async function getPendingNotices() {
  const notices = await prisma.notice.findMany({
    where: {
      status: 'PENDING_APPROVAL',
      isArchived: false,
    },
    include: {
      author: {
        select: { id: true, name: true, email: true },
      },
      attachments: true,
      approvals: {
        include: {
          approver: {
            select: { id: true, name: true, email: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      },
    },
    orderBy: [
      { priority: 'desc' },
      { createdAt: 'asc' },
    ],
  });

  return notices;
}

export default async function ApprovalsPage() {
  const session = await getServerSession();

  if (!session?.user) {
    redirect('/login');
  }

  // Check if user has approver/admin role
  if (!['APPROVER', 'ADMIN'].includes(session.user.role)) {
    redirect('/dashboard');
  }

  const pendingNotices = await getPendingNotices();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Pending Approvals</h1>
        <p className="text-gray-600 mt-1">
          Review and approve notices waiting for your approval
        </p>
      </div>

      {pendingNotices.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <p className="text-gray-600 text-lg">
              No notices pending approval!
            </p>
            <p className="text-gray-500 text-sm mt-2">
              All caught up. New submissions will appear here.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {pendingNotices.map((notice) => (
            <Card key={notice.id}>
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <CardTitle className="text-2xl mb-2">
                      {notice.title}
                    </CardTitle>
                    <div className="flex flex-wrap gap-2">
                      <PriorityBadge priority={notice.priority} />
                      <Badge variant="secondary">{notice.category}</Badge>
                      <Badge variant="outline">{notice.department}</Badge>
                    </div>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Notice Content */}
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-gray-700 whitespace-pre-wrap">
                    {notice.content}
                  </p>
                </div>

                {/* Author Info */}
                <div className="text-sm text-gray-600">
                  <span className="font-medium">Submitted by:</span>{' '}
                  {notice.author.name} ({notice.author.email})
                  <span className="mx-2">•</span>
                  {new Date(notice.createdAt).toLocaleString()}
                </div>

                {/* Attachments */}
                {notice.attachments && notice.attachments.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-2">
                      Attachments:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {notice.attachments.map((attachment) => (
                        
                          key={attachment.id}
                          href={attachment.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-blue-600 hover:underline"
                        >
                          📎 {attachment.fileName}
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Previous Approvals/Comments */}
                {notice.approvals && notice.approvals.length > 0 && (
                  <div className="border-t pt-4">
                    <p className="text-sm font-medium text-gray-700 mb-2">
                      Previous Actions:
                    </p>
                    <div className="space-y-2">
                      {notice.approvals.map((approval) => (
                        <div
                          key={approval.id}
                          className="text-sm p-2 bg-gray-50 rounded"
                        >
                          <span className="font-medium">
                            {approval.approver.name}
                          </span>{' '}
                          - {approval.status}
                          {approval.comments && (
                            <p className="text-gray-600 mt-1">
                              "{approval.comments}"
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Approval Actions */}
                <div className="border-t pt-4">
                  <form
                    action={`/api/notices/approve`}
                    method="POST"
                    className="space-y-4"
                  >
                    <input type="hidden" name="noticeId" value={notice.id} />
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Comments (optional)
                      </label>
                      <Textarea
                        name="comments"
                        placeholder="Add any comments or feedback..."
                        rows={3}
                      />
                    </div>

                    <div className="flex gap-3">
                      <Button
                        type="submit"
                        name="action"
                        value="APPROVED"
                        className="gap-2 bg-green-600 hover:bg-green-700"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Approve
                      </Button>
                      <Button
                        type="submit"
                        name="action"
                        value="CHANGES_REQUESTED"
                        variant="outline"
                        className="gap-2"
                      >
                        <MessageSquare className="w-4 h-4" />
                        Request Changes
                      </Button>
                      <Button
                        type="submit"
                        name="action"
                        value="REJECTED"
                        variant="outline"
                        className="gap-2 text-red-600 border-red-300 hover:bg-red-50"
                      >
                        <XCircle className="w-4 h-4" />
                        Reject
                      </Button>
                    </div>
                  </form>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}