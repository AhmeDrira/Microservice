import { BookOpen, Brain, Calendar, ShoppingBag, TrendingUp, Users, DollarSign, Award } from 'lucide-react';
import { LineChart, Line, AreaChart, Area, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { motion } from 'motion/react';

const statsCards = [
  { icon: BookOpen, label: 'Total Courses', value: '24', change: '+12%', color: 'indigo' },
  { icon: Brain, label: 'Active Quizzes', value: '18', change: '+5%', color: 'cyan' },
  { icon: Calendar, label: 'Upcoming Events', value: '7', change: '+3', color: 'amber' },
  { icon: ShoppingBag, label: 'Products Sold', value: '156', change: '+28%', color: 'green' },
];

const userActivityData = [
  { name: 'Mon', students: 120, engagement: 85 },
  { name: 'Tue', students: 150, engagement: 92 },
  { name: 'Wed', students: 180, engagement: 78 },
  { name: 'Thu', students: 165, engagement: 88 },
  { name: 'Fri', students: 200, engagement: 95 },
  { name: 'Sat', students: 145, engagement: 70 },
  { name: 'Sun', students: 110, engagement: 65 },
];

const courseEngagementData = [
  { name: 'Completed', value: 45, color: '#4F46E5' },
  { name: 'In Progress', value: 35, color: '#06B6D4' },
  { name: 'Not Started', value: 20, color: '#F59E0B' },
];

const recentActivities = [
  { id: 1, type: 'course', title: 'New enrollment in React Masterclass', time: '2 minutes ago', icon: BookOpen, color: 'indigo' },
  { id: 2, type: 'quiz', title: 'Quiz "Advanced JavaScript" completed by 15 students', time: '1 hour ago', icon: Brain, color: 'cyan' },
  { id: 3, type: 'event', title: 'Workshop "Web Design Trends 2026" starts tomorrow', time: '3 hours ago', icon: Calendar, color: 'amber' },
  { id: 4, type: 'marketplace', title: 'New product added: Premium Course Bundle', time: '5 hours ago', icon: ShoppingBag, color: 'green' },
  { id: 5, type: 'forum', title: 'Hot discussion: "Best practices for React Hooks"', time: '8 hours ago', icon: Users, color: 'purple' },
];

const colorMap: Record<string, string> = {
  indigo: 'bg-indigo-100 text-indigo-600',
  cyan: 'bg-cyan-100 text-cyan-600',
  amber: 'bg-amber-100 text-amber-600',
  green: 'bg-green-100 text-green-600',
  purple: 'bg-purple-100 text-purple-600',
};

export function DashboardPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Welcome back! Here's what's happening with your platform.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsCards.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between">
              <div className={`w-12 h-12 rounded-xl ${colorMap[stat.color]} flex items-center justify-center`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <div className="flex items-center gap-1 text-green-600 text-sm font-medium">
                <TrendingUp className="w-4 h-4" />
                {stat.change}
              </div>
            </div>
            <div className="mt-4">
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-sm text-gray-600 mt-1">{stat.label}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* User Activity Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">User Activity</h3>
              <p className="text-sm text-gray-600 mt-1">Weekly student engagement overview</p>
            </div>
            <div className="flex gap-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-indigo-600" />
                <span className="text-gray-600">Students</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-cyan-500" />
                <span className="text-gray-600">Engagement</span>
              </div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={userActivityData}>
              <defs>
                <linearGradient id="colorStudents" x1="0" y1="0" x2="0" y2="1">
                  <stop key="students-start" offset="5%" stopColor="#4F46E5" stopOpacity={0.3} />
                  <stop key="students-end" offset="95%" stopColor="#4F46E5" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorEngagement" x1="0" y1="0" x2="0" y2="1">
                  <stop key="engagement-start" offset="5%" stopColor="#06B6D4" stopOpacity={0.3} />
                  <stop key="engagement-end" offset="95%" stopColor="#06B6D4" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip
                contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb' }}
              />
              <Area key="students-area" type="monotone" dataKey="students" stroke="#4F46E5" strokeWidth={2} fillOpacity={1} fill="url(#colorStudents)" />
              <Area key="engagement-area" type="monotone" dataKey="engagement" stroke="#06B6D4" strokeWidth={2} fillOpacity={1} fill="url(#colorEngagement)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Course Engagement Pie Chart */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Course Progress</h3>
            <p className="text-sm text-gray-600 mt-1">Student completion status</p>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={courseEngagementData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {courseEngagementData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-4 space-y-2">
            {courseEngagementData.map((item) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-sm text-gray-600">{item.name}</span>
                </div>
                <span className="text-sm font-medium text-gray-900">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity Feed */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
            <p className="text-sm text-gray-600 mt-1">Latest updates from across the platform</p>
          </div>
          <button className="text-sm text-indigo-600 hover:text-indigo-700 font-medium">
            View all
          </button>
        </div>
        <div className="space-y-4">
          {recentActivities.map((activity, index) => (
            <motion.div
              key={activity.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="flex items-start gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors"
            >
              <div className={`w-10 h-10 rounded-lg ${colorMap[activity.color]} flex items-center justify-center flex-shrink-0`}>
                <activity.icon className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900">{activity.title}</p>
                <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}