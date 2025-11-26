import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { NoticeForm } from '@/components/notices/NoticeForm';

export default async function CreateNoticePage() {
  const session = await getServerSession();

  if (!session?.user) {
    redirect('/login');
  }

  // Check if user has permission to create notices
  if (!['ADMIN', 'PUBLISHER', 'APPROVER'].includes(session.user.role)) {
    redirect('/dashboard');
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Create New Notice</h1>
        <p className="text-gray-600 mt-1">
          Fill in the details below to create a new notice
        </p>
      </div>

      <NoticeForm />
    </div>
  );
}