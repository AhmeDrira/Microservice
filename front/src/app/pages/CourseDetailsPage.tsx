import { useParams, Link } from 'react-router';
import { ArrowLeft, Clock, Star, Users, DollarSign, Play, CheckCircle, User } from 'lucide-react';

const mockCourse = {
  id: 1,
  title: 'React Masterclass 2026',
  description: 'Learn React from scratch with hooks, context, and modern patterns. This comprehensive course covers everything you need to become a professional React developer.',
  fullDescription: `This comprehensive React course will take you from beginner to advanced. You'll learn modern React patterns, hooks, context API, state management, routing, and much more.

  What you'll learn:
  • Modern React with Hooks and Functional Components
  • State Management with Context API and Redux
  • React Router for Navigation
  • Performance Optimization Techniques
  • Testing with Jest and React Testing Library
  • Building Real-World Applications
  
  This course includes hands-on projects, quizzes, and lifetime access to all materials.`,
  price: 49.99,
  duration: '12 hours',
  rating: 4.8,
  students: 1234,
  image: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&h=450&fit=crop',
  level: 'Intermediate',
  category: 'Web Development',
  instructor: {
    name: 'Sarah Johnson',
    title: 'Senior React Developer',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
    bio: '10+ years of experience in web development. Teaching React since 2016.'
  },
  curriculum: [
    { id: 1, title: 'Introduction to React', duration: '45 min', completed: true },
    { id: 2, title: 'Components and Props', duration: '1 hr 20 min', completed: true },
    { id: 3, title: 'State and Lifecycle', duration: '1 hr 15 min', completed: false },
    { id: 4, title: 'Hooks in Depth', duration: '2 hr', completed: false },
    { id: 5, title: 'Context API', duration: '1 hr 30 min', completed: false },
    { id: 6, title: 'React Router', duration: '1 hr 45 min', completed: false },
    { id: 7, title: 'Performance Optimization', duration: '1 hr 30 min', completed: false },
    { id: 8, title: 'Testing React Apps', duration: '2 hr', completed: false },
  ]
};

export function CourseDetailsPage() {
  const { id } = useParams();

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Link
        to="/courses"
        className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        Back to Courses
      </Link>

      {/* Course Header */}
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-200">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Left - Video Preview */}
          <div className="relative h-96 md:h-auto bg-gray-900">
            <img
              src={mockCourse.image}
              alt={mockCourse.title}
              className="w-full h-full object-cover opacity-80"
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <button className="w-20 h-20 bg-white/90 rounded-full flex items-center justify-center hover:scale-110 transition-transform shadow-xl">
                <Play className="w-8 h-8 text-indigo-600 ml-1" />
              </button>
            </div>
            <div className="absolute top-4 left-4">
              <span className="px-3 py-1 bg-amber-500 text-white rounded-full text-sm font-medium">
                {mockCourse.level}
              </span>
            </div>
          </div>

          {/* Right - Course Info */}
          <div className="p-8">
            <div className="mb-4">
              <span className="text-sm text-indigo-600 font-medium">{mockCourse.category}</span>
            </div>
            
            <h1 className="text-3xl font-bold text-gray-900 mb-4">{mockCourse.title}</h1>
            
            <p className="text-gray-600 mb-6">{mockCourse.description}</p>
            
            <div className="flex items-center gap-6 mb-6">
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                <span className="font-semibold">{mockCourse.rating}</span>
                <span className="text-gray-600 text-sm">(523 reviews)</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <Users className="w-5 h-5" />
                <span>{mockCourse.students} students</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <Clock className="w-5 h-5" />
                <span>{mockCourse.duration}</span>
              </div>
            </div>
            
            <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-200">
              <img
                src={mockCourse.instructor.avatar}
                alt={mockCourse.instructor.name}
                className="w-12 h-12 rounded-full object-cover"
              />
              <div>
                <p className="font-medium text-gray-900">{mockCourse.instructor.name}</p>
                <p className="text-sm text-gray-600">{mockCourse.instructor.title}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <span className="text-3xl font-bold text-indigo-600">${mockCourse.price}</span>
              <button className="flex-1 px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-medium">
                Enroll Now
              </button>
              <button className="px-6 py-3 border-2 border-gray-200 rounded-xl hover:bg-gray-50 transition-colors font-medium">
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Course Content */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* Left - Curriculum */}
        <div className="md:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Course Curriculum</h2>
          <div className="space-y-3">
            {mockCourse.curriculum.map((lesson) => (
              <div
                key={lesson.id}
                className="flex items-center justify-between p-4 rounded-xl border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50/50 transition-all group cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                    lesson.completed ? 'bg-green-100' : 'bg-gray-100'
                  }`}>
                    {lesson.completed ? (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    ) : (
                      <Play className="w-4 h-4 text-gray-600" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 group-hover:text-indigo-600 transition-colors">
                      {lesson.title}
                    </p>
                    <p className="text-sm text-gray-600">{lesson.duration}</p>
                  </div>
                </div>
                {lesson.completed && (
                  <span className="text-sm text-green-600 font-medium">Completed</span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right - Description & Instructor */}
        <div className="space-y-6">
          {/* About */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 mb-4">About This Course</h2>
            <div className="text-sm text-gray-600 whitespace-pre-line">
              {mockCourse.fullDescription}
            </div>
          </div>

          {/* Instructor */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Instructor</h2>
            <div className="flex items-start gap-4">
              <img
                src={mockCourse.instructor.avatar}
                alt={mockCourse.instructor.name}
                className="w-16 h-16 rounded-full object-cover"
              />
              <div className="flex-1">
                <p className="font-semibold text-gray-900">{mockCourse.instructor.name}</p>
                <p className="text-sm text-gray-600 mb-2">{mockCourse.instructor.title}</p>
                <p className="text-sm text-gray-600">{mockCourse.instructor.bio}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
