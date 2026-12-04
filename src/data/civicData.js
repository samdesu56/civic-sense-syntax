// Application configuration for CivicSense.
// No hardcoded user reports or fabricated statistics are stored here.
// Real report records will be fetched from Supabase in a future phase.

export const ISSUE_CATEGORIES = [
  {
    id: 'pothole',
    title: 'Pothole / Road Damage',
    description: 'Damaged road surfaces, potholes, and sunken carriageway patches.',
  },
  {
    id: 'streetlight',
    title: 'Streetlight',
    description: 'Non-working streetlamps, flickering fixtures, and unlit footpaths.',
  },
  {
    id: 'garbage',
    title: 'Garbage',
    description: 'Overflowing public waste bins and uncollected roadside refuse.',
  },
  {
    id: 'water',
    title: 'Water Leakage',
    description: 'Leaking supply valves, burst pipelines, and street waterlogging.',
  },
  {
    id: 'other',
    title: 'Other',
    description: 'Other public-infrastructure maintenance or safety issues.',
  },
];

export const CATEGORY_TITLE_MAP = Object.fromEntries(
  ISSUE_CATEGORIES.map((category) => [category.id, category.title])
);

export const REPORT_STATUSES = ['Pending', 'In Progress', 'Resolved'];

export const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Identify an Infrastructure Problem',
    description:
      'Spot a pothole, broken streetlight, overflowing garbage bin, water leak, or related civic hazard.',
  },
  {
    step: '02',
    title: 'Submit Details & Optional Photo',
    description:
      'Choose a category, enter the exact location and description, and attach a supporting photograph.',
  },
  {
    step: '03',
    title: 'Report Appears in the System',
    description:
      'Submitted reports are logged immediately in the public reporting list with an initial Pending status.',
  },
  {
    step: '04',
    title: 'Track Status Updates',
    description:
      'Monitor progress clearly as items move through Pending, In Progress, and Resolved stages.',
  },
];
