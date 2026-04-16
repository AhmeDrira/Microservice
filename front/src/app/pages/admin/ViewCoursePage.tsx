import { useParams, useNavigate } from 'react-router';
import { ArrowLeft, Clock, Users, BarChart3, BookOpen, DollarSign, Star } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Card, CardContent } from '../../components/ui/card';

// Mock course data
const mockCourse = {
  id: '1',
  title: 'Complete Web Development Bootcamp 2026',
  description: 'Master web development from scratch with this comprehensive bootcamp. Learn HTML, CSS, JavaScript, React, Node.js, and more. Build real-world projects and launch your career as a web developer.',
  fullDescription: `This comprehensive web development bootcamp covers everything you need to know to become a professional web developer. 

Starting with the fundamentals of HTML, CSS, and JavaScript, you'll progressively build your skills through hands-on projects and real-world examples. 

The course includes:
• Modern HTML5 and CSS3
• JavaScript ES6+ and beyond
• React.js and state management
• Node.js and Express
• Database design with MongoDB
• RESTful API development
• Authentication and security
• Deployment and DevOps basics

By the end of this course, you'll have built multiple portfolio-worthy projects and be ready to start your career as a web developer.`,
  duration: '12 weeks',
  price: 299,
  enrolled: 1247,
  rating: 4.8,
  reviews: 892,
  thumbnail: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800',
  status: 'published',
  category: 'Web Development',
  createdAt: '2026-01-15',
  updatedAt: '2026-04-08',
  lessons: 156,
  totalHours: 48,
  language: 'English',
  subtitles: ['English', 'Spanish', 'French'],
  learningOutcomes: [
    'Build modern, responsive websites from scratch',
    'Master React.js for building dynamic user interfaces',
    'Develop full-stack applications with Node.js and Express',
    'Work with databases and API development',
    'Deploy applications to production',
    'Follow industry best practices and modern workflows',
  ],
  prerequisites: [
    'Basic computer skills',
    'No programming experience required',
    'Passion for learning',
  ],
  curriculum: [
    {
      module: 'Module 1: HTML & CSS Fundamentals',
      lessons: 24,
      duration: '8 hours',
    },
    {
      module: 'Module 2: JavaScript Essentials',
      lessons: 32,
      duration: '12 hours',
    },
    {
      module: 'Module 3: React.js Mastery',
      lessons: 28,
      duration: '10 hours',
    },
    {
      module: 'Module 4: Backend with Node.js',
      lessons: 36,
      duration: '14 hours',
    },
    {
      module: 'Module 5: Final Projects',
      lessons: 36,
      duration: '4 hours',
    },
  ],
};

const statusColors = {
  draft: 'bg-gray-100 text-gray-700',
  published: 'bg-green-100 text-green-700',
  archived: 'bg-red-100 text-red-700',
};

export function ViewCoursePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const course = mockCourse; // In real app, fetch by id

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Button
        variant="ghost"
        onClick={() => navigate('/admin/courses')}
        className="mb-4"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Courses
      </Button>

      {/* Hero Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="grid md:grid-cols-2 gap-8 p-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Badge className={statusColors[course.status as keyof typeof statusColors]}>
                {course.status}
              </Badge>
              <Badge variant="outline">{course.category}</Badge>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">{course.title}</h1>
            <p className="text-gray-600 mb-6">{course.description}</p>
            
            <div className="flex items-center gap-6 mb-6">
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                <span className="font-semibold">{course.rating}</span>
                <span className="text-gray-600">({course.reviews} reviews)</span>
              </div>
            </div>

            <div className="text-3xl font-bold text-[#4F46E5] mb-2">${course.price}</div>
          </div>

          <div className="aspect-video w-full overflow-hidden rounded-xl">
            <img
              src={course.thumbnail}
              alt={course.title}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Course Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-[#EEF2FF] rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6 text-indigo-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{course.enrolled.toLocaleString()}</p>
                <p className="text-sm text-gray-600">Students Enrolled</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-cyan-100 rounded-xl flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-cyan-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{course.lessons}</p>
                <p className="text-sm text-gray-600">Total Lessons</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                <Clock className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{course.totalHours}h</p>
                <p className="text-sm text-gray-600">Total Duration</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  ${(course.enrolled * course.price).toLocaleString()}
                </p>
                <p className="text-sm text-gray-600">Total Revenue</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* About */}
          <Card>
            <CardContent className="p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">About This Course</h2>
              <div className="prose prose-gray max-w-none">
                {course.fullDescription.split('\n').map((paragraph, index) => (
                  <p key={index} className="mb-3 text-gray-600">
                    {paragraph}
                  </p>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Learning Outcomes */}
          <Card>
            <CardContent className="p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">What You'll Learn</h2>
              <ul className="grid md:grid-cols-2 gap-3">
                {course.learningOutcomes.map((outcome, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <div className="w-5 h-5 rounded-full bg-[#EEF2FF] flex items-center justify-center flex-shrink-0 mt-0.5">
                      <div className="w-2 h-2 rounded-full bg-[#4F46E5]" />
                    </div>
                    <span className="text-gray-700">{outcome}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Curriculum */}
          <Card>
            <CardContent className="p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Course Curriculum</h2>
              <div className="space-y-3">
                {course.curriculum.map((item, index) => (
                  <div
                    key={index}
                    className="p-4 rounded-lg border border-gray-200 hover:border-[#4F46E5] transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-gray-900">{item.module}</h3>
                        <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                          <span>{item.lessons} lessons</span>
                          <span>•</span>
                          <span>{item.duration}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Course Info */}
          <Card>
            <CardContent className="p-6">
              <h3 className="font-bold text-gray-900 mb-4">Course Information</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Duration:</span>
                  <span className="font-medium">{course.duration}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Language:</span>
                  <span className="font-medium">{course.language}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Status:</span>
                  <Badge className={statusColors[course.status as keyof typeof statusColors]}>
                    {course.status}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Created:</span>
                  <span className="font-medium">{course.createdAt}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Updated:</span>
                  <span className="font-medium">{course.updatedAt}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Prerequisites */}
          <Card>
            <CardContent className="p-6">
              <h3 className="font-bold text-gray-900 mb-4">Prerequisites</h3>
              <ul className="space-y-2">
                {course.prerequisites.map((prereq, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#4F46E5] mt-1.5" />
                    <span className="text-gray-700">{prereq}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Subtitles */}
          <Card>
            <CardContent className="p-6">
              <h3 className="font-bold text-gray-900 mb-4">Available Subtitles</h3>
              <div className="flex flex-wrap gap-2">
                {course.subtitles.map((subtitle, index) => (
                  <Badge key={index} variant="outline">
                    {subtitle}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
