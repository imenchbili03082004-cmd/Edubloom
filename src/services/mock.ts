
import { AxiosError } from 'axios';
import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import type { Course, Enrollment, NotificationItem, User, UserRole } from '../types';

type DemoUser = User & { password: string };

const ts = (offsetDays = 0) => new Date(Date.now() - offsetDays * 86400000).toISOString().slice(0, 19);

let users: DemoUser[] = [
  { id: 1, fullName: 'Demo Student', email: 'student@demo.test', password: 'password123', role: 'STUDENT', createdAt: ts(30) },
  { id: 2, fullName: 'Demo Instructor', email: 'instructor@demo.test', password: 'password123', role: 'INSTRUCTOR', createdAt: ts(60) },
  { id: 3, fullName: 'Demo Admin', email: 'admin@demo.test', password: 'password123', role: 'ADMIN', createdAt: ts(90) },
];

const mk = (id: number, title: string, category: string, price: number, durationHours: number, level: Course['level'], status: Course['status'], description: string): Course => ({
  id, title, description, category, instructorId: 2, price, durationHours, level, status, createdAt: ts(20 - id), updatedAt: ts(10 - id),
});

let courses: Course[] = [
  mk(1, '[Demo] Introduction to Java', 'Programming', 49.99, 8, 'BEGINNER', 'PUBLISHED', 'Sample demo course. Learn the fundamentals of Java syntax, classes and collections.'),
  mk(2, '[Demo] Watercolour Basics', 'Art', 29, 5, 'BEGINNER', 'PUBLISHED', 'Sample demo course about washes, layering and colour mixing.'),
  mk(3, '[Demo] Data Structures in Depth', 'Programming', 79.5, 20, 'ADVANCED', 'PUBLISHED', 'Sample demo course covering trees, graphs and complexity analysis.'),
  mk(4, '[Demo] Public Speaking', 'Communication', 0, 3, 'INTERMEDIATE', 'PUBLISHED', 'Sample demo course on structuring and delivering talks.'),
  mk(5, '[Demo] Spanish for Travel', 'Languages', 35, 12, 'BEGINNER', 'DRAFT', 'A draft demo course, visible only to its instructor.'),
  mk(6, '[Demo] Retro Web Design', 'Design', 19.99, 4, 'INTERMEDIATE', 'ARCHIVED', 'An archived demo course.'),
];

let enrollments: Enrollment[] = [];
let notifications: NotificationItem[] = [];
const seq = { user: 4, course: 7, enrollment: 1, notification: 1 };

class HttpErr extends Error {
  constructor(public status: number, message = '') {
    super(message);
  }
}
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const strip = ({ password, ...u }: DemoUser): User => u;

function authUser(config: InternalAxiosRequestConfig): DemoUser | null {
  const header = String(config.headers?.get?.('Authorization') ?? '');
  const m = header.match(/^Bearer demo-(\d+)$/);
  if (!m) return null;
  return users.find((u) => u.id === Number(m[1])) ?? null;
}
const need = (u: DemoUser | null): DemoUser => {
  if (!u) throw new HttpErr(401);
  return u;
};
const requireRole = (u: DemoUser | null, ...roles: UserRole[]): DemoUser => {
  const me = need(u);
  if (!roles.includes(me.role)) throw new HttpErr(403);
  return me;
};
const authResult = (u: DemoUser) => ({ accessToken: `demo-${u.id}`, tokenType: 'Bearer', expiresIn: 86400, user: strip(u) });

function validCourse(b: any, needStatus: boolean) {
  const okPrice = typeof b.price === 'number' && b.price >= 0;
  if (!b.title || b.title.length > 150 || !b.description || b.description.length > 3000 || !b.category || b.category.length > 100 || !okPrice || !Number.isInteger(b.durationHours) || b.durationHours < 1 || !['BEGINNER', 'INTERMEDIATE', 'ADVANCED'].includes(b.level)) throw new HttpErr(400, 'Invalid course data');
  if (needStatus && !['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(b.status)) throw new HttpErr(400, 'Invalid status');
}

function notify(e: Enrollment, type: NotificationItem['type']) {
  const c = courses.find((x) => x.id === e.courseId);
  notifications.unshift({
    id: seq.notification++, userId: e.studentId, enrollmentId: e.id, courseId: e.courseId, type, isRead: false, createdAt: ts(),
    title: type === 'ENROLLMENT_CREATED' ? 'Enrollment received' : 'Enrollment cancelled',
    message: type === 'ENROLLMENT_CREATED' ? `Your enrollment in "${c?.title ?? `course #${e.courseId}`}" is pending.` : `Your enrollment in "${c?.title ?? `course #${e.courseId}`}" was cancelled.`,
  });
}

function route(method: string, path: string, params: any, body: any, me: DemoUser | null): { status: number; data?: unknown } {
  let m: RegExpMatchArray | null;
  const published = () => courses.filter((c) => c.status === 'PUBLISHED');

  
  if (method === 'post' && path === '/api/users/register') {
    const email = String(body.email ?? '').trim().toLowerCase();
    if (!body.fullName?.trim() || !email || (body.password ?? '').length < 8) throw new HttpErr(400, 'Invalid registration data');
    if (users.some((u) => u.email === email)) throw new HttpErr(409);
    const u: DemoUser = { id: seq.user++, fullName: body.fullName.trim(), email, password: body.password, role: 'STUDENT', createdAt: ts() };
    users.push(u);
    return { status: 201, data: authResult(u) };
  }
  if (method === 'post' && path === '/api/users/login') {
    const u = users.find((x) => x.email === String(body.email ?? '').trim().toLowerCase() && x.password === body.password);
    if (!u) throw new HttpErr(401);
    return { status: 200, data: authResult(u) };
  }
  if (path === '/api/users/me') {
    const u = need(me);
    if (method === 'get') return { status: 200, data: strip(u) };
    if (method === 'put') {
      const email = String(body.email ?? '').trim().toLowerCase();
      if (!body.fullName?.trim() || !email) throw new HttpErr(400);
      if (users.some((x) => x.email === email && x.id !== u.id)) throw new HttpErr(409);
      u.fullName = body.fullName.trim();
      u.email = email;
      return { status: 200, data: strip(u) };
    }
  }
  if (method === 'get' && path === '/api/users') {
    requireRole(me, 'ADMIN');
    return { status: 200, data: users.map(strip) };
  }
  if ((m = path.match(/^\/api\/users\/(\d+)$/))) {
    requireRole(me, 'ADMIN');
    const u = users.find((x) => x.id === Number(m![1]));
    if (!u) throw new HttpErr(404);
    if (method === 'get') return { status: 200, data: strip(u) };
    if (method === 'delete') {
      users = users.filter((x) => x.id !== u.id);
      return { status: 204 };
    }
  }

  
  if (method === 'get' && path === '/api/courses') return { status: 200, data: published() };
  if (method === 'get' && path === '/api/courses/search') {
    const k = String(params?.keyword ?? '').toLowerCase();
    return { status: 200, data: published().filter((c) => c.title.toLowerCase().includes(k)) };
  }
  if (method === 'get' && path === '/api/courses/mine') {
    const u = requireRole(me, 'INSTRUCTOR', 'ADMIN');
    return { status: 200, data: courses.filter((c) => c.instructorId === u.id) };
  }
  if (method === 'get' && (m = path.match(/^\/api\/courses\/category\/(.+)$/))) {
    const cat = decodeURIComponent(m[1]).toLowerCase();
    return { status: 200, data: published().filter((c) => c.category.toLowerCase() === cat) };
  }
  if (method === 'post' && path === '/api/courses') {
    const u = requireRole(me, 'INSTRUCTOR', 'ADMIN');
    validCourse(body, false);
    const c: Course = { id: seq.course++, ...body, instructorId: u.id, status: 'DRAFT', createdAt: ts(), updatedAt: ts() };
    courses.push(c);
    return { status: 201, data: c };
  }
  if ((m = path.match(/^\/api\/courses\/(\d+)$/))) {
    const id = Number(m[1]);
    const c = courses.find((x) => x.id === id);
    if (method === 'get') {
      if (!c || c.status !== 'PUBLISHED') throw new HttpErr(404);
      return { status: 200, data: c };
    }
    const u = requireRole(me, 'INSTRUCTOR', 'ADMIN');
    if (!c) throw new HttpErr(404);
    if (u.role !== 'ADMIN' && c.instructorId !== u.id) throw new HttpErr(403);
    if (method === 'put') {
      validCourse(body, true);
      Object.assign(c, body, { updatedAt: ts() });
      return { status: 200, data: c };
    }
    if (method === 'delete') {
      courses = courses.filter((x) => x.id !== id);
      return { status: 204 };
    }
  }

  
  if (method === 'post' && path === '/api/enrollments') {
    const u = requireRole(me, 'STUDENT');
    if (!Number.isInteger(body.courseId) || body.courseId <= 0) throw new HttpErr(400);
    if (enrollments.some((e) => e.studentId === u.id && e.courseId === body.courseId)) throw new HttpErr(409);
    const e: Enrollment = { id: seq.enrollment++, studentId: u.id, courseId: body.courseId, status: 'PENDING', enrolledAt: ts(), updatedAt: ts() };
    enrollments.push(e);
    notify(e, 'ENROLLMENT_CREATED');
    return { status: 201, data: e };
  }
  if (method === 'get' && path === '/api/enrollments/mine') {
    const u = requireRole(me, 'STUDENT');
    return { status: 200, data: enrollments.filter((e) => e.studentId === u.id) };
  }
  if (method === 'get' && (m = path.match(/^\/api\/enrollments\/course\/(\d+)$/))) {
    requireRole(me, 'ADMIN');
    return { status: 200, data: enrollments.filter((e) => e.courseId === Number(m![1])) };
  }
  if ((m = path.match(/^\/api\/enrollments\/(\d+)\/confirm$/)) && method === 'patch') {
    requireRole(me, 'ADMIN');
    const e = enrollments.find((x) => x.id === Number(m![1]));
    if (!e) throw new HttpErr(404);
    if (e.status === 'CANCELLED') throw new HttpErr(409);
    e.status = 'CONFIRMED';
    e.updatedAt = ts();
    return { status: 200, data: e };
  }
  if ((m = path.match(/^\/api\/enrollments\/(\d+)$/))) {
    const u = need(me);
    const e = enrollments.find((x) => x.id === Number(m![1]));
    if (!e) throw new HttpErr(404);
    if (u.role !== 'ADMIN' && e.studentId !== u.id) throw new HttpErr(403);
    if (method === 'get') return { status: 200, data: e };
    if (method === 'delete') {
      if (e.status === 'CANCELLED') throw new HttpErr(409);
      e.status = 'CANCELLED';
      e.updatedAt = ts();
      notify(e, 'ENROLLMENT_CANCELLED');
      return { status: 200, data: e };
    }
  }

  
  if (method === 'get' && path === '/api/notifications/mine') {
    const u = requireRole(me, 'STUDENT');
    return { status: 200, data: notifications.filter((n) => n.userId === u.id) };
  }
  if (method === 'patch' && (m = path.match(/^\/api\/notifications\/(\d+)\/read$/))) {
    const u = requireRole(me, 'STUDENT');
    const n = notifications.find((x) => x.id === Number(m![1]) && x.userId === u.id);
    if (!n) throw new HttpErr(404);
    n.isRead = true;
    return { status: 200, data: n };
  }

  throw new HttpErr(404);
}

export async function demoAdapter(config: InternalAxiosRequestConfig): Promise<AxiosResponse> {
  await sleep(250);
  const method = (config.method ?? 'get').toLowerCase();
  const path = (config.url ?? '').split('?')[0];
  let body: any = config.data;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      body = {};
    }
  }
  const make = (status: number, data?: unknown): AxiosResponse => ({ data, status, statusText: '', headers: {}, config, request: {} });
  try {
    const r = route(method, path, config.params, body ?? {}, authUser(config));
    return make(r.status, r.data);
  } catch (e) {
    if (e instanceof HttpErr) {
      throw new AxiosError(e.message || `Demo error ${e.status}`, e.status >= 500 ? 'ERR_BAD_RESPONSE' : 'ERR_BAD_REQUEST', config, null, make(e.status, e.message ? { message: e.message } : undefined));
    }
    throw e;
  }
}
