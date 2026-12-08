import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useToast } from '../../contexts/ToastContext';
import { courseService } from '../../services/course.service';
import { getErrorMessage, getStatus } from '../../utils/errors';
import type { Course, CourseLevel, CourseStatus } from '../../types';
import { Button } from '../../components/ui/Button';
import { Select, TextInput, Textarea } from '../../components/ui/Inputs';
import { ErrorState, PageHeader, Skeleton } from '../../components/ui/States';
import { Blob, Sparkle } from '../../components/illustrations';

interface FormState {
  title: string;
  description: string;
  category: string;
  price: string;
  durationHours: string;
  level: CourseLevel;
  status: CourseStatus;
}
const empty: FormState = { title: '', description: '', category: '', price: '', durationHours: '', level: 'BEGINNER', status: 'DRAFT' };

function validate(f: FormState): Partial<Record<keyof FormState, string>> {
  const e: Partial<Record<keyof FormState, string>> = {};
  if (!f.title.trim()) e.title = 'Title is required.';
  else if (f.title.length > 150) e.title = 'Title must be 150 characters or fewer.';
  if (!f.description.trim()) e.description = 'Description is required.';
  else if (f.description.length > 3000) e.description = 'Description must be 3000 characters or fewer.';
  if (!f.category.trim()) e.category = 'Category is required.';
  else if (f.category.length > 100) e.category = 'Category must be 100 characters or fewer.';
  if (f.price.trim() === '') e.price = 'Price is required (use 0 for free).';
  else if (!/^\d{1,8}(\.\d{1,2})?$/.test(f.price.trim())) e.price = 'Use a non-negative number with at most 2 decimals.';
  if (!/^\d+$/.test(f.durationHours.trim()) || Number(f.durationHours) < 1) e.durationHours = 'Duration must be a whole number of at least 1 hour.';
  return e;
}

export default function CourseFormPage({ base }: { base: '/instructor/courses' | '/admin/courses' }) {
  const { id } = useParams();
  const editId = id ? Number(id) : null;
  const editing = editId !== null;
  const navigate = useNavigate();
  const toast = useToast();
  const [form, setForm] = useState<FormState>(empty);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(editing);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [saving, setSaving] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!editing) return;
    let alive = true;
    setLoading(true);
    setLoadError(null);
    (async () => {
      
      let course: Course | undefined = (await courseService.mine().catch(() => [] as Course[])).find((c) => c.id === editId);
      if (!course) course = await courseService.get(editId!);
      return course;
    })()
      .then((c) => {
        if (!alive) return;
        setForm({ title: c.title, description: c.description, category: c.category, price: String(c.price), durationHours: String(c.durationHours), level: c.level, status: c.status });
        setLoading(false);
      })
      .catch((err) => {
        if (!alive) return;
        setLoadError(err);
        setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [editId, editing, tick]);

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    const errs = validate(form);
    setErrors(errs);
    setFormError('');
    if (Object.keys(errs).length) return;
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category.trim(),
      price: Number(form.price),
      durationHours: Number(form.durationHours),
      level: form.level,
    };
    setSaving(true);
    try {
      if (editing) {
        await courseService.update(editId!, { ...payload, status: form.status });
        toast.success('Course updated.');
      } else {
        await courseService.create(payload);
        toast.success('Course created as a draft. Publish it when you are ready.');
      }
      navigate(base);
    } catch (err) {
      setFormError(getErrorMessage(err, { 403: 'You can only edit courses you own.', 404: 'This course no longer exists.' }));
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return (
      <div className="space-y-4" role="status" aria-label="Loading course">
        <Skeleton className="h-10 w-1/2" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  if (loadError)
    return <ErrorState message={getStatus(loadError) === 404 ? 'We could not find that course among your courses or the published catalog.' : getErrorMessage(loadError)} onRetry={() => setTick((t) => t + 1)} />;

  return (
    <>
      <PageHeader eyebrow={editing ? 'Edit' : 'New course'} title={editing ? 'Edit course' : 'Create a course'} description={editing ? 'All fields are saved together when you press Save.' : 'New courses start as drafts. Publish them when you are ready.'} />
      <form onSubmit={submit} noValidate className="card relative max-w-3xl space-y-5 overflow-hidden p-6 sm:p-8">
        <Blob variant={2} className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 text-blush/50" />
        <Sparkle className="pointer-events-none absolute right-8 top-6 h-5 w-5 text-burgundy" />
        {formError && <p role="alert" className="relative rounded-xl border border-burgundy/30 bg-burgundy-50 px-4 py-3 text-sm font-medium text-burgundy-700">{formError}</p>}
        <TextInput label="Title" maxLength={150} value={form.title} onChange={(e) => set('title', e.target.value)} error={errors.title} hint="Up to 150 characters." />
        <Textarea label="Description" maxLength={3000} counter={`${form.description.length}/3000`} value={form.description} onChange={(e) => set('description', e.target.value)} error={errors.description} />
        <div className="grid gap-5 sm:grid-cols-2">
          <TextInput label="Category" maxLength={100} value={form.category} onChange={(e) => set('category', e.target.value)} error={errors.category} placeholder="e.g. Programming" />
          <Select label="Difficulty" value={form.level} onChange={(e) => set('level', e.target.value as CourseLevel)}>
            <option value="BEGINNER">Beginner</option>
            <option value="INTERMEDIATE">Intermediate</option>
            <option value="ADVANCED">Advanced</option>
          </Select>
          <TextInput label="Price" inputMode="decimal" value={form.price} onChange={(e) => set('price', e.target.value)} error={errors.price} hint="Non-negative, up to 2 decimals. Use 0 for free." />
          <TextInput label="Duration (hours)" inputMode="numeric" value={form.durationHours} onChange={(e) => set('durationHours', e.target.value)} error={errors.durationHours} hint="Whole hours, at least 1." />
        </div>
        {editing && (
          <Select label="Status" value={form.status} onChange={(e) => set('status', e.target.value as CourseStatus)} hint="Only published courses are visible in the public catalog.">
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
            <option value="ARCHIVED">Archived</option>
          </Select>
        )}
        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row">
          <Button variant="outline" onClick={() => navigate(base)} disabled={saving}>Cancel</Button>
          <Button type="submit" loading={saving}>{editing ? 'Save changes' : 'Create course'}</Button>
        </div>
      </form>
    </>
  );
}
