'use client';

import { useState, useEffect, useRef } from 'react';
import { Notice } from '@/types/notice';
import { SignageNoticeCard } from './SignageNoticeCard';
import { formatDate } from '@/lib/utils';

export function DigitalSignage() {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [isPaused, setIsPaused] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Fetch published notices
    const fetchNotices = async () => {
      try {
        const response = await fetch('/api/notices?status=PUBLISHED&limit=50');
        const data = await response.json();
        setNotices(data.notices || []);
      } catch (error) {
        console.error('Error fetching notices:', error);
      }
    };

    fetchNotices();

    // Refresh every 5 minutes
    const interval = setInterval(fetchNotices, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!scrollContainerRef.current || isPaused || notices.length === 0) return;

    const container = scrollContainerRef.current;
    let scrollPosition = 0;
    const scrollSpeed = 1; // pixels per frame
    const scrollInterval = 30; // ms between frames

    const scroll = () => {
      scrollPosition += scrollSpeed;
      
      if (scrollPosition >= container.scrollHeight - container.clientHeight) {
        scrollPosition = 0; // Reset to top when reaching bottom
      }
      
      container.scrollTop = scrollPosition;
    };

    const intervalId = setInterval(scroll, scrollInterval);

    return () => clearInterval(intervalId);
  }, [isPaused, notices]);

  // Separate urgent and normal notices
  const urgentNotices = notices.filter((n) => n.priority === 'URGENT');
  const normalNotices = notices.filter((n) => n.priority !== 'URGENT');

  return (
    <div className="h-screen w-screen bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 overflow-hidden">
      {/* Header */}
      <div className="bg-white/10 backdrop-blur-md border-b border-white/20 py-4 px-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">
              Bishop Barham University College
            </h1>
            <p className="text-white/80 mt-1">Digital Notice Board</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-semibold text-white">
              {new Date().toLocaleTimeString('en-US', { 
                hour: '2-digit', 
                minute: '2-digit' 
              })}
            </p>
            <p className="text-white/80">{formatDate(new Date())}</p>
          </div>
        </div>
      </div>

      {/* Urgent Notices Ticker (if any) */}
      {urgentNotices.length > 0 && (
        <div className="bg-red-600 text-white py-3 overflow-hidden">
          <div className="animate-marquee whitespace-nowrap">
            {urgentNotices.map((notice, index) => (
              <span key={notice.id} className="inline-block mx-8">
                <span className="font-bold">🚨 URGENT:</span> {notice.title}
                {index < urgentNotices.length - 1 && ' • '}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Scrolling Content Area */}
      <div
        ref={scrollContainerRef}
        className="h-[calc(100vh-140px)] overflow-y-auto scrollbar-hide px-8 py-6"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div className="space-y-6 pb-8">
          {urgentNotices.map((notice) => (
            <SignageNoticeCard key={notice.id} notice={notice} />
          ))}
          {normalNotices.map((notice) => (
            <SignageNoticeCard key={notice.id} notice={notice} />
          ))}
        </div>
      </div>

      {/* Footer Hint */}
      <div className="absolute bottom-4 left-0 right-0 text-center">
        <p className="text-white/50 text-sm">
          {isPaused ? '⏸️ Paused (hover to pause)' : '▶️ Auto-scrolling...'}
        </p>
      </div>

      {/* CSS for marquee animation */}
      <style jsx>{`
        @keyframes marquee {
          0% {
            transform: translateX(100%);
          }
          100% {
            transform: translateX(-100%);
          }
        }

        .animate-marquee {
          animation: marquee 20s linear infinite;
        }

        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }

        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
}