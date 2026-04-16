import { Link, useLocation } from 'react-router';
import { 
  BookOpen, 
  Brain, 
  Calendar, 
  ShoppingBag, 
  Package,
  MessageSquare, 
  Bell, 
  ChevronLeft,
  GraduationCap,
  Users
} from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '../../context/AuthContext';

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

const studentMenuItems = [
  { icon: BookOpen, label: 'Courses', path: '/courses' },
  { icon: Brain, label: 'Quiz', path: '/quiz' },
  { icon: Calendar, label: 'Events', path: '/events' },
  { icon: ShoppingBag, label: 'Marketplace', path: '/marketplace' },
  { icon: Package, label: 'My Orders', path: '/my-orders' },
  { icon: MessageSquare, label: 'Forum', path: '/forum' },
  { icon: Bell, label: 'Notifications', path: '/notifications' },
];

const adminMenuItems = [
  { icon: BookOpen, label: 'Courses', path: '/admin/courses' },
  { icon: Brain, label: 'Quiz', path: '/admin/quiz' },
  { icon: Calendar, label: 'Events', path: '/admin/events' },
  { icon: Package, label: 'Products', path: '/admin/products' },
  { icon: Users, label: 'Users', path: '/admin/users' },
  { icon: Bell, label: 'Notifications', path: '/admin/notifications' },
];

export function Sidebar({ isCollapsed, onToggle }: SidebarProps) {
  const location = useLocation();
  const { user } = useAuth();

  const menuItems = user?.role === 'admin' ? adminMenuItems : studentMenuItems;

  return (
    <motion.aside
      initial={false}
      animate={{ width: isCollapsed ? '80px' : '260px' }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="fixed left-0 top-0 h-screen bg-white border-r border-gray-200 z-40 flex flex-col shadow-sm"
    >
      {/* Logo */}
      <div className="h-16 flex items-center justify-between px-6 border-b border-gray-200">
        {!isCollapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-2"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#4F46E5] to-[#06B6D4] flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl bg-gradient-to-r from-[#4F46E5] to-[#06B6D4] bg-clip-text text-transparent">
              LearnHub
            </span>
          </motion.div>
        )}
        {isCollapsed && (
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#4F46E5] to-[#06B6D4] flex items-center justify-center mx-auto">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-6 px-3 overflow-y-auto">
        <ul className="space-y-1">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path || 
              (item.path !== '/' && item.path !== '/admin' && location.pathname.startsWith(item.path));
            
            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={`flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group relative ${
                    isActive
                      ? 'bg-[#EEF2FF] text-[#4F46E5]'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="sidebar-indicator"
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-[#4F46E5] rounded-r-full"
                      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    />
                  )}
                  <item.icon className={`w-5 h-5 ${isCollapsed ? 'mx-auto' : ''}`} />
                  {!isCollapsed && (
                    <span className="font-medium">{item.label}</span>
                  )}
                  {isActive && !isCollapsed && (
                    <div className="ml-auto w-1.5 h-1.5 rounded-full bg-[#4F46E5]" />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Toggle Button */}
      <div className="p-4 border-t border-gray-200">
        <button
          onClick={onToggle}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <ChevronLeft
            className={`w-5 h-5 text-gray-600 transition-transform ${
              isCollapsed ? 'rotate-180' : ''
            }`}
          />
          {!isCollapsed && <span className="text-sm text-gray-600">Collapse</span>}
        </button>
      </div>
    </motion.aside>
  );
}
