import { useCallback, useEffect, useMemo, useState } from 'react';
import { useKeycloak } from '@react-keycloak/web';
import { BookOpen, Clock, DollarSign, Mail, Search, UserRound } from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { fetchCoursesWithInstructor, type CourseResponse } from '../services/courseService';

export function CoursesPage() {
  const { user } = useAuth();
  const { keycloak, initialized } = useKeycloak();
  const [searchTerm, setSearchTerm] = useState('');
  const [courses, setCourses] = useState<CourseResponse[]>([]);
  const [isLoadingCourses, setIsLoadingCourses] = useState(false);

  const loadCourses = useCallback(async () => {
    setIsLoadingCourses(true);

    try {
      let accessToken = keycloak.token;

      if (keycloak.authenticated) {
        await keycloak.updateToken(30).catch(() => undefined);
        accessToken = keycloak.token ?? accessToken;
      }

      const fetchedCourses = await fetchCoursesWithInstructor(accessToken);
      setCourses(fetchedCourses);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unable to load courses.';
      toast.error(`Failed to load courses: ${errorMessage}`);
    } finally {
      setIsLoadingCourses(false);
    }
  }, [keycloak]);

  useEffect(() => {
    if (!initialized) {
      return;
    }

    void loadCourses();
  }, [initialized, loadCourses]);

  const filteredCourses = useMemo(() => {
    const normalizedSearchTerm = searchTerm.trim().toLowerCase();
    if (!normalizedSearchTerm) {
      return courses;
    }

    return courses.filter((course) => {
      const searchableContent = [
        course.title,
        course.description,
        course.instructorName,
        course.instructorEmail,
      ]
        .join(' ')
        .toLowerCase();

      return searchableContent.includes(normalizedSearchTerm);
    });
  }, [courses, searchTerm]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {user?.role === 'admin' ? 'All Courses' : 'Explore Courses'}
          </h1>
          <p className="text-gray-600 mt-1">
            {user?.role === 'admin' 
              ? 'Manage courses on the platform' 
              : 'Explore our comprehensive course catalog'}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search courses..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              className="w-full pl-11 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:border-transparent"
            />
          </div>
          <button
            className="flex items-center gap-2 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl hover:bg-gray-100 transition-colors"
            onClick={() => {
              void loadCourses();
            }}
            type="button"
          >
            <span className="text-gray-700">Refresh</span>
          </button>
        </div>
      </div>

      {/* Courses Grid */}
      {isLoadingCourses ? (
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200 text-center text-gray-600">
          Loading courses...
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200 text-center text-gray-600">
          No courses available right now.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course, index) => (
            <motion.div
              key={String(course.id)}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="block bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-200 hover:shadow-lg transition-all"
            >
              <div className="p-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#4F46E5] to-[#06B6D4] flex items-center justify-center mb-4">
                  <BookOpen className="w-6 h-6 text-white" />
                </div>

                <h3 className="text-lg font-semibold text-gray-900 mb-2">{course.title}</h3>

                <p className="text-sm text-gray-600 mb-4 line-clamp-3">
                  {course.description}
                </p>

                <div className="space-y-2 mb-4 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <UserRound className="w-4 h-4" />
                    <span>{course.instructorName || 'Unknown instructor'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    <span>{course.instructorEmail || 'No instructor email'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    <span>{course.duration}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                  <span className="text-2xl font-bold text-indigo-600">${Number(course.price).toFixed(2)}</span>
                  <button
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
                    type="button"
                    onClick={() => {
                      toast.info('Enrollment flow will be enabled soon.');
                    }}
                  >
                    Enroll Now
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}