'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { authApi } from '@/hooks/useAuth';

export default function HomePage() {
  const router = useRouter();
  const { setUser } = useAuthStore();

  useEffect(() => {
    authApi.getMe()
      .then((data) => {
        setUser(data.user);
        router.replace('/dashboard');
      })
      .catch(() => {
        router.replace('/login');
      });
  }, [router, setUser]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-400 text-sm">Loading...</p>
      </div>
    </div>
  );
}
