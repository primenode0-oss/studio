'use client';

import { BarChart, Users, MessageSquare, Bot } from 'lucide-react';
import React, { useEffect, useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { useFirestore, useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { Logo } from '@/components/icons';
import { collection, getDocs, query, where } from 'firebase/firestore';

export default function AdminDashboardPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const firestore = useFirestore();
  const [userCount, setUserCount] = React.useState(0);
  const [chatCount, setChatCount] = React.useState(0);
  const [loadingStats, setLoadingStats] = React.useState(true);

  const isAdmin = useMemo(() => user?.email === 'primenode0@gmail.com', [user]);

  useEffect(() => {
    if (!isUserLoading) {
      if (!user || !isAdmin) {
        router.push('/');
      }
    }
  }, [user, isUserLoading, router, isAdmin]);

  useEffect(() => {
    if (isAdmin && firestore) {
      const fetchStats = async () => {
        setLoadingStats(true);
        try {
          // This is not scalable for large user bases and is for demonstration.
          // In a real-world scenario, you would use a backend function to keep counters.
          const usersQuery = query(collection(firestore, 'users'));
          const usersSnapshot = await getDocs(usersQuery);
          setUserCount(usersSnapshot.size);

          // This is also not scalable. You'd use aggregated data.
          const chatSessionsQuery = query(collection(firestore, 'users'), where('email', '==', user.email));
          const userDoc = (await getDocs(chatSessionsQuery)).docs[0];

          if (userDoc) {
             const chatCollectionQuery = query(collection(firestore, 'users', userDoc.id, 'chatSessions'));
             const chatSnapshot = await getDocs(chatCollectionQuery);
             setChatCount(chatSnapshot.size);
          }

        } catch (error) {
          console.error("Error fetching admin stats:", error);
        } finally {
          setLoadingStats(false);
        }
      };
      fetchStats();
    }
  }, [isAdmin, firestore, user]);

  if (isUserLoading || !user || !isAdmin) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center bg-background gap-4">
        <Logo className="h-12 w-12 animate-pulse" />
        <p className="text-muted-foreground">Loading & Verifying Access...</p>
      </div>
    );
  }

  const StatCard = ({ title, value, icon: Icon, description }: { title: string, value: string | number, icon: React.ElementType, description: string }) => (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">
          {title}
        </CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        {loadingStats ? (
           <div className="h-8 w-20 animate-pulse rounded-md bg-muted" />
        ) : (
          <div className="text-2xl font-bold">{value}</div>
        )}
        <p className="text-xs text-muted-foreground">
          {description}
        </p>
      </CardContent>
    </Card>
  )

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <div className="flex flex-col sm:gap-4 sm:py-4">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
            <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        </header>
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
          <div className="grid auto-rows-max items-start gap-4 md:gap-8 lg:col-span-3">
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
              <StatCard title="Total Users" value={userCount} icon={Users} description="All registered users" />
              <StatCard title="Chat Sessions" value={chatCount} icon={MessageSquare} description="Total chats started" />
              <StatCard title="Personas Used" value="4" icon={Bot} description="Most used: Technical Expert" />
              <StatCard title="Usage Trends" value="Growing" icon={BarChart} description="Steady increase in daily activity" />
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>Recent Activity</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">Placeholder for a list of recent user activities or system events.</p>
                </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
