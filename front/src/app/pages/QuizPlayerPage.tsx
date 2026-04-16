import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import { useKeycloak } from '@react-keycloak/web';
import { ArrowLeft, ArrowRight, CheckCircle, XCircle, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';
import { quizService, type QuizDetails, type QuizSubmissionResult } from '../services/quizService';

function parseDurationMinutes(duration: string): number {
  const normalized = duration.trim().toLowerCase();
  const matched = normalized.match(/(\d+)/);
  if (!matched) {
    return 20;
  }

  const value = Number.parseInt(matched[1], 10);
  return Number.isFinite(value) && value > 0 ? value : 20;
}

export function QuizPlayerPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { keycloak, initialized } = useKeycloak();

  const [quiz, setQuiz] = useState<QuizDetails | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submissionResult, setSubmissionResult] = useState<QuizSubmissionResult | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);

  const loadQuiz = useCallback(async () => {
    if (!id) {
      return;
    }

    setIsLoading(true);

    try {
      let accessToken = keycloak.token;
      if (keycloak.authenticated) {
        await keycloak.updateToken(30).catch(() => undefined);
        accessToken = keycloak.token ?? accessToken;
      }

      const fetchedQuiz = await quizService.getById(id, accessToken);
      if (!fetchedQuiz) {
        toast.error('Quiz not found.');
        navigate('/quiz');
        return;
      }

      setQuiz(fetchedQuiz);
      setCurrentQuestion(0);
      setAnswers({});
      setIsSubmitted(false);
      setSubmissionResult(null);
      setTimeLeft(parseDurationMinutes(fetchedQuiz.duration) * 60);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to load quiz.';
      toast.error(`Failed to load quiz: ${message}`);
      navigate('/quiz');
    } finally {
      setIsLoading(false);
    }
  }, [id, keycloak, navigate]);

  useEffect(() => {
    if (!initialized || !id) {
      return;
    }

    void loadQuiz();
  }, [id, initialized, loadQuiz]);

  useEffect(() => {
    if (!quiz || isSubmitted || timeLeft <= 0) {
      return;
    }

    const timerId = window.setInterval(() => {
      setTimeLeft((current) => {
        if (current <= 1) {
          window.clearInterval(timerId);
          return 0;
        }
        return current - 1;
      });
    }, 1000);

    return () => {
      window.clearInterval(timerId);
    };
  }, [quiz, isSubmitted, timeLeft]);

  const question = useMemo(() => {
    if (!quiz || quiz.questions.length === 0) {
      return null;
    }

    return quiz.questions[currentQuestion] ?? null;
  }, [quiz, currentQuestion]);

  const progress = useMemo(() => {
    if (!quiz || quiz.questions.length === 0) {
      return 0;
    }

    return ((currentQuestion + 1) / quiz.questions.length) * 100;
  }, [quiz, currentQuestion]);

  const handleAnswerSelect = (questionId: string, answerId: string, type: 'single' | 'multiple') => {
    setAnswers((currentAnswers) => {
      const selectedForQuestion = currentAnswers[questionId] ?? [];

      if (type === 'single') {
        return {
          ...currentAnswers,
          [questionId]: [answerId],
        };
      }

      const alreadySelected = selectedForQuestion.includes(answerId);
      return {
        ...currentAnswers,
        [questionId]: alreadySelected
          ? selectedForQuestion.filter((idValue) => idValue !== answerId)
          : [...selectedForQuestion, answerId],
      };
    });
  };

  const handleNext = () => {
    if (!quiz) {
      return;
    }

    if (currentQuestion < quiz.questions.length - 1) {
      setCurrentQuestion((index) => index + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion((index) => index - 1);
    }
  };

  const handleSubmit = async () => {
    if (!quiz) {
      return;
    }

    setIsSubmitting(true);

    try {
      let accessToken = keycloak.token;
      if (keycloak.authenticated) {
        await keycloak.updateToken(30).catch(() => undefined);
        accessToken = keycloak.token ?? accessToken;
      }

      const submissionPayload = Object.entries(answers).map(([questionId, answerIds]) => ({
        questionId,
        answerIds,
      }));

      const result = await quizService.submit(quiz.id, submissionPayload, accessToken);
      if (!result) {
        toast.error('Unable to evaluate quiz result.');
        return;
      }

      setSubmissionResult(result);
      setIsSubmitted(true);
      toast.success('Quiz submitted successfully!');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to submit quiz.';
      toast.error(`Quiz submission failed: ${message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const currentAnswers = question ? answers[question.id] ?? [] : [];

  if (isLoading || !quiz || !question) {
    return (
      <div className="max-w-4xl mx-auto bg-white rounded-2xl p-8 shadow-sm border border-gray-200 text-center text-gray-600">
        Loading quiz...
      </div>
    );
  }

  if (isSubmitted && submissionResult) {
    const passed = submissionResult.passed;

    return (
      <div className="max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-2xl p-12 shadow-sm border border-gray-200 text-center"
        >
          <div className={`w-24 h-24 rounded-full mx-auto mb-6 flex items-center justify-center ${
            passed ? 'bg-green-100' : 'bg-red-100'
          }`}>
            {passed ? (
              <CheckCircle className="w-12 h-12 text-green-600" />
            ) : (
              <XCircle className="w-12 h-12 text-red-600" />
            )}
          </div>

          <h1 className="text-3xl font-bold text-gray-900 mb-2">{passed ? 'Congratulations!' : 'Keep Practicing!'}</h1>
          <p className="text-gray-600 mb-8">
            {passed ? "You've successfully passed the quiz!" : "You didn't pass this time, but don't give up!"}
          </p>

          <div className="grid grid-cols-3 gap-6 mb-8">
            <div className="p-6 bg-gray-50 rounded-xl">
              <p className="text-4xl font-bold text-indigo-600 mb-2">{submissionResult.score}%</p>
              <p className="text-sm text-gray-600">Your Score</p>
            </div>
            <div className="p-6 bg-gray-50 rounded-xl">
              <p className="text-4xl font-bold text-green-600 mb-2">{submissionResult.correctAnswers}</p>
              <p className="text-sm text-gray-600">Correct Answers</p>
            </div>
            <div className="p-6 bg-gray-50 rounded-xl">
              <p className="text-4xl font-bold text-gray-900 mb-2">{submissionResult.totalQuestions}</p>
              <p className="text-sm text-gray-600">Total Questions</p>
            </div>
          </div>

          <div className="flex gap-4 justify-center">
            <button
              onClick={() => navigate('/quiz')}
              className="px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-medium"
            >
              Back to Quizzes
            </button>
            <button
              onClick={() => {
                setCurrentQuestion(0);
                setAnswers({});
                setIsSubmitted(false);
                setSubmissionResult(null);
                setTimeLeft(parseDurationMinutes(quiz.duration) * 60);
              }}
              className="px-6 py-3 border-2 border-gray-200 rounded-xl hover:bg-gray-50 transition-colors font-medium"
            >
              Retake Quiz
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  const isLastQuestion = currentQuestion >= quiz.questions.length - 1;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{quiz.title}</h1>
            <p className="text-gray-600">
              Question {currentQuestion + 1} of {quiz.questions.length}
            </p>
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <Clock className="w-5 h-5" />
            <span className="font-medium">
              {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
            </span>
          </div>
        </div>

        <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-indigo-600 to-cyan-500"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={question.id}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
          className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200"
        >
          <div className="mb-8">
            <div className="flex items-start gap-4 mb-6">
              <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <span className="font-bold text-indigo-600">{currentQuestion + 1}</span>
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-semibold text-gray-900 mb-2">{question.content}</h2>
                <p className="text-sm text-gray-600">
                  {question.type === 'single'
                    ? 'Select one answer'
                    : question.type === 'multiple'
                      ? 'Select all that apply'
                      : 'Text answers are informational for now'}
                </p>
              </div>
            </div>

            {question.type === 'text' ? (
              <div className="rounded-xl border border-dashed border-gray-300 p-4 text-sm text-gray-600">
                Text questions are displayed but not scored in this version.
              </div>
            ) : (
              <div className="space-y-3">
                {question.answers.map((answer) => {
                  const isSelected = currentAnswers.includes(answer.id);

                  return (
                    <button
                      key={answer.id}
                      onClick={() =>
                        handleAnswerSelect(
                          question.id,
                          answer.id,
                          question.type === 'multiple' ? 'multiple' : 'single',
                        )
                      }
                      className={`w-full p-4 rounded-xl border-2 transition-all text-left ${
                        isSelected
                          ? 'border-indigo-600 bg-indigo-50'
                          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                            isSelected ? 'border-indigo-600 bg-indigo-600' : 'border-gray-300'
                          }`}
                        >
                          {isSelected && <div className="w-2 h-2 bg-white rounded-full" />}
                        </div>
                        <span className={`font-medium ${isSelected ? 'text-indigo-900' : 'text-gray-900'}`}>
                          {answer.content}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
        <div className="flex items-center justify-between">
          <button
            onClick={handlePrevious}
            disabled={currentQuestion === 0}
            className="flex items-center gap-2 px-4 py-2.5 border-2 border-gray-200 rounded-xl hover:bg-gray-50 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ArrowLeft className="w-5 h-5" />
            Previous
          </button>

          <div className="flex gap-2">
            {quiz.questions.map((item, index) => (
              <button
                key={item.id}
                onClick={() => setCurrentQuestion(index)}
                className={`w-10 h-10 rounded-lg font-medium transition-all ${
                  index === currentQuestion
                    ? 'bg-indigo-600 text-white'
                    : answers[item.id]
                      ? 'bg-green-100 text-green-700'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {index + 1}
              </button>
            ))}
          </div>

          {!isLastQuestion ? (
            <button
              onClick={handleNext}
              className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-medium"
            >
              Next
              <ArrowRight className="w-5 h-5" />
            </button>
          ) : (
            <button
              onClick={() => void handleSubmit()}
              disabled={isSubmitting}
              className="flex items-center gap-2 px-6 py-2.5 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-medium disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <CheckCircle className="w-5 h-5" />
              {isSubmitting ? 'Submitting...' : 'Submit Quiz'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
