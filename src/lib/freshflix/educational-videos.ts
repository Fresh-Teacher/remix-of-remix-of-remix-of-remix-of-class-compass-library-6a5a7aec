import snapshot from '@/data/freshflix/educational-videos.json';
import type { MediaCardData } from './movie-catalog';

export type EducationVideo = (typeof snapshot)[number];
export type EducationCard = MediaCardData & { lessonId?: string };
export type EducationGroup = { slug: string; title: string; videos: EducationVideo[] };
export const educationalVideos: EducationVideo[] = snapshot;
const classes = ['baby', 'middle', 'top', ...Array.from({ length: 7 }, (_, i) => `p${i + 1}`), ...Array.from({ length: 6 }, (_, i) => `s${i + 1}`)];
const classLabel = (key: string) => key === 'baby' ? 'Baby Class' : key === 'middle' ? 'Middle Class' : key === 'top' ? 'Top Class' : `${key.toUpperCase()} Class`;
const belongs = (v: EducationVideo, keys: string[]) => v.categories.some(c => keys.some(key => c === key || c.startsWith(`${key}-`)));
const subjects: [string, RegExp][] = [
  ['Biology', /\bbiology\b/i], ['Science', /\bscience\b/i], ['Mathematics', /\b(mathematics|maths?|numeracy)\b/i],
  ['English', /\b(english|literacy)\b/i], ['Social Studies', /\b(social studies|sst)\b/i], ['Physics', /\bphysics\b/i],
  ['Chemistry', /\bchemistry\b/i], ['Geography', /\bgeography\b/i], ['History', /\bhistory\b/i],
  ['Economics', /\beconomics\b/i], ['Computer Studies', /\b(computer|ict)\b/i], ['Religious Education', /\b(cre|ire|religious)\b/i],
];
const group = (slug: string, title: string, predicate: (v: EducationVideo) => boolean): EducationGroup => ({ slug, title, videos: educationalVideos.filter(predicate) });
export const educationGroups: EducationGroup[] = [
  group('all', 'Educational Videos', () => true),
  group('nursery', 'Nursery Videos', v => belongs(v, ['baby', 'middle', 'top', 'nursery-general'])),
  group('primary', 'Primary Videos', v => belongs(v, [...classes.filter(c => /^p\d$/.test(c)), 'primary-general'])),
  group('secondary', 'Secondary Videos', v => belongs(v, [...classes.filter(c => /^s\d$/.test(c)), 'olevel-general', 'alevel-general'])),
  ...classes.map(key => group(key, `${classLabel(key)} Videos`, v => belongs(v, [key]))),
  ...subjects.map(([name, pattern]) => group(name.toLowerCase().replaceAll(' ', '-'), `${name} Videos`, v => pattern.test(v.title))),
].filter(g => g.videos.length > 0);
export const educationShelfGroups = educationGroups.slice(1);
export const findEducationGroup = (slug: string) => educationGroups.find(g => g.slug === slug);
export const findEducationVideo = (id: string) => educationalVideos.find(v => v.id === id);
export function educationCard(video: EducationVideo): EducationCard {
  const image = `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`;
  return { id: educationalVideos.indexOf(video) + 1, lessonId: video.id, kind: 'movie', title: video.title, poster: image, backdrop: image, year: '', rating: 0, overview: video.description };
}
/** Mix levels/classes/subjects with live TV without changing the movie shelves. */
export function interleaveEducation<T>(tv: T[], education: T[]): T[] {
  const mixed: T[] = [];
  for (let i = 0; i < Math.max(tv.length, education.length); i++) {
    const lesson = education[i]; const channel = tv[i];
    if (lesson !== undefined) mixed.push(lesson);
    if (channel !== undefined) mixed.push(channel);
  }
  return mixed;
}
