import { useEffect, useState } from 'react';
import { courseService } from '../services/course.service';
import type { Course } from '../types';


const cache = new Map<number, Course | null>();


export function useCourseLookup(ids: number[]) {
  const [, force] = useState(0);
  const key = [...new Set(ids)].sort((a, b) => a - b).join(',');

  useEffect(() => {
    const missing = key ? key.split(',').map(Number).filter((id) => !cache.has(id)) : [];
    if (!missing.length) return;
    let alive = true;
    Promise.all(
      missing.map(async (id) => {
        try {
          cache.set(id, await courseService.get(id));
        } catch {
          cache.set(id, null);
        }
      }),
    ).then(() => alive && force((n) => n + 1));
    return () => {
      alive = false;
    };
  }, [key]);

  return (id: number): Course | null | undefined => cache.get(id);
}
