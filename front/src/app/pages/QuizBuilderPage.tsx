import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router';
import { useKeycloak } from '@react-keycloak/web';
import { ArrowLeft, Plus, X, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { quizService, type QuizQuestionType, type QuizStatus } from '../services/quizService';

interface Answer {
  id: string;
  content: string;
  isCorrect: boolean;
}

interface Question {
  id: string;
  content: string;
  type: QuizQuestionType;
  answers: Answer[];
}

type QuizFormData = {
  title: string;
  description: string;
  duration: string;
  passingScore: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  category: string;
  status: QuizStatus;
};

const initialQuizData: QuizFormData = {
  title: '',
  description: '',
  duration: '',
  passingScore: '70',
  difficulty: 'Beginner',
  category: 'Programming',
  status: 'draft',
};

export function QuizBuilderPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { keycloak, initialized } = useKeycloak();
  const isEdit = Boolean(id);

  const [quizData, setQuizData] = useState<QuizFormData>(initialQuizData);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isEdit || !id || !initialized) {
      return;
    }

    let isMounted = true;

    const loadQuiz = async () => {
      setIsLoading(true);
      try {
        let accessToken = keycloak.token;
        if (keycloak.authenticated) {
          await keycloak.updateToken(30).catch(() => undefined);
          accessToken = keycloak.token ?? accessToken;
        }

        const quiz = await quizService.getById(id, accessToken);
        if (!quiz) {
          toast.error('Quiz not found.');
          navigate('/quiz');
          return;
        }

        if (!isMounted) {
          return;
        }

        setQuizData({
          title: quiz.title,
          description: quiz.description,
          duration: quiz.duration,
          passingScore: String(quiz.passingScore),
          difficulty: quiz.difficulty,
          category: quiz.category || 'Programming',
          status: quiz.status,
        });

        setQuestions(
          quiz.questions.map((question) => ({
            id: question.id,
            content: question.content,
            type: question.type,
            answers: question.answers.map((answer) => ({
              id: answer.id,
              content: answer.content,
              isCorrect: answer.isCorrect,
            })),
          })),
        );
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Unable to load quiz.';
        toast.error(`Failed to load quiz: ${message}`);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    void loadQuiz();

    return () => {
      isMounted = false;
    };
  }, [id, isEdit, initialized, keycloak, navigate]);

  const addQuestion = () => {
    const baseId = Date.now().toString();
    const newQuestion: Question = {
      id: baseId,
      content: '',
      type: 'single',
      answers: [
        { id: `${baseId}-1`, content: '', isCorrect: false },
        { id: `${baseId}-2`, content: '', isCorrect: false },
      ],
    };
    setQuestions((currentQuestions) => [...currentQuestions, newQuestion]);
  };

  const removeQuestion = (questionId: string) => {
    setQuestions((currentQuestions) => currentQuestions.filter((question) => question.id !== questionId));
  };

  const updateQuestion = (questionId: string, field: keyof Question, value: unknown) => {
    setQuestions((currentQuestions) =>
      currentQuestions.map((question) => {
        if (question.id !== questionId) {
          return question;
        }

        if (field === 'type') {
          return { ...question, type: value as QuizQuestionType };
        }

        if (field === 'content') {
          return { ...question, content: String(value ?? '') };
        }

        return question;
      }),
    );
  };

  const addAnswer = (questionId: string) => {
    setQuestions((currentQuestions) =>
      currentQuestions.map((question) => {
        if (question.id !== questionId) {
          return question;
        }

        const answerId = `${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        return {
          ...question,
          answers: [...question.answers, { id: answerId, content: '', isCorrect: false }],
        };
      }),
    );
  };

  const removeAnswer = (questionId: string, answerId: string) => {
    setQuestions((currentQuestions) =>
      currentQuestions.map((question) => {
        if (question.id !== questionId) {
          return question;
        }

        return {
          ...question,
          answers: question.answers.filter((answer) => answer.id !== answerId),
        };
      }),
    );
  };

  const updateAnswer = (questionId: string, answerId: string, field: keyof Answer, value: unknown) => {
    setQuestions((currentQuestions) =>
      currentQuestions.map((question) => {
        if (question.id !== questionId) {
          return question;
        }

        if (field === 'isCorrect' && question.type === 'single' && value === true) {
          return {
            ...question,
            answers: question.answers.map((answer) => ({
              ...answer,
              isCorrect: answer.id === answerId,
            })),
          };
        }

        return {
          ...question,
          answers: question.answers.map((answer) => {
            if (answer.id !== answerId) {
              return answer;
            }

            if (field === 'content') {
              return { ...answer, content: String(value ?? '') };
            }

            if (field === 'isCorrect') {
              return { ...answer, isCorrect: Boolean(value) };
            }

            return answer;
          }),
        };
      }),
    );
  };

  const validateQuiz = (): boolean => {
    if (questions.length === 0) {
      toast.error('Add at least one question before saving the quiz.');
      return false;
    }

    for (const question of questions) {
      if (!question.content.trim()) {
        toast.error('Every question must have content.');
        return false;
      }

      if (question.type !== 'text') {
        if (question.answers.length < 2) {
          toast.error('Each choice question must have at least two answers.');
          return false;
        }

        const hasCorrectAnswer = question.answers.some((answer) => answer.isCorrect);
        if (!hasCorrectAnswer) {
          toast.error('Each choice question must have at least one correct answer.');
          return false;
        }

        const hasEmptyAnswer = question.answers.some((answer) => !answer.content.trim());
        if (hasEmptyAnswer) {
          toast.error('Answer content cannot be empty.');
          return false;
        }
      }
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateQuiz()) {
      return;
    }

    setIsSubmitting(true);

    try {
      let accessToken = keycloak.token;
      if (keycloak.authenticated) {
        await keycloak.updateToken(30).catch(() => undefined);
        accessToken = keycloak.token ?? accessToken;
      }

      const payload = {
        title: quizData.title.trim(),
        description: quizData.description.trim(),
        duration: quizData.duration.trim(),
        passingScore: Number.parseInt(quizData.passingScore || '70', 10),
        difficulty: quizData.difficulty,
        category: quizData.category.trim(),
        status: quizData.status,
        questions: questions.map((question) => ({
          id: question.id,
          content: question.content.trim(),
          type: question.type,
          answers:
            question.type === 'text'
              ? []
              : question.answers.map((answer) => ({
                  id: answer.id,
                  content: answer.content.trim(),
                  isCorrect: answer.isCorrect,
                })),
        })),
      };

      if (isEdit && id) {
        await quizService.update(id, payload, accessToken);
        toast.success('Quiz updated successfully!');
      } else {
        await quizService.create({ ...payload, participants: 0 }, accessToken);
        toast.success('Quiz created successfully!');
      }

      setTimeout(() => navigate('/quiz'), 500);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to save quiz.';
      toast.error(`Quiz save failed: ${message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto bg-white rounded-2xl p-8 shadow-sm border border-gray-200 text-center text-gray-600">
        Loading quiz data...
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <Link
        to="/quiz"
        className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        Back to Quizzes
      </Link>

      <div>
        <h1 className="text-3xl font-bold text-gray-900">{isEdit ? 'Edit Quiz' : 'Create New Quiz'}</h1>
        <p className="text-gray-600 mt-1">Build an engaging quiz for your students</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Quiz Information</h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Quiz Title *</label>
              <input
                type="text"
                required
                value={quizData.title}
                onChange={(e) => setQuizData({ ...quizData, title: e.target.value })}
                placeholder="e.g., JavaScript Fundamentals"
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Description *</label>
              <textarea
                required
                value={quizData.description}
                onChange={(e) => setQuizData({ ...quizData, description: e.target.value })}
                rows={3}
                placeholder="Brief description of what this quiz covers..."
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
              />
            </div>

            <div className="grid md:grid-cols-5 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Duration *</label>
                <input
                  type="text"
                  required
                  value={quizData.duration}
                  onChange={(e) => setQuizData({ ...quizData, duration: e.target.value })}
                  placeholder="20 min"
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Pass Score (%) *</label>
                <input
                  type="number"
                  required
                  min="0"
                  max="100"
                  value={quizData.passingScore}
                  onChange={(e) => setQuizData({ ...quizData, passingScore: e.target.value })}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Difficulty *</label>
                <select
                  required
                  value={quizData.difficulty}
                  onChange={(e) =>
                    setQuizData({
                      ...quizData,
                      difficulty: e.target.value as QuizFormData['difficulty'],
                    })
                  }
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                  <option>Beginner</option>
                  <option>Intermediate</option>
                  <option>Advanced</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Category *</label>
                <select
                  required
                  value={quizData.category}
                  onChange={(e) => setQuizData({ ...quizData, category: e.target.value })}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                  <option>Programming</option>
                  <option>Web Development</option>
                  <option>Design</option>
                  <option>Data Science</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Status *</label>
                <select
                  required
                  value={quizData.status}
                  onChange={(e) =>
                    setQuizData({
                      ...quizData,
                      status: e.target.value as QuizStatus,
                    })
                  }
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Questions</h2>
            <button
              type="button"
              onClick={addQuestion}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors text-sm"
            >
              <Plus className="w-4 h-4" />
              Add Question
            </button>
          </div>

          {questions.length === 0 && (
            <div className="bg-gray-50 rounded-2xl p-12 text-center border-2 border-dashed border-gray-300">
              <p className="text-gray-600">No questions yet. Click "Add Question" to get started.</p>
            </div>
          )}

          {questions.map((question, qIndex) => (
            <div key={question.id} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-start justify-between mb-4">
                <h3 className="text-md font-semibold text-gray-900">Question {qIndex + 1}</h3>
                <button
                  type="button"
                  onClick={() => removeQuestion(question.id)}
                  className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-5 h-5 text-red-600" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Question Text *</label>
                  <input
                    type="text"
                    required
                    value={question.content}
                    onChange={(e) => updateQuestion(question.id, 'content', e.target.value)}
                    placeholder="Enter your question..."
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Question Type *</label>
                  <select
                    required
                    value={question.type}
                    onChange={(e) => updateQuestion(question.id, 'type', e.target.value as QuizQuestionType)}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  >
                    <option value="single">Single Choice</option>
                    <option value="multiple">Multiple Choice</option>
                    <option value="text">Text Answer</option>
                  </select>
                </div>

                {question.type !== 'text' && (
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <label className="block text-sm font-medium text-gray-700">Answers *</label>
                      <button
                        type="button"
                        onClick={() => addAnswer(question.id)}
                        className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
                      >
                        + Add Answer
                      </button>
                    </div>
                    <div className="space-y-2">
                      {question.answers.map((answer) => (
                        <div key={answer.id} className="flex items-center gap-3">
                          <input
                            type={question.type === 'single' ? 'radio' : 'checkbox'}
                            name={`question-${question.id}`}
                            checked={answer.isCorrect}
                            onChange={(e) => updateAnswer(question.id, answer.id, 'isCorrect', e.target.checked)}
                            className="w-5 h-5 text-indigo-600 focus:ring-indigo-500"
                          />
                          <input
                            type="text"
                            required
                            value={answer.content}
                            onChange={(e) => updateAnswer(question.id, answer.id, 'content', e.target.value)}
                            placeholder="Answer option..."
                            className="flex-1 px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                          />
                          <button
                            type="button"
                            onClick={() => removeAnswer(question.id, answer.id)}
                            className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <X className="w-4 h-4 text-red-600" />
                          </button>
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      {question.type === 'single' ? 'Select one correct answer' : 'Select all correct answers'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-end gap-4">
          <Link
            to="/quiz"
            className="px-6 py-2.5 border-2 border-gray-200 rounded-xl hover:bg-gray-50 transition-colors font-medium"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-medium disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Saving...' : isEdit ? 'Update Quiz' : 'Create Quiz'}
          </button>
        </div>
      </form>
    </div>
  );
}
