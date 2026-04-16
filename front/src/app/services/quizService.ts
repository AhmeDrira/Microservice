import { requestJson } from '../../services/api';

export type QuizDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';
export type QuizStatus = 'draft' | 'published' | 'archived';
export type QuizQuestionType = 'single' | 'multiple' | 'text';

export interface QuizListItem {
  id: string;
  title: string;
  description: string;
  questions: number;
  duration: string;
  participants: number;
  difficulty: QuizDifficulty;
  category: string;
  passingScore: number;
  status: QuizStatus;
}

export interface QuizAnswer {
  id: string;
  content: string;
  isCorrect: boolean;
}

export interface QuizQuestion {
  id: string;
  content: string;
  type: QuizQuestionType;
  answers: QuizAnswer[];
}

export interface QuizDetails {
  id: string;
  title: string;
  description: string;
  duration: string;
  participants: number;
  difficulty: QuizDifficulty;
  category: string;
  passingScore: number;
  status: QuizStatus;
  questions: QuizQuestion[];
}

export interface QuizUpsertPayload {
  title: string;
  description: string;
  duration: string;
  participants?: number;
  difficulty: QuizDifficulty;
  category: string;
  passingScore: number;
  status?: QuizStatus;
  questions?: Array<{
    id?: string;
    content: string;
    type: QuizQuestionType;
    answers?: Array<{
      id?: string;
      content: string;
      isCorrect: boolean;
    }>;
  }>;
}

export interface QuizStats {
  totalQuizzes: number;
  totalParticipants: number;
  averageScore: number;
  passRate: number;
}

export interface QuizSubmissionAnswer {
  questionId: string;
  answerIds: string[];
}

export interface QuizSubmissionResult {
  score: number;
  passed: boolean;
  correctAnswers: number;
  totalQuestions: number;
  passingScore: number;
}

type RawQuizListItem = {
  id?: number | string;
  title?: string;
  description?: string;
  questions?: number;
  duration?: string;
  participants?: number;
  difficulty?: string;
  category?: string;
  passingScore?: number;
  status?: string;
};

type RawQuizDetails = {
  id?: number | string;
  title?: string;
  description?: string;
  duration?: string;
  participants?: number;
  difficulty?: string;
  category?: string;
  passingScore?: number;
  status?: string;
  questions?: RawQuestion[];
};

type RawQuestion = {
  id?: number | string;
  content?: string;
  type?: string;
  answers?: RawAnswer[];
};

type RawAnswer = {
  id?: number | string;
  content?: string;
  isCorrect?: boolean;
};

type RawStats = {
  totalQuizzes?: number;
  totalParticipants?: number;
  averageScore?: number;
  passRate?: number;
};

type RawSubmissionResult = {
  score?: number;
  passed?: boolean;
  correctAnswers?: number;
  totalQuestions?: number;
  passingScore?: number;
};

function normalizeDifficulty(value: unknown): QuizDifficulty {
  const normalized = String(value ?? '').trim().toLowerCase();
  if (normalized === 'intermediate') {
    return 'Intermediate';
  }
  if (normalized === 'advanced') {
    return 'Advanced';
  }
  return 'Beginner';
}

function normalizeStatus(value: unknown): QuizStatus {
  const normalized = String(value ?? '').trim().toLowerCase();
  if (normalized === 'published') {
    return 'published';
  }
  if (normalized === 'archived') {
    return 'archived';
  }
  return 'draft';
}

function normalizeQuestionType(value: unknown): QuizQuestionType {
  const normalized = String(value ?? '').trim().toLowerCase();
  if (normalized === 'multiple' || normalized === 'multiple_choice' || normalized === 'multiple-choice') {
    return 'multiple';
  }
  if (normalized === 'text') {
    return 'text';
  }
  return 'single';
}

function toBackendQuestionType(value: QuizQuestionType): string {
  if (value === 'multiple') {
    return 'multiple';
  }
  if (value === 'text') {
    return 'text';
  }
  return 'single';
}

function toOptionalNumberId(value: string | undefined): number | undefined {
  if (!value) {
    return undefined;
  }
  const parsed = Number.parseInt(value, 10);
  return Number.isNaN(parsed) ? undefined : parsed;
}

function normalizeListItem(raw: RawQuizListItem): QuizListItem {
  return {
    id: String(raw.id ?? ''),
    title: String(raw.title ?? ''),
    description: String(raw.description ?? ''),
    questions: Number(raw.questions ?? 0),
    duration: String(raw.duration ?? ''),
    participants: Number(raw.participants ?? 0),
    difficulty: normalizeDifficulty(raw.difficulty),
    category: String(raw.category ?? ''),
    passingScore: Number(raw.passingScore ?? 70),
    status: normalizeStatus(raw.status),
  };
}

function normalizeDetails(raw: RawQuizDetails): QuizDetails {
  return {
    id: String(raw.id ?? ''),
    title: String(raw.title ?? ''),
    description: String(raw.description ?? ''),
    duration: String(raw.duration ?? ''),
    participants: Number(raw.participants ?? 0),
    difficulty: normalizeDifficulty(raw.difficulty),
    category: String(raw.category ?? ''),
    passingScore: Number(raw.passingScore ?? 70),
    status: normalizeStatus(raw.status),
    questions: Array.isArray(raw.questions)
      ? raw.questions.map((question) => ({
          id: String(question.id ?? ''),
          content: String(question.content ?? ''),
          type: normalizeQuestionType(question.type),
          answers: Array.isArray(question.answers)
            ? question.answers.map((answer) => ({
                id: String(answer.id ?? ''),
                content: String(answer.content ?? ''),
                isCorrect: Boolean(answer.isCorrect),
              }))
            : [],
        }))
      : [],
  };
}

function normalizeStats(raw: RawStats | null): QuizStats {
  if (!raw) {
    return {
      totalQuizzes: 0,
      totalParticipants: 0,
      averageScore: 0,
      passRate: 0,
    };
  }

  return {
    totalQuizzes: Number(raw.totalQuizzes ?? 0),
    totalParticipants: Number(raw.totalParticipants ?? 0),
    averageScore: Number(raw.averageScore ?? 0),
    passRate: Number(raw.passRate ?? 0),
  };
}

function normalizeSubmissionResult(raw: RawSubmissionResult | null): QuizSubmissionResult | null {
  if (!raw) {
    return null;
  }

  return {
    score: Number(raw.score ?? 0),
    passed: Boolean(raw.passed),
    correctAnswers: Number(raw.correctAnswers ?? 0),
    totalQuestions: Number(raw.totalQuestions ?? 0),
    passingScore: Number(raw.passingScore ?? 70),
  };
}

function toUpsertBody(payload: QuizUpsertPayload) {
  return {
    title: payload.title,
    description: payload.description,
    duration: payload.duration,
    participants: payload.participants,
    difficulty: payload.difficulty,
    category: payload.category,
    passingScore: payload.passingScore,
    status: payload.status,
    questions: payload.questions?.map((question) => ({
      id: toOptionalNumberId(question.id),
      content: question.content,
      type: toBackendQuestionType(question.type),
      answers: question.answers?.map((answer) => ({
        id: toOptionalNumberId(answer.id),
        content: answer.content,
        isCorrect: answer.isCorrect,
      })),
    })),
  };
}

export const quizService = {
  async list(token?: string): Promise<QuizListItem[]> {
    const payload = await requestJson<RawQuizListItem[]>('/quizzes', {}, token);
    return Array.isArray(payload) ? payload.map(normalizeListItem) : [];
  },

  async getById(id: string, token?: string): Promise<QuizDetails | null> {
    const payload = await requestJson<RawQuizDetails>(`/quizzes/${encodeURIComponent(id)}`, {}, token);
    return payload ? normalizeDetails(payload) : null;
  },

  async create(payload: QuizUpsertPayload, token?: string): Promise<QuizDetails | null> {
    const body = JSON.stringify(toUpsertBody(payload));
    const response = await requestJson<RawQuizDetails>('/quizzes', { method: 'POST', body }, token);
    return response ? normalizeDetails(response) : null;
  },

  async update(id: string, payload: QuizUpsertPayload, token?: string): Promise<QuizDetails | null> {
    const body = JSON.stringify(toUpsertBody(payload));
    const response = await requestJson<RawQuizDetails>(`/quizzes/${encodeURIComponent(id)}`, { method: 'PUT', body }, token);
    return response ? normalizeDetails(response) : null;
  },

  async delete(id: string, token?: string): Promise<void> {
    await requestJson<void>(`/quizzes/${encodeURIComponent(id)}`, { method: 'DELETE' }, token);
  },

  async getStats(token?: string): Promise<QuizStats> {
    const payload = await requestJson<RawStats>('/quizzes/stats', {}, token);
    return normalizeStats(payload);
  },

  async submit(id: string, answers: QuizSubmissionAnswer[], token?: string): Promise<QuizSubmissionResult | null> {
    const body = JSON.stringify({
      answers: answers.map((item) => ({
        questionId: Number.parseInt(item.questionId, 10),
        answerIds: item.answerIds
          .map((answerId) => Number.parseInt(answerId, 10))
          .filter((value) => !Number.isNaN(value)),
      })),
    });

    const payload = await requestJson<RawSubmissionResult>(`/quizzes/${encodeURIComponent(id)}/submit`, {
      method: 'POST',
      body,
    }, token);

    return normalizeSubmissionResult(payload);
  },
};
