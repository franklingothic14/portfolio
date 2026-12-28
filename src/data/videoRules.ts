export const API_URL = 'https://vimeo.franklingothic14.workers.dev';
export const EMAIL = 'romanskrypnyk@tutamail.com';
export const CATEGORY_ORDER = ['NGO', 'Ads', 'Doc', 'OTHER_PROJECTS'];
export const CATEGORY_LABELS: Record<string, string> = { ngo: 'NGO', ads: 'Ads', doc: 'Docs', other_projects: 'Other' };

export const HIDDEN_PATTERNS = [
  'main_headway-rem-1_1', 'template_14151', 'template_updown', 'голодомор', 'banksy',
  'main_headway', 'template_', 'aidentyka_anim', '03_anim_ccor', 'ad for app',
  'identika animation', 'identika_animation', 'teaser_en_square'
];

export interface VideoRule { match: string; title: string; description?: string; order: number }
export const VIDEO_RULES: VideoRule[] = [
  { match: 'explainer_un_women', title: 'Animated Explainer for UN Women', description: 'Motion design and animation created in collaboration with a scriptwriter and editor.', order: 10 },
  { match: 'explainer for government', title: 'Explainer Video — Ministry for Restoration of Ukraine', description: 'Informational motion graphics explainer created for the Ministry for Restoration of Ukraine.', order: 20 },
  { match: 'vests_main', title: 'Animated Explainer for UkraineWorld', description: 'Motion graphics explainer produced for the English-language media outlet UkraineWorld.', order: 30 },
  { match: 'pidsumky_roky_cor-completely', title: 'Year-in-Review Corporate Video — Internews Ukraine', description: 'Annual wrap-up motion video highlighting key milestones and achievements for Internews Ukraine.', order: 40 },
  { match: 'trailer for online-course', title: 'Online Course Promo Trailer', description: 'Dynamic promotional trailer edited from existing live-action footage, enhanced with motion graphics and pacing.', order: 50 },
  { match: 'concept-animatic', title: 'Concept Animatic — Playrix Ad', description: 'Pre-production animatic created to test pacing, storytelling, and visual flow before full-scale ad production.', order: 60 },
  { match: 'unity_township_ad', title: 'Unity 3D Game Creative — Playrix', description: 'Created entirely in 3D using Unity.', order: 70 },
  { match: '1080x1920_ts', title: 'Mobile Game Ad Creative — Playrix', description: 'Mobile game ad creative — animation, VFX, and editing.', order: 80 },
  { match: '1080x1920_ph', title: 'Mobile Game Ad Creative — Playrix', description: 'Mobile game ad creative — animation, VFX, and editing.', order: 80 },
  { match: 'snapinsta.app_video', title: 'Short-form editing for Ukraїner', order: 90 },
  { match: 'gouk0rj1', title: 'Concept, filming & editing for a charity foundation (co-production)', order: 100 },
  { match: '8e7342e3', title: 'Documentary on local activists for Radio Svoboda (co-production)', order: 110 },
  { match: '58f93b1c', title: 'Documentary on local activists for Radio Svoboda (co-production)', order: 110 }
];

const LOOKALIKE: Record<string, string> = { а:'a', в:'b', е:'e', к:'k', м:'m', н:'h', о:'o', р:'p', с:'c', т:'t', у:'y', х:'x', і:'i', ї:'i', ј:'j', ѕ:'s' };
const norm = (value: unknown) => String(value ?? '').normalize('NFKC').replace(/[’‘`ʼ′´]/g, "'").replace(/\s+/g, ' ').trim().toLowerCase();
export const compact = (value: unknown) => norm(value).replace(/[^\p{L}\p{N}]+/gu, '').replace(/[\u0400-\u04FF]/g, ch => LOOKALIKE[ch] || ch);
export const categoryLabel = (category: string) => CATEGORY_LABELS[category.toLowerCase()] || category;

