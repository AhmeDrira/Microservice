import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { Brain, Clock, Users, Target, Plus, Eye, Edit, Trash2 } from 'lucide-react';
import { useKeycloak } from '@react-keycloak/web';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Card, CardContent } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../../components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../../components/ui/alert-dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { toast } from 'sonner';
import { motion } from 'motion/react';
import { quizService, type QuizDifficulty, type QuizListItem, type QuizStatus } from '../../services/quizService';

const difficultyColors: Record<QuizDifficulty, string> = {
  Beginner: 'bg-green-100 text-green-700',
  Intermediate: 'bg-amber-100 text-amber-700',
  Advanced: 'bg-red-100 text-red-700',
};

const statusColors: Record<QuizStatus, string> = {
  draft: 'bg-gray-100 text-gray-700',
  published: 'bg-green-100 text-green-700',
  archived: 'bg-red-100 text-red-700',
};

type QuizFormData = {
  title: string;
  description: string;
  duration: string;
  difficulty: QuizDifficulty;
  category: string;
  passingScore: number;
  status: QuizStatus;
};

const defaultFormData: QuizFormData = {
  title: '',
  description: '',
  duration: '',
  difficulty: 'Beginner',
  category: '',
  passingScore: 70,
  status: 'draft',
};

export function AdminQuizPage() {
  const { keycloak, initialized } = useKeycloak();
  const [quizzes, setQuizzes] = useState<QuizListItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedQuiz, setSelectedQuiz] = useState<QuizListItem | null>(null);
  const [viewQuiz, setViewQuiz] = useState<QuizListItem | null>(null);
  const [formData, setFormData] = useState<QuizFormData>(defaultFormData);

  const loadQuizzes = useCallback(async () => {
    setIsLoading(true);

    try {
      let accessToken = keycloak.token;
      if (keycloak.authenticated) {
        await keycloak.updateToken(30).catch(() => undefined);
        accessToken = keycloak.token ?? accessToken;
      }

      const data = await quizService.list(accessToken);
      setQuizzes(data);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to load quizzes.';
      toast.error(`Failed to load quizzes: ${message}`);
    } finally {
      setIsLoading(false);
    }
  }, [keycloak]);

  useEffect(() => {
    if (!initialized) {
      return;
    }

    void loadQuizzes();
  }, [initialized, loadQuizzes]);

  const totalParticipants = useMemo(
    () => quizzes.reduce((sum, quiz) => sum + quiz.participants, 0),
    [quizzes],
  );

  const publishedCount = useMemo(
    () => quizzes.filter((quiz) => quiz.status === 'published').length,
    [quizzes],
  );

  const draftCount = useMemo(
    () => quizzes.filter((quiz) => quiz.status === 'draft').length,
    [quizzes],
  );

  const openCreateDialog = () => {
    setSelectedQuiz(null);
    setFormData(defaultFormData);
    setIsDialogOpen(true);
  };

  const openEditDialog = (quiz: QuizListItem) => {
    setSelectedQuiz(quiz);
    setFormData({
      title: quiz.title,
      description: quiz.description,
      duration: quiz.duration,
      difficulty: quiz.difficulty,
      category: quiz.category,
      passingScore: quiz.passingScore,
      status: quiz.status,
    });
    setIsDialogOpen(true);
  };

  const openDeleteDialog = (quiz: QuizListItem) => {
    setSelectedQuiz(quiz);
    setDeleteDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      let accessToken = keycloak.token;
      if (keycloak.authenticated) {
        await keycloak.updateToken(30).catch(() => undefined);
        accessToken = keycloak.token ?? accessToken;
      }

      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        duration: formData.duration.trim(),
        difficulty: formData.difficulty,
        category: formData.category.trim(),
        passingScore: Math.max(0, Math.min(100, formData.passingScore)),
        status: formData.status,
      };

      if (selectedQuiz) {
        await quizService.update(selectedQuiz.id, payload, accessToken);
        toast.success('Quiz updated successfully');
      } else {
        await quizService.create({ ...payload, participants: 0, questions: [] }, accessToken);
        toast.success('Quiz created successfully');
      }

      setIsDialogOpen(false);
      await loadQuizzes();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to save quiz.';
      toast.error(`Quiz save failed: ${message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!selectedQuiz) {
      return;
    }

    try {
      let accessToken = keycloak.token;
      if (keycloak.authenticated) {
        await keycloak.updateToken(30).catch(() => undefined);
        accessToken = keycloak.token ?? accessToken;
      }

      await quizService.delete(selectedQuiz.id, accessToken);
      toast.success('Quiz deleted successfully');
      setDeleteDialogOpen(false);
      setSelectedQuiz(null);
      await loadQuizzes();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to delete quiz.';
      toast.error(`Quiz deletion failed: ${message}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quiz Management</h1>
          <p className="text-gray-600 mt-2">Manage all quizzes on the platform</p>
        </div>

        <div className="flex items-center gap-3">
          <Link to="/quiz/new">
            <Button variant="outline">
              <Edit className="w-4 h-4 mr-2" />
              Builder
            </Button>
          </Link>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={openCreateDialog} className="bg-[#4F46E5] hover:bg-[#4338CA]">
                <Plus className="w-4 h-4 mr-2" />
                Add Quiz
              </Button>
            </DialogTrigger>

            <DialogContent className="sm:max-w-[600px]">
              <form onSubmit={handleSubmit}>
                <DialogHeader>
                  <DialogTitle>{selectedQuiz ? 'Edit Quiz' : 'Create New Quiz'}</DialogTitle>
                  <DialogDescription>
                    {selectedQuiz ? 'Update quiz metadata below.' : 'Fill in details to create a new quiz.'}
                  </DialogDescription>
                </DialogHeader>

                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="title">Quiz Title</Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      required
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      rows={3}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="duration">Duration</Label>
                      <Input
                        id="duration"
                        value={formData.duration}
                        onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                        placeholder="e.g., 30 min"
                        required
                      />
                    </div>

                    <div className="grid gap-2">
                      <Label htmlFor="passingScore">Passing Score (%)</Label>
                      <Input
                        id="passingScore"
                        type="number"
                        min="0"
                        max="100"
                        value={formData.passingScore}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            passingScore: Number.parseInt(e.target.value || '0', 10),
                          })
                        }
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="difficulty">Difficulty</Label>
                      <Select
                        value={formData.difficulty}
                        onValueChange={(value) =>
                          setFormData({
                            ...formData,
                            difficulty: value as QuizDifficulty,
                          })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Beginner">Beginner</SelectItem>
                          <SelectItem value="Intermediate">Intermediate</SelectItem>
                          <SelectItem value="Advanced">Advanced</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="grid gap-2">
                      <Label htmlFor="category">Category</Label>
                      <Input
                        id="category"
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="status">Status</Label>
                    <Select
                      value={formData.status}
                      onValueChange={(value) =>
                        setFormData({
                          ...formData,
                          status: value as QuizStatus,
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="draft">Draft</SelectItem>
                        <SelectItem value="published">Published</SelectItem>
                        <SelectItem value="archived">Archived</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" className="bg-[#4F46E5] hover:bg-[#4338CA]" disabled={isSubmitting}>
                    {isSubmitting ? 'Saving...' : selectedQuiz ? 'Update Quiz' : 'Create Quiz'}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-[#EEF2FF] rounded-xl flex items-center justify-center">
                <Target className="w-6 h-6 text-indigo-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{quizzes.length}</p>
                <p className="text-sm text-gray-600">Total Quizzes</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <Brain className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{publishedCount}</p>
                <p className="text-sm text-gray-600">Published</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center">
                <Clock className="w-6 h-6 text-gray-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{draftCount}</p>
                <p className="text-sm text-gray-600">Drafts</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-cyan-100 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6 text-cyan-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{totalParticipants}</p>
                <p className="text-sm text-gray-600">Total Participants</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {isLoading ? (
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200 text-center text-gray-600">
          Loading quizzes...
        </div>
      ) : quizzes.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200 text-center text-gray-600">
          No quizzes yet. Create your first quiz.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {quizzes.map((quiz, index) => (
            <motion.div
              key={quiz.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge className={difficultyColors[quiz.difficulty]}>{quiz.difficulty}</Badge>
                        <Badge className={statusColors[quiz.status]}>{quiz.status}</Badge>
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">{quiz.title}</h3>
                      <p className="text-sm text-gray-600 mb-3">{quiz.description}</p>
                      <p className="text-xs text-gray-500">{quiz.category}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-6 mb-4 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <Target className="w-4 h-4" />
                      {quiz.questions} questions
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      {quiz.duration || 'N/A'}
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4" />
                      {quiz.participants}
                    </div>
                  </div>

                  <div className="mb-4">
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="text-gray-600">Passing Score</span>
                      <span className="font-medium text-[#4F46E5]">{quiz.passingScore}%</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" className="flex-1" onClick={() => setViewQuiz(quiz)}>
                      <Eye className="w-4 h-4 mr-1" />
                      View
                    </Button>

                    <Link to={`/quiz/${quiz.id}/edit`} className="flex-1">
                      <Button variant="outline" size="sm" className="w-full" onClick={() => undefined}>
                        <Edit className="w-4 h-4 mr-1" />
                        Builder
                      </Button>
                    </Link>

                    <Button variant="outline" size="sm" className="flex-1" onClick={() => openEditDialog(quiz)}>
                      <Edit className="w-4 h-4 mr-1" />
                      Edit
                    </Button>

                    <Button variant="outline" size="sm" onClick={() => openDeleteDialog(quiz)}>
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      <Dialog open={viewQuiz !== null} onOpenChange={() => setViewQuiz(null)}>
        <DialogContent className="sm:max-w-[600px]">
          {viewQuiz && (
            <>
              <DialogHeader>
                <DialogTitle>{viewQuiz.title}</DialogTitle>
                <DialogDescription>{viewQuiz.category}</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">Description</h4>
                  <p className="text-gray-600">{viewQuiz.description}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-semibold mb-2">Quiz Details</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Questions:</span>
                        <span className="font-medium">{viewQuiz.questions}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Duration:</span>
                        <span className="font-medium">{viewQuiz.duration || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Difficulty:</span>
                        <Badge className={difficultyColors[viewQuiz.difficulty]}>{viewQuiz.difficulty}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Passing Score:</span>
                        <span className="font-medium text-[#4F46E5]">{viewQuiz.passingScore}%</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">Statistics</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Participants:</span>
                        <span className="font-medium">{viewQuiz.participants}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Status:</span>
                        <Badge className={statusColors[viewQuiz.status]}>{viewQuiz.status}</Badge>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the quiz "{selectedQuiz?.title}". This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => void confirmDelete()} className="bg-red-600 hover:bg-red-700">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
