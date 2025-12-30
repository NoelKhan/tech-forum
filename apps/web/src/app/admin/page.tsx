'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar } from '@/components/ui/avatar';
import {
  Shield,
  AlertTriangle,
  Ban,
  CheckCircle,
  XCircle,
  Eye,
  MessageSquare,
  User,
  Flag,
  Clock,
  TrendingUp,
  Users,
  FileText,
  Settings,
  BarChart3,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

type TabType = 'overview' | 'reports' | 'users' | 'content' | 'logs';

// Mock data
const mockStats = {
  pendingReports: 12,
  resolvedToday: 8,
  activeUsers: 1234,
  newPosts: 156,
  bannedUsers: 3,
  flaggedContent: 7,
};

const mockReports = [
  {
    id: '1',
    type: 'spam',
    status: 'pending',
    content: 'Check out this amazing crypto opportunity...',
    reportedUser: { username: 'spammer123', id: 'u1' },
    reporter: { username: 'gamer42', id: 'u2' },
    createdAt: new Date(Date.now() - 1000 * 60 * 30),
    targetType: 'post',
    targetUrl: '/threads/thread-1#post-123',
  },
  {
    id: '2',
    type: 'harassment',
    status: 'pending',
    content: 'Offensive content directed at another user...',
    reportedUser: { username: 'troll99', id: 'u3' },
    reporter: { username: 'devmaster', id: 'u4' },
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2),
    targetType: 'comment',
    targetUrl: '/threads/thread-2#comment-456',
  },
  {
    id: '3',
    type: 'off-topic',
    status: 'resolved',
    content: 'Political discussion in gaming forum...',
    reportedUser: { username: 'user456', id: 'u5' },
    reporter: { username: 'tinkerer99', id: 'u6' },
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24),
    targetType: 'thread',
    targetUrl: '/threads/off-topic-thread',
    resolution: 'content_removed',
    resolvedBy: { username: 'admin', id: 'a1' },
  },
];

const mockFlaggedUsers = [
  {
    id: 'u1',
    username: 'spammer123',
    reportCount: 5,
    status: 'warned',
    lastActive: new Date(Date.now() - 1000 * 60 * 10),
  },
  {
    id: 'u3',
    username: 'troll99',
    reportCount: 3,
    status: 'muted',
    lastActive: new Date(Date.now() - 1000 * 60 * 60),
  },
];

const getReportTypeColor = (type: string) => {
  switch (type) {
    case 'spam':
      return 'bg-yellow-100 text-yellow-800';
    case 'harassment':
      return 'bg-red-100 text-red-800';
    case 'off-topic':
      return 'bg-blue-100 text-blue-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'pending':
      return 'bg-orange-100 text-orange-800';
    case 'resolved':
      return 'bg-green-100 text-green-800';
    case 'dismissed':
      return 'bg-gray-100 text-gray-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<TabType>('overview');

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <div className="p-3 rounded-xl bg-primary/10">
          <Shield className="w-8 h-8 text-primary" />
        </div>
        <div>
          <h1 className="text-3xl font-bold">Moderation Dashboard</h1>
          <p className="text-muted-foreground">Manage reports, users, and content</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-8 border-b overflow-x-auto">
        {[
          { id: 'overview', label: 'Overview', icon: BarChart3 },
          { id: 'reports', label: 'Reports', icon: Flag },
          { id: 'users', label: 'Users', icon: Users },
          { id: 'content', label: 'Content', icon: FileText },
          { id: 'logs', label: 'Logs', icon: Clock },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id as TabType)}
            className={`flex items-center gap-2 px-4 py-2 border-b-2 transition-colors whitespace-nowrap ${
              activeTab === id
                ? 'border-primary text-primary'
                : 'border-transparent hover:text-primary'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-8 h-8 text-orange-500" />
                <div>
                  <p className="text-2xl font-bold">{mockStats.pendingReports}</p>
                  <p className="text-xs text-muted-foreground">Pending Reports</p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <CheckCircle className="w-8 h-8 text-green-500" />
                <div>
                  <p className="text-2xl font-bold">{mockStats.resolvedToday}</p>
                  <p className="text-xs text-muted-foreground">Resolved Today</p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <Users className="w-8 h-8 text-blue-500" />
                <div>
                  <p className="text-2xl font-bold">{mockStats.activeUsers}</p>
                  <p className="text-xs text-muted-foreground">Active Users</p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <TrendingUp className="w-8 h-8 text-purple-500" />
                <div>
                  <p className="text-2xl font-bold">{mockStats.newPosts}</p>
                  <p className="text-xs text-muted-foreground">New Posts</p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <Ban className="w-8 h-8 text-red-500" />
                <div>
                  <p className="text-2xl font-bold">{mockStats.bannedUsers}</p>
                  <p className="text-xs text-muted-foreground">Banned Today</p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <Flag className="w-8 h-8 text-yellow-500" />
                <div>
                  <p className="text-2xl font-bold">{mockStats.flaggedContent}</p>
                  <p className="text-xs text-muted-foreground">Flagged Content</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Recent Reports */}
          <div>
            <h2 className="text-xl font-semibold mb-4">Recent Reports</h2>
            <div className="space-y-4">
              {mockReports.slice(0, 3).map((report) => (
                <Card key={report.id} className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${getReportTypeColor(
                            report.type
                          )}`}
                        >
                          {report.type}
                        </span>
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                            report.status
                          )}`}
                        >
                          {report.status}
                        </span>
                      </div>
                      <p className="text-sm line-clamp-2">{report.content}</p>
                      <p className="text-xs text-muted-foreground mt-2">
                        Reported by @{report.reporter.username} •{' '}
                        {formatDistanceToNow(report.createdAt, { addSuffix: true })}
                      </p>
                    </div>
                    {report.status === 'pending' && (
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline">
                          <Eye className="w-4 h-4 mr-1" />
                          Review
                        </Button>
                      </div>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Reports Tab */}
      {activeTab === 'reports' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">All Reports</h2>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                Filter
              </Button>
              <Button variant="outline" size="sm">
                Export
              </Button>
            </div>
          </div>

          {mockReports.map((report) => (
            <Card key={report.id} className="p-4">
              <div className="flex items-start gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${getReportTypeColor(
                        report.type
                      )}`}
                    >
                      {report.type}
                    </span>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                        report.status
                      )}`}
                    >
                      {report.status}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {report.targetType}
                    </span>
                  </div>
                  <p className="text-sm mb-2">{report.content}</p>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span>
                      Reported: <strong>@{report.reportedUser.username}</strong>
                    </span>
                    <span>
                      By: <strong>@{report.reporter.username}</strong>
                    </span>
                    <span>
                      {formatDistanceToNow(report.createdAt, { addSuffix: true })}
                    </span>
                  </div>
                  {report.resolvedBy && (
                    <p className="text-xs text-green-600 mt-2">
                      Resolved by @{report.resolvedBy.username}: {report.resolution}
                    </p>
                  )}
                </div>
                {report.status === 'pending' && (
                  <div className="flex flex-col gap-2">
                    <Button size="sm" variant="destructive">
                      <XCircle className="w-4 h-4 mr-1" />
                      Remove
                    </Button>
                    <Button size="sm" variant="outline">
                      <CheckCircle className="w-4 h-4 mr-1" />
                      Dismiss
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Flagged Users</h2>
            <Button variant="outline" size="sm">
              Search Users
            </Button>
          </div>

          {mockFlaggedUsers.map((user) => (
            <Card key={user.id} className="p-4">
              <div className="flex items-center gap-4">
                <Avatar className="w-12 h-12">
                  <div className="w-full h-full bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center text-white font-bold text-lg">
                    {user.username[0].toUpperCase()}
                  </div>
                </Avatar>
                <div className="flex-1">
                  <h3 className="font-semibold">@{user.username}</h3>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span>{user.reportCount} reports</span>
                    <span>Status: {user.status}</span>
                    <span>
                      Last active:{' '}
                      {formatDistanceToNow(user.lastActive, { addSuffix: true })}
                    </span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline">
                    <User className="w-4 h-4 mr-1" />
                    Profile
                  </Button>
                  <Button size="sm" variant="outline">
                    <MessageSquare className="w-4 h-4 mr-1" />
                    Warn
                  </Button>
                  <Button size="sm" variant="destructive">
                    <Ban className="w-4 h-4 mr-1" />
                    Ban
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Content Tab */}
      {activeTab === 'content' && (
        <Card className="p-8 text-center">
          <FileText className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
          <h2 className="text-xl font-semibold mb-2">Content Moderation</h2>
          <p className="text-muted-foreground">
            Review and moderate threads, posts, and comments
          </p>
        </Card>
      )}

      {/* Logs Tab */}
      {activeTab === 'logs' && (
        <Card className="p-8 text-center">
          <Clock className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
          <h2 className="text-xl font-semibold mb-2">Moderation Logs</h2>
          <p className="text-muted-foreground">
            View history of all moderation actions
          </p>
        </Card>
      )}
    </div>
  );
}
