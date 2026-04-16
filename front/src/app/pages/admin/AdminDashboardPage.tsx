import { Users, BookOpen, Brain, Calendar, ShoppingBag, TrendingUp, DollarSign, Activity } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const statsCards = [
  { title: 'Total Users', value: '2,847', change: '+12.5%', icon: Users, color: 'bg-blue-500' },
  { title: 'Total Courses', value: '156', change: '+8.2%', icon: BookOpen, color: 'bg-purple-500' },
  { title: 'Active Quizzes', value: '89', change: '+15.3%', icon: Brain, color: 'bg-cyan-500' },
  { title: 'Upcoming Events', value: '24', change: '+5.7%', icon: Calendar, color: 'bg-green-500' },
  { title: 'Products', value: '342', change: '+18.9%', icon: ShoppingBag, color: 'bg-orange-500' },
  { title: 'Revenue', value: '$45,287', change: '+23.1%', icon: DollarSign, color: 'bg-emerald-500' },
];

const enrollmentData = [
  { month: 'Jan', students: 1200, courses: 45 },
  { month: 'Feb', students: 1450, courses: 52 },
  { month: 'Mar', students: 1680, courses: 58 },
  { month: 'Apr', students: 1920, courses: 65 },
  { month: 'May', students: 2150, courses: 72 },
  { month: 'Jun', students: 2380, courses: 78 },
];

const revenueData = [
  { month: 'Jan', revenue: 12400 },
  { month: 'Feb', revenue: 15800 },
  { month: 'Mar', revenue: 18200 },
  { month: 'Apr', revenue: 21500 },
  { month: 'May', revenue: 24800 },
  { month: 'Jun', revenue: 28300 },
];

const categoryData = [
  { name: 'Web Development', value: 45 },
  { name: 'Data Science', value: 28 },
  { name: 'Mobile Development', value: 18 },
  { name: 'Design', value: 22 },
  { name: 'Business', value: 15 },
];

const COLORS = ['#4F46E5', '#06B6D4', '#F59E0B', '#8B5CF6', '#10B981'];

export function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600 mt-2">Overview of your LearnHub platform</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statsCards.map((stat) => (
          <Card key={stat.title} className="border-0 shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">{stat.title}</p>
                  <h3 className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</h3>
                  <div className="flex items-center gap-2 mt-2">
                    <TrendingUp className="w-4 h-4 text-green-500" />
                    <span className="text-sm font-medium text-green-500">{stat.change}</span>
                    <span className="text-sm text-gray-500">vs last month</span>
                  </div>
                </div>
                <div className={`w-14 h-14 rounded-2xl ${stat.color} flex items-center justify-center`}>
                  <stat.icon className="w-7 h-7 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Enrollment Trends */}
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle>Enrollment Trends</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={enrollmentData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#fff', 
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                  }} 
                />
                <Legend />
                <Line 
                  key="students-line"
                  type="monotone" 
                  dataKey="students" 
                  stroke="#4F46E5" 
                  strokeWidth={3} 
                  dot={{ fill: '#4F46E5', r: 5 }}
                  activeDot={{ r: 7 }}
                />
                <Line 
                  key="courses-line"
                  type="monotone" 
                  dataKey="courses" 
                  stroke="#06B6D4" 
                  strokeWidth={3} 
                  dot={{ fill: '#06B6D4', r: 5 }}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Revenue */}
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle>Revenue Growth</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#fff', 
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                  }} 
                />
                <Bar dataKey="revenue" fill="#10B981" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Course Categories */}
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle>Course Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {categoryData.map((entry) => (
                    <Cell key={entry.name} fill={COLORS[categoryData.indexOf(entry) % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { action: 'New user registered', user: 'John Smith', time: '5 min ago', icon: Users, color: 'bg-blue-100 text-blue-600' },
                { action: 'Course published', user: 'Admin', time: '15 min ago', icon: BookOpen, color: 'bg-purple-100 text-purple-600' },
                { action: 'Quiz completed', user: 'Sarah Johnson', time: '1 hour ago', icon: Brain, color: 'bg-cyan-100 text-cyan-600' },
                { action: 'Event created', user: 'Admin', time: '2 hours ago', icon: Calendar, color: 'bg-green-100 text-green-600' },
                { action: 'Product sold', user: 'Mike Davis', time: '3 hours ago', icon: ShoppingBag, color: 'bg-orange-100 text-orange-600' },
              ].map((activity) => (
                <div key={`${activity.action}-${activity.time}`} className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className={`w-10 h-10 rounded-lg ${activity.color} flex items-center justify-center`}>
                    <activity.icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-sm text-gray-900">{activity.action}</p>
                    <p className="text-xs text-gray-500">by {activity.user}</p>
                  </div>
                  <span className="text-xs text-gray-400">{activity.time}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}