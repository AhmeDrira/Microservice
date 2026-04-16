export interface CourseResponse {
  id: number | string;
  title: string;
  description: string;
  price: number;
  duration: string;
  instructorName: string;
  instructorEmail: string;
}

export interface CreateCourseRequest {
  title: string;
  description: string;
  price: number;
  duration: string;
  instructorId: string;
}

export interface UpdateCourseRequest {
  title: string;
  description: string;
  price: number;
  duration: string;
  instructorId: string;
}

const viteEnv = (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env;
const COURSE_SERVICE_URL = viteEnv?.VITE_COURSE_SERVICE_URL ?? '/api';

function buildHeaders(token?: string, includeJsonContentType = false): Record<string, string> {
  const headers: Record<string, string> = {};

  if (includeJsonContentType) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
}

async function parseErrorMessage(response: Response): Promise<string> {
  const responseText = (await response.text().catch(() => '')).trim();
  return responseText || `Request failed with status ${response.status}`;
}

async function parseJsonSafely<T>(response: Response): Promise<T | null> {
  const text = (await response.text().catch(() => '')).trim();
  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

export async function fetchCoursesWithInstructor(token?: string): Promise<CourseResponse[]> {
  const response = await fetch(`${COURSE_SERVICE_URL}/courses/all/with-instructor`, {
    method: 'GET',
    headers: buildHeaders(token),
  });

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }

  const payload = await parseJsonSafely<CourseResponse[]>(response);
  return Array.isArray(payload) ? payload : [];
}

export async function createCourse(payload: CreateCourseRequest, token?: string): Promise<CourseResponse | null> {
  const response = await fetch(`${COURSE_SERVICE_URL}/courses/addCourse`, {
    method: 'POST',
    headers: buildHeaders(token, true),
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }

  return parseJsonSafely<CourseResponse>(response);
}

export async function updateCourse(
  courseId: number | string,
  payload: UpdateCourseRequest,
  token?: string,
): Promise<CourseResponse | null> {
  const response = await fetch(`${COURSE_SERVICE_URL}/courses/update/${encodeURIComponent(String(courseId))}`, {
    method: 'PUT',
    headers: buildHeaders(token, true),
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }

  return parseJsonSafely<CourseResponse>(response);
}

export async function deleteCourse(courseId: number | string, token?: string): Promise<void> {
  const response = await fetch(`${COURSE_SERVICE_URL}/courses/delete/${encodeURIComponent(String(courseId))}`, {
    method: 'DELETE',
    headers: buildHeaders(token),
  });

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
}
