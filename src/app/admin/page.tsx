'use client';

import { BarChart, Users, MessageSquare, Bot } from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { useFirestore, useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { Logo } from '@/components/icons';
import { collection, getDocs, query, Timestamp } from 'firebase/firestore';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { format } from 'date-fns';

interface AppUser {
    id: string;
    email: string;
    username: string;
    createdAt: Timestamp;
}


export default function AdminDashboardPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const firestore = useFirestore();
  const [userCount, setUserCount] = useState(0);
  const [allUsers, setAllUsers] = useState<AppUser[]>([]);
  const [chatCount, setChatCount] = useState(0);
  const [loadingStats, setLoadingStats] = useState(true);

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
          const usersQuery = query(collection(firestore, 'users'));
          const usersSnapshot = await getDocs(usersQuery);
          const usersList = usersSnapshot.docs.map(doc => doc.data() as AppUser);
          setAllUsers(usersList);
          setUserCount(usersSnapshot.size);

          // In a real app, this aggregation should be done on a server
          let totalChats = 0;
          for (const u of usersList) {
            const chatCollectionQuery = query(collection(firestore, 'users', u.id, 'chatSessions'));
            const chatSnapshot = await getDocs(chatCollectionQuery);
            totalChats += chatSnapshot.size;
          }
          setChatCount(totalChats);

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

  const UserRow = ({ user }: { user: AppUser }) => (
    <TableRow>
        <TableCell>
            <div className="flex items-center gap-3">
                <Avatar className="h-9 w-9">
                    <AvatarFallback>{user.username?.charAt(0).toUpperCase() || 'U'}</AvatarFallback>
                </Avatar>
                <div className="grid gap-0.5">
                    <div className="font-medium">{user.username}</div>
                    <div className="text-sm text-muted-foreground">{user.email}</div>
                </div>
            </div>
        </TableCell>
        <TableCell>
            <Badge variant={user.email === 'primenode0@gmail.com' ? 'default' : 'secondary'}>
                {user.email === 'primenode0@gmail.com' ? 'Admin' : 'User'}
            </Badge>
        </TableCell>
        <TableCell className="hidden md:table-cell">
            {user.createdAt ? format(user.createdAt.toDate(), 'PPP') : 'N/A'}
        </TableCell>
    </TableRow>
  )

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <div className="flex flex-col sm:gap-4 sm:py-4">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
            <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        </header>
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8">
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
              <StatCard title="Total Users" value={userCount} icon={Users} description="All registered users" />
              <StatCard title="Chat Sessions" value={chatCount} icon={MessageSquare} description="Total chats started across all users" />
              <StatCard title="Personas Used" value="4" icon={Bot} description="Most used: Technical Expert" />
              <StatCard title="Usage Trends" value="Growing" icon={BarChart} description="Steady increase in daily activity" />
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>All Users</CardTitle>
                    <CardDescription>A list of all users in the system.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>User</TableHead>
                                <TableHead>Role</TableHead>
                                <TableHead className="hidden md:table-cell">Created At</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loadingStats ? (
                                Array.from({ length: 3 }).map((_, i) => (
                                    <TableRow key={i}>
                                        <TableCell><div className="h-6 w-40 animate-pulse rounded-md bg-muted" /></TableCell>
                                        <TableCell><div className="h-6 w-16 animate-pulse rounded-md bg-muted" /></TableCell>
                                        <TableCell className="hidden md:table-cell"><div className="h-6 w-24 animate-pulse rounded-md bg-muted" /></TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                allUsers.map(u => <UserRow key={u.id} user={u} />)
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </main>
      </div>
    </div>
  );
}
