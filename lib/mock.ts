// Sample data for `npm run preview` (NOTION_MOCK=1). Mirrors the Notion database.
import type { Project, Block } from './notion';
import { site } from './site';

const p = (o: Partial<Project> & Pick<Project, 'title' | 'company' | 'slug'>, i: number): Project => {
  const x: Project = { id: `mock-${i}`, status: 'Published', order: i, role: 'Lead Designer', industry: '', year: '', cover: null,
    myRole: [], team: [], teamSize: '',
    coverBg: '#efefef', coverShadow: false, alt: o.title, ...o };
  const c = site.covers[x.slug]; // same local-cover override as lib/notion.ts
  return c ? { ...x, cover: c.src, coverBg: c.bg, coverShadow: false, alt: c.alt } : x;
};

export const mockProjects: Project[] = [
  p({ title: 'Robotic controls', company: 'Bloomfield', industry: 'Agtech', slug: 'camera-control', cover: '/mock/camera-control.webp',
    myRole: ['I led the full redesign of Bloom Go, the app operators use to run the camera in the field.', 'I also reviewed the whole experience and recommended changes that would make the work easier for customers out in the field.'],
    team: ['Me, Lead Designer', '2 front-end engineers', 'Camera programmer', 'Technicians'] }, 1),
  p({ title: 'Crop Management', company: 'Bloomfield', industry: 'Agtech', slug: 'crop-and-farm-management', cover: '/mock/crop-tablet.webp', coverBg: '#f3f3f3', coverShadow: true,
    myRole: ['I led the redirection of the dashboard, from a system built around crops to one built around detections. That made the data more flexible and more available to the people using it.', 'I also created the product team at Bloomfield, where we discussed next steps and made plans together.'],
    team: ['Me, Lead Designer', 'AI engineers', 'Product managers', 'QA', 'Customer relations'] }, 2),
  p({ title: 'Sports engagement', company: 'Barstool', industry: 'Sports', role: 'Senior Designer', slug: 'sports-engagement', cover: '/mock/shareable-betslip.webp', coverBg: '#dce2e8',
    myRole: ['I was the engagement designer. I looked for the ways people were using the Barstool app, then recommended or designed updates that made the games more enjoyable and easier to use.', 'I also introduced features that would bring customers back more often.', 'I worked with the engagement team to create those plans and carry them out.'],
    team: ['Me, engagement designer', 'Product manager', 'UX lead', 'Junior designer', 'Engineering manager'], teamSize: '5, including me' }, 3),
  p({ title: 'Investment management', company: 'PNC Bank', role: 'Product designer', slug: 'investment-management', status: 'Coming soon', cover: '/mock/pnc-wealth.webp', coverBg: '#4a4e5e' }, 5),
  p({ title: 'Inventory management', company: 'Wegmans', slug: 'wegmans', status: 'Coming soon', coverBg: '#e7e7e7' }, 6),
  p({ title: 'Appraisal scheduling', company: 'ServiceLink', slug: 'servicelink', status: 'Coming soon', coverBg: '#e7e7e7' }, 7),
];

let n = 0;
const rt = (s: string) => [{ plain_text: s, href: null, annotations: { bold: false, italic: false, code: false, strikethrough: false, underline: false } }];
const h = (s: string): Block => ({ id: `b${n++}`, type: 'heading_2', heading_2: { rich_text: rt(s) } });
const para = (s: string): Block => ({ id: `b${n++}`, type: 'paragraph', paragraph: { rich_text: rt(s) } });
const result = (s: string): Block => ({ id: `b${n++}`, type: 'callout', callout: { rich_text: rt(s), icon: { type: 'emoji', emoji: '🎉' } } });
const video = (name: string): Block => ({ id: `b${n++}`, type: 'video', video: { type: 'file', file: { url: `https://files.example/${name}.mp4?sig=1` }, caption: [] } });
const divider = (): Block => ({ id: `b${n++}`, type: 'divider', divider: {} });
const row = (text: Block[], media: Block[]): Block => ({
  id: `b${n++}`, type: 'column_list', column_list: {}, children: [
    { id: `b${n++}`, type: 'column', column: {}, children: text },
    { id: `b${n++}`, type: 'column', column: {}, children: media },
  ],
});

export const mockBlocks: Block[] = [
  para("Bloom Go is the app growers use to connect to Bloomfield's in-field camera. Operators take the camera out to scan specialty crops, and the data helps project product inventory."),
  para("Our users are all over the world, and their experience with technology varies a lot. They're also in the middle of doing a job, so we wanted setup to be as easy as plugging in a microwave. Then there was the field itself. We had to plan for weather, dust, screen brightness, and whatever gear people were wearing."),
  row([
    h('Login by location'),
    para("The people running the camera didn't necessarily work with the back office, so many of them didn't have a login for our product. But they were required to log in before uploading, because that was how we matched each scan to the right client."),
    para("Since these operations are so large that we could use GPS instead. We drew a boundary around each customer's land, and any image with coordinates inside it was assigned to that customer."),
    result("Removed login from the operator's task"),
  ], [video('season-boundary')]),
  divider(),
  row([
    h('Getting setup right every time'),
    para('The person setting up the camera might have done it last season, or it might be their first time. If they got it wrong, it could waste hours of operator and AI processing time and hold up the analytics.'),
    para("We added a mandatory walkthrough, with visual tools and three simple rules: Place the camera an arm's length from the plant, Aim it at the fruiting zone, and Keep it parallel to the plant"),
    para('Setup got faster and more consistent, and errors dropped greatly over time.'),
  ], [video('onboarding-setup')]),
  row([
    h('Designing for the environment'),
    para('The first version of the app had a dark theme, and the glare made it hard to read. The buttons were hard to reach from a cab or handlebars, and harder to press with big gloves on.'),
    result('Entirely removed login complaints'),
  ], [video('screen-reflections')]),
  h('Detecting turns automatically'),
  para('Most crop lanes are long and straight, so we could tell when the camera was turning and switch lanes automatically.'),
  result('Operators have less to do during a scan'),
  divider(),
  h('On-board diagnostics for technicians'),
  para('Technicians can check the camera, GPS and storage from the same tablet.'),
];
