// Sample data for `npm run preview` (NOTION_MOCK=1). Mirrors the Notion database.
import type { Project, Block } from './notion';

const p = (o: Partial<Project> & Pick<Project, 'title' | 'company' | 'slug'>, i: number): Project => ({
  id: `mock-${i}`, status: 'Published', order: i, role: 'Product designer', year: '', cover: null,
  coverBg: '#efefef', coverShadow: false, alt: o.title, ...o,
});

export const mockProjects: Project[] = [
  p({ title: 'Camera control', company: 'Bloomfield', slug: 'camera-control', role: 'Lead product designer', year: '2025', cover: '/mock/camera-control.webp' }, 1),
  p({ title: 'Crop and farm management', company: 'Bloomfield', slug: 'crop-and-farm-management', role: 'Staff product designer', year: '2024–26', cover: '/mock/crop-tablet.webp', coverBg: '#f3f3f3', coverShadow: true }, 2),
  p({ title: 'Shareable betslip', company: 'Penn Entertainment', slug: 'shareable-betslip', year: '2023', cover: '/mock/shareable-betslip.webp', coverBg: '#dce2e8' }, 3),
  p({ title: 'Active bet tracking', company: 'Penn Entertainment', slug: 'active-bet-tracking', year: '2023', cover: '/mock/live-bet-tracking.webp', coverBg: '#000000' }, 4),
  p({ title: 'Investment management', company: 'PNC Bank', slug: 'investment-management', year: '2021', cover: '/mock/pnc-wealth.webp', coverBg: '#4a4e5e' }, 5),
  p({ title: 'Coming soon', company: 'Wegmans', slug: 'wegmans', status: 'Coming soon', coverBg: '#e7e7e7' }, 6),
  p({ title: 'Coming soon', company: 'ServiceLink', slug: 'servicelink', status: 'Coming soon', coverBg: '#e7e7e7' }, 7),
];

const rt = (s: string) => [{ plain_text: s, href: null, annotations: { bold: false, italic: false, code: false, strikethrough: false, underline: false } }];
const h = (s: string): Block => ({ id: s, type: 'heading_2', heading_2: { rich_text: rt(s) } });
const para = (s: string, id: string): Block => ({ id, type: 'paragraph', paragraph: { rich_text: rt(s) } });
const img = (src: string, id: string): Block => ({ id, type: 'image', image: { type: 'external', external: { url: src }, caption: [] } });

export const mockBlocks: Block[] = [
  h('Overview'),
  para('A short summary of the product, who it serves and what changed because of the work. Two or three sentences is plenty.', 'p1'),
  h('The problem'),
  para("What wasn't working for people, and how you knew. Name the constraint that made it hard.", 'p2'),
  { id: 'cols', type: 'column_list', column_list: {}, children: [
    { id: 'c1', type: 'column', column: {}, children: [img('/mock/shareable-betslip.webp', 'i1')] },
    { id: 'c2', type: 'column', column: {}, children: [img('/mock/live-bet-tracking.webp', 'i2')] },
  ] },
  h('Process'),
  para('The key decisions, the options you weighed, and what you learned from testing with real users.', 'p3'),
  img('/mock/pnc-wealth.webp', 'i3'),
  h('Outcome'),
  para('What shipped and the result it had.', 'p4'),
];
