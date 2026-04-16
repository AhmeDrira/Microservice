import { useCallback, useEffect, useMemo, useState } from 'react';
import { useKeycloak } from '@react-keycloak/web';
import { BookOpen, Clock, DollarSign, Mail, Pencil, Plus, Search, Trash2, UserRound } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog';
import { createCourse, deleteCourse, fetchCoursesWithInstructor, updateCourse, type CourseResponse } from '../../services/courseService';
import { useAuth } from '../../context/AuthContext';

type CreateCourseFormData = {
  title: string;
  description: string;
  price: string;
  duration: string;
};

const initialFormData: CreateCourseFormData = {
  title: '',
  description: '',
  price: '',
  duration: '',
};

export function AdminCoursesPage() {
  const { keycloak, initialized } = useKeycloak();
  const { user } = useAuth();
  const [courses, setCourses] = useState<CourseResponse[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoadingCourses, setIsLoadingCourses] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState<CreateCourseFormData>(initialFormData);
  const [editingCourseId, setEditingCourseId] = useState<number | string | null>(null);
  const isAdmin = user?.role === 'admin';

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

  const handleAddCourse = () => {
    setEditingCourseId(null);
    setFormData(initialFormData);
    setIsDialogOpen(true);
  };

  const handleEditCourse = (course: CourseResponse) => {
    setEditingCourseId(course.id);
    setFormData({
      title: course.title,
      description: course.description,
      price: String(course.price),
      duration: course.duration,
    });
    setIsDialogOpen(true);
  };

  const handleDeleteCourse = async (course: CourseResponse) => {
    if (!isAdmin) {
      return;
    }

    const confirmed = window.confirm('Are you sure you want to delete this course?');
    if (!confirmed) {
      return;
    }

    try {
      await keycloak.updateToken(30).catch(() => undefined);
      await deleteCourse(course.id, keycloak.token);
      toast.success('Course deleted successfully.');
      await loadCourses();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unable to delete course.';
      toast.error(`Course deletion failed: ${errorMessage}`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!keycloak.authenticated) {
      toast.error('You must be authenticated to manage courses.');
      return;
    }

    const instructorId = keycloak.tokenParsed?.sub;
    if (!instructorId) {
      toast.error('Instructor ID (sub) is missing from your Keycloak token.');
      return;
    }

    const parsedPrice = Number.parseFloat(formData.price);
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      toast.error('Price must be a valid number greater than or equal to 0.');
      return;
    }

    setIsSubmitting(true);

    try {
      await keycloak.updateToken(30).catch(() => undefined);

      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        price: parsedPrice,
        duration: formData.duration.trim(),
        instructorId,
      };

      if (editingCourseId !== null) {
        await updateCourse(editingCourseId, payload, keycloak.token);
        toast.success('Course updated successfully.');
      } else {
        await createCourse(payload, keycloak.token);
        toast.success('Course created successfully.');
      }

      setIsDialogOpen(false);
      setEditingCourseId(null);
      setFormData(initialFormData);
      await loadCourses();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unable to save course.';
      toast.error(`Course save failed: ${errorMessage}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Course Management</h1>
          <p className="text-gray-600 mt-2">Manage all courses on the platform</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleAddCourse} className="bg-[#4F46E5] hover:bg-[#4338CA]">
              <Plus className="w-4 h-4 mr-2" />
              Add Course
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
            <form onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle>{editingCourseId !== null ? 'Edit Course' : 'Add New Course'}</DialogTitle>
                <DialogDescription>
                  {editingCourseId !== null
                    ? 'Update course details. Instructor ID is set automatically from your Keycloak token.'
                    : 'Create a new course. Instructor ID is set automatically from your Keycloak token.'}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Course Title</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g., React Advanced Patterns"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Describe what students will learn..."
                    rows={4}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="price">Price ($)</Label>
                  <Input
                    id="price"
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    placeholder="0.00"
                    step="0.01"
                    min="0"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="duration">Duration</Label>
                  <Input
                    id="duration"
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                    placeholder="e.g., 8 weeks"
                    required
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-[#4F46E5] hover:bg-[#4338CA]" disabled={isSubmitting}>
                  {isSubmitting ? (editingCourseId !== null ? 'Updating...' : 'Creating...') : editingCourseId !== null ? 'Update' : 'Create'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>All Courses</CardTitle>
              <CardDescription>Create courses and review the live catalog from Course Service</CardDescription>
            </div>
            <div className="relative w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search courses..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Course Grid */}
      {isLoadingCourses ? (
        <Card className="border-0 shadow-sm">
          <CardContent className="p-8 text-center text-gray-600">Loading courses...</CardContent>
        </Card>
      ) : filteredCourses.length === 0 ? (
        <Card className="border-0 shadow-sm">
          <CardContent className="p-8 text-center text-gray-600">No courses found.</CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course) => (
            <Card key={String(course.id)} className="border-0 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#4F46E5] to-[#06B6D4] flex items-center justify-center mb-4">
                  <BookOpen className="w-6 h-6 text-white" />
                </div>

                <h3 className="font-bold text-lg text-gray-900 mb-2">{course.title}</h3>
                <p className="text-sm text-gray-600 mb-4 line-clamp-3">{course.description}</p>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <UserRound className="w-4 h-4" />
                    <span>{course.instructorName || 'Unknown instructor'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Mail className="w-4 h-4" />
                    <span>{course.instructorEmail || 'No instructor email'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Clock className="w-4 h-4" />
                    <span>{course.duration}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <DollarSign className="w-4 h-4" />
                    <span>${Number(course.price).toFixed(2)}</span>
                  </div>
                </div>

                {isAdmin && (
                  <div className="flex items-center justify-end gap-2 mt-5 pt-4 border-t border-gray-100">
                    <Button variant="outline" size="sm" onClick={() => handleEditCourse(course)}>
                      <Pencil className="w-4 h-4 mr-2" />
                      Edit
                    </Button>
                    <Button variant="destructive" size="sm" onClick={() => void handleDeleteCourse(course)}>
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}