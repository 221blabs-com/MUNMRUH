/**
 * Every fact on the site comes from the two documents the MRU MUN Club supplied:
 *  - "Youth Policy Conclave — Proposal" (Executive Board, 2 December 2026)
 *  - "India: National Political Parties — MUN Reference Sheet" (19 December 2026)
 * Edit here and the site, emails, tickets and admin all follow.
 */

export const EVENT = {
  name: 'Youth Policy Conclave',
  fullName: 'Youth Policy Conclave 2026',
  short: 'YPC 2026',
  kind: 'Mega Youth Parliament Simulation',
  format: 'Lok Sabha simulation',
  tagline: ['Debate.', 'Deliberate.', 'Drive change.'],
  summary:
    'A flagship, full-day parliamentary simulation modelled on the Indian Lok Sabha, where 250 student delegates from every school of Malla Reddy University draft, debate and vote on policy built around the UN Sustainable Development Goals.',
  date: '24 December 2026',
  dateShort: 'Dec 24, 2026',
  day: 'Thursday',
  time: '09:00 AM – 04:00 PM',
  /** ISO instants in IST, used for the countdown and calendar. */
  startsAt: '2026-12-24T09:00:00+05:30',
  endsAt: '2026-12-24T16:00:00+05:30',
  venue: 'Auditorium, 7th Block',
  campus: 'Malla Reddy University',
  address: 'Maisammaguda, Dhulapally, Secunderabad, Telangana 500100',
  capacity: 250,
  host: 'Model United Nations (MUN) Club, Malla Reddy University',
  hostShort: 'MRU MUN Club',
  secretariat: 'Executive Secretariat',
  email: 'mrumunclub@gmail.com',
  people: [
    { name: 'Lokesh Singh Chouhan', role: 'President, MRU MUN Club' },
    { name: 'Dr. J. Pradeep Kumar', role: 'Faculty Coordinator · AIML Incharge, FED' },
  ],
} as const;

/** Team size for one delegation. */
export const TEAM = { min: 2, max: 5 } as const;

export const STATS = [
  { value: '250', label: 'Student delegates' },
  { value: '3', label: 'Parliamentary sessions' },
  { value: '5', label: 'SDGs on the order paper' },
  { value: '7', label: 'Hours in the House' },
] as const;

export type AgendaItem = { time: string; title: string; detail: string; kind: 'session' | 'ceremony' | 'break' };

/** Section 5 of the proposal — the order of business. */
export const AGENDA: AgendaItem[] = [
  { time: '09:00 – 09:30', title: 'Delegate Registration', detail: 'Kit handout and bench allocation at the Auditorium, 7th Block.', kind: 'ceremony' },
  { time: '09:30 – 10:00', title: 'Inaugural Ceremony', detail: "Address by university leadership and the Speaker's opening remarks.", kind: 'ceremony' },
  { time: '10:00 – 11:30', title: 'Session I · Question Hour', detail: 'Ministerial interpellation and supplementary enquiries. Cabinet ministers defend their portfolios on the floor.', kind: 'session' },
  { time: '11:30 – 11:45', title: 'Short Recess', detail: 'Informal caucus transition. Blocs regroup and whip their members.', kind: 'break' },
  { time: '11:45 – 01:00', title: 'Session II · Zero Hour & Bill Tabling', detail: 'Urgent matters raised without notice, followed by the tabling of the Draft SDG Policy Bill.', kind: 'session' },
  { time: '01:00 – 02:00', title: 'Lunch Recess', detail: 'The House rises for lunch.', kind: 'break' },
  { time: '02:00 – 03:15', title: 'Session III · Calling Attention & Division', detail: 'Calling attention motions, then clause-by-clause division voting on the bill.', kind: 'session' },
  { time: '03:15 – 04:00', title: 'Valedictory Session', detail: "'Best Parliamentarian' awards and certificate distribution.", kind: 'ceremony' },
];

/** Section 3 of the proposal. Colours are the official UN SDG palette. */
export const SDGS = [
  { n: 8, name: 'Decent Work & Economic Growth', color: '#A21942', body: 'Youth entrepreneurship incentives, formalisation of employment avenues and domestic market innovation.' },
  { n: 9, name: 'Industry, Innovation & Infrastructure', color: '#FD6925', body: 'Indigenous research incentives, digital public goods and institutional mechanisms that empower youth-led tech startups.' },
  { n: 11, name: 'Sustainable Cities & Communities', color: '#FD9D24', body: 'Civic urban governance, modernised public transit and resilient municipal infrastructure planning.' },
  { n: 13, name: 'Climate Action', color: '#3F7E44', body: 'Net-zero roadmaps, national renewable transition benchmarks and sustainable resource protection mandates.' },
  { n: 16, name: 'Peace, Justice & Strong Institutions', color: '#00689D', body: 'Constitutional decorum, parliamentary checks and balances, legislative ethics and transparent governance.' },
] as const;

/** Section 4 of the proposal. */
export const OUTCOMES = [
  { title: 'Applied statutory drafting', body: 'Move past theory: draft operative statutory clauses, table amendments and navigate division voting on the floor.' },
  { title: 'Executive realism & accountability', body: 'Delegates designated Cabinet Ministers defend executive decisions, ministerial allocations and policy roadmaps during Question Hour.' },
  { title: 'Bipartisan consensus-building', body: 'Structured negotiation across party blocs to forge workable compromises on contentious national challenges.' },
  { title: 'Empirical research & critical debate', body: 'Evaluate national datasets, white papers and constitutional precedents to build sound parliamentary arguments.' },
] as const;

/** Who sits where in the simulated House. */
export const BENCHES = [
  { name: 'The Chair', body: "The Speaker presides, keeps decorum and calls the House to order. Run by the MUN Club's Executive Board." },
  { name: 'Treasury Benches', body: 'The government of the day. Moves the Draft SDG Policy Bill and answers for it through Question Hour.' },
  { name: 'Executive Ministries', body: 'Cabinet Ministers drawn from the Treasury who hold portfolios and face interpellation from the floor.' },
  { name: 'Opposition Benches', body: 'Scrutinise, question and amend. Raise Zero Hour matters and calling attention motions.' },
] as const;

export type Party = {
  id: string;
  name: string;
  abbr: string;
  /** Seat colour on the 3D House map. Distinct shades, chosen for contrast on the dark chamber. */
  color: string;
  kind: 'national' | 'movement';
};

/**
 * Section 1 of the reference sheet: the six ECI-recognised national parties, in the
 * sheet's order. Section 2: CJP, listed separately — it is a youth-led pressure
 * movement, not a seventh recognised national party.
 */
export const PARTIES: Party[] = [
  { id: 'aap', name: 'Aam Aadmi Party', abbr: 'AAP', color: '#6D7BFF', kind: 'national' },
  { id: 'bsp', name: 'Bahujan Samaj Party', abbr: 'BSP', color: '#3E58C9', kind: 'national' },
  { id: 'bjp', name: 'Bharatiya Janata Party', abbr: 'BJP', color: '#F28C28', kind: 'national' },
  { id: 'cpim', name: 'Communist Party of India (Marxist)', abbr: 'CPI(M)', color: '#E0413A', kind: 'national' },
  { id: 'inc', name: 'Indian National Congress', abbr: 'INC', color: '#27B7E8', kind: 'national' },
  { id: 'npp', name: "National People's Party", abbr: 'NPP', color: '#E9C93B', kind: 'national' },
  { id: 'cjp', name: 'Cockroach Janta Party', abbr: 'CJP', color: '#B07A52', kind: 'movement' },
];

export const partyById = (id: string) => PARTIES.find((p) => p.id === id);

/**
 * Schools of Malla Reddy University — the same codes the Saathi NSS registration
 * uses. Delegates can also type their own if theirs is not listed.
 */
export const SCHOOLS = [
  { code: 'SOE', name: 'School of Engineering' },
  { code: 'SOS', name: 'School of Sciences' },
  { code: 'SOAHS', name: 'School of Allied & Healthcare Sciences' },
  { code: 'SOMC', name: 'School of Management & Commerce' },
  { code: 'SOA', name: 'School of Agricultural Sciences' },
] as const;

/** Suggestions only — the department field accepts free text. */
export const DEPARTMENTS = [
  'CSE',
  'CSE (AI & ML)',
  'CSE (Data Science)',
  'CSE (Cyber Security)',
  'CSE (IoT)',
  'Information Technology',
  'ECE',
  'EEE',
  'Mechanical',
  'Civil',
  'Aeronautical',
  'BBA',
  'MBA',
  'B.Com',
  'B.Sc',
  'Pharmacy',
  'Agriculture',
] as const;

/** What every delegate gets with the pass. Shown on the home page, register page, FAQ and emails. */
export const INCLUSIONS = [
  { key: 'kit', title: 'Delegate kit', detail: 'Handed out at the registration desk with your bench allocation.' },
  { key: 'certificate', title: 'Hard-copy certificate', detail: 'A printed certificate of participation, presented at the valedictory session.' },
  { key: 'refreshments', title: 'Refreshments', detail: 'Served through the day of the sitting.' },
] as const;
