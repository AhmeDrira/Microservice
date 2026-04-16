import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Clock, Users, Target, Play, Edit, Plus } from 'lucide-react';
import { motion } from 'motion/react';
import { useKeycloak } from '@react-keycloak/web';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { quizService, type QuizDifficulty, type QuizListItem, type QuizStats } from '../services/quizService';

const difficultyColors: Record<QuizDifficulty, string> = {
  Beginner: 'bg-green-100 text-green-700',
  Intermediate: 'bg-amber-100 text-amber-700',
  Advanced: 'bg-red-100 text-red-700',
};

const defaultStats: QuizStats = {
  totalQuizzes: 0,
  totalParticipants: 0,
  averageScore: 0,
  passRate: 0,
};

function formatCompactNumber(value: number): string {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1)}M`;
  }

  if (value >= 1000) {
    return `${(value / 1000).toFixed(1)}k`;
  }

  return String(value);
}

function formatPercent(value: number): string {
  return `${Math.round(value)}%`;
}

export function QuizPage() {
  const { user } = useAuth();
  const { keycloak, initialized } = useKeycloak();
  const [quizzes, setQuizzes] = useState<QuizListItem[]>([]);
  const [stats, setStats] = useState<QuizStats>(defaultStats);
  const [isLoading, setIsLoading] = useState(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);

    try {
      let accessToken = keycloak.token;
      if (keycloak.authenticated) {
        await keycloak.updateToken(30).catch(() => undefined);
        accessToken = keycloak.token ?? accessToken;
      }

      const [fetchedQuizzes, fetchedStats] = await Promise.all([
        quizService.list(accessToken),
        quizService.getStats(accessToken),
      ]);

      setQuizzes(fetchedQuizzes);
      setStats(fetchedStats);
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

    void loadData();
  }, [initialized, loadData]);

  const isAdmin = user?.role === 'admin';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quizzes</h1>
          <p className="text-gray-600 mt-1">
            {isAdmin
              ? 'Manage all quizzes on the platform'
              : 'Test your knowledge and track your progress'}
          </p>
        </div>

        {isAdmin && (
          <Link
            to="/quiz/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-medium"
          >
            <Plus className="w-4 h-4" />
            Create Quiz
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-[#EEF2FF] rounded-xl flex items-center justify-center">
              <Target className="w-6 h-6 text-indigo-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.totalQuizzes}</p>
              <p className="text-sm text-gray-600">Total Quizzes</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-cyan-100 rounded-xl flex items-center justify-center">
              <Users className="w-6 h-6 text-cyan-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{formatCompactNumber(stats.totalParticipants)}</p>
              <p className="text-sm text-gray-600">Participants</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
              <Clock className="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{formatPercent(stats.averageScore)}</p>
              <p className="text-sm text-gray-600">Avg. Score</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <Target className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{formatPercent(stats.passRate)}</p>
              <p className="text-sm text-gray-600">Pass Rate</p>
            </div>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200 text-center text-gray-600">
          Loading quizzes...
        </div>
      ) : quizzes.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200 text-center text-gray-600">
          No quizzes available right now.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {quizzes.map((quiz, index) => (
            <motion.div
              key={quiz.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200 hover:shadow-lg transition-all"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${difficultyColors[quiz.difficulty]}`}>
                      {quiz.difficulty}
                    </span>
                    <span className="text-sm text-gray-500">{quiz.category}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{quiz.title}</h3>
                  <p className="text-sm text-gray-600">{quiz.description}</p>
                </div>

                {isAdmin && (
                  <Link
                    to={`/quiz/${quiz.id}/edit`}
                    className="p-2 hover:bg-gray-50 rounded-lg transition-colors"
                  >
                    <Edit className="w-5 h-5 text-gray-600" />
                  </Link>
                )}
              </div>

              <div className="flex items-center gap-6 mb-6 text-sm text-gray-600">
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
                  {quiz.participants} taken
                </div>
              </div>

              <div className="flex items-center gap-3">
                {!isAdmin ? (
                  <Link
                    to={`/quiz/${quiz.id}/play`}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-medium"
                  >
                    <Play className="w-5 h-5" />
                    Start Quiz
                  </Link>
                ) : (
                  <Link
                    to={`/quiz/${quiz.id}/edit`}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-100 text-gray-800 rounded-xl hover:bg-gray-200 transition-colors font-medium"
                  >
                    <Edit className="w-5 h-5" />
                    Manage Quiz
                  </Link>
                )}
                <div className="text-center px-4">
                  <p className="text-sm text-gray-600">Pass Score</p>
                  <p className="text-lg font-bold text-indigo-600">{quiz.passingScore}%</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
