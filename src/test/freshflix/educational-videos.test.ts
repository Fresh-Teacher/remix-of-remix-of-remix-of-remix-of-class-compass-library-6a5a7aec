import { describe, it, expect } from 'vitest';
import { educationalVideos, educationGroups, findEducationGroup, educationCard, interleaveEducation } from '@/lib/freshflix/educational-videos';
import { youtubeLesson } from '@/lib/youtube-links';
import { githubPagesPaths } from '../../../scripts/github-pages-config';

describe('Fresh TV educational catalog', () => {
  it('imports only valid individual YouTube videos, once per ID', () => {
    expect(educationalVideos.length).toBe(586);
    expect(new Set(educationalVideos.map(v => v.id)).size).toBe(586);
    expect(educationalVideos.every(v => youtubeLesson(`https://youtu.be/${v.id}`))).toBe(true);
  });
  it.each([['nursery', 'baby'], ['primary', 'p6'], ['secondary', 's2']])('includes %s videos from %s', (level, category) => {
    const expected = educationalVideos.filter(v => v.categories.includes(category)).map(v => v.id);
    expect(expected.length).toBeGreaterThan(0);
    expect(findEducationGroup(level)?.videos.map(v => v.id)).toEqual(expect.arrayContaining(expected));
  });
  it.each(['p6', 's2', 'top'])('preserves the %s class assignment', key => {
    const group = findEducationGroup(key);
    expect(group?.videos.length).toBeGreaterThan(0);
    expect(group?.videos.every(v => v.categories.some(c => c === key || c.startsWith(`${key}-`)))).toBe(true);
  });
  it.each(['biology', 'science'])('provides %s subject videos without unrelated lessons', subject => {
    const group = findEducationGroup(subject);
    expect(group?.videos.length).toBeGreaterThan(0);
    expect(group?.videos.every(v => new RegExp(`\\b${subject}\\b`, 'i').test(v.title))).toBe(true);
  });
  it('keeps each YouTube ID on the shared card for lesson navigation', () => {
    const video = educationalVideos[0];
    if (!video) throw new Error('Missing imported lesson');
    expect(educationCard(video).lessonId).toBe(video.id);
  });
  it('alternates educational shelves with TV shelves and retains all remaining shelves', () => {
    expect(interleaveEducation(['tv1', 'tv2'], ['nursery', 'primary', 'secondary', 'p6', 's2', 'top', 'biology', 'science'])).toEqual(['nursery', 'tv1', 'primary', 'tv2', 'secondary', 'p6', 's2', 'top', 'biology', 'science']);
  });
  it('exports each educational collection and lesson for static hosting', () => {
    const paths = githubPagesPaths();
    for (const group of educationGroups) expect(paths).toContain(`/freshflix/education/${group.slug}`);
    for (const video of educationalVideos) expect(paths).toContain(`/freshflix/lesson/${video.id}`);
  });
});
