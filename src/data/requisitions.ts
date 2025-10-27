import { Requisition } from '../types';

export const requisitions: Requisition[] = [
  // BUILD — Construction Manager (3 cities)
  {
    reqId: 'R25_0000004344_TX_CC',
    roleFamily: 'Build',
    title: 'Construction Manager',
    city: 'Corpus Christi',
    state: 'TX',
    postedDate: '2025-10-15',
    jobId: 'R25_0000004344',
    category: 'Construction',
    company: 'Lennar',
    jdSummary: 'Oversee home construction; quality control, cost mgmt, schedules, code & safety, vendor coordination, inspections, documentation, cross-team collaboration.',
    responsibilities: [
      'Supervise construction phases ensuring schedule, quality, profitability',
      'Coordinate trade partners; pre-construction through close',
      'Maintain compliance with building codes and safety regulations',
      'Conduct inspections and final walkthroughs',
      'Approve change orders/POs; maintain safety logs',
      'Collaborate with sales and customer care',
      'Ensure SWPPP compliance and site cleanliness'
    ],
    requirements: [
      'HS diploma or GED (college preferred)',
      'Experience in residential construction management preferred',
      'Knowledge of construction practices/codes/blueprints',
      'Proficient with Microsoft Office and construction software',
      'Valid driver\'s license, good record, insurance'
    ],
    mustHaves: ['Vendor/trade management', 'Schedule management', 'Safety & code compliance', 'Blueprint/plan reading', 'Inspection management'],
    niceToHaves: ['Procore or Bluebeam', 'Cost management', 'Punch/warranty coordination'],
    licensesRequired: ['Valid Driver\'s License'],
    shiftRequirements: ['On-site presence', 'Early mornings'],
    commutePolicy: { mode: 'miles', max: 60 },
    salaryRange: { min: 65000, max: 95000 }
  },
  {
    reqId: 'R25_0000004344_TX_SAT',
    roleFamily: 'Build',
    title: 'Construction Manager',
    city: 'San Antonio',
    state: 'TX',
    postedDate: '2025-10-15',
    jobId: 'R25_0000004344_SAT',
    category: 'Construction',
    company: 'Lennar',
    jdSummary: 'Oversee home construction; quality control, cost mgmt, schedules, code & safety, vendor coordination, inspections, documentation, cross-team collaboration.',
    responsibilities: [
      'Supervise construction phases ensuring schedule, quality, profitability',
      'Coordinate trade partners; pre-construction through close',
      'Maintain compliance with building codes and safety regulations',
      'Conduct inspections and final walkthroughs',
      'Approve change orders/POs; maintain safety logs'
    ],
    requirements: [
      'HS diploma or GED (college preferred)',
      'Experience in residential construction management preferred',
      'Knowledge of construction practices/codes/blueprints',
      'Valid driver\'s license, good record, insurance'
    ],
    mustHaves: ['Vendor/trade management', 'Schedule management', 'Safety & code compliance', 'Blueprint/plan reading', 'Inspection management'],
    niceToHaves: ['Procore or Bluebeam', 'Cost management', 'Punch/warranty coordination'],
    licensesRequired: ['Valid Driver\'s License'],
    shiftRequirements: ['On-site presence', 'Early mornings'],
    commutePolicy: { mode: 'miles', max: 60 },
    salaryRange: { min: 65000, max: 95000 }
  },
  {
    reqId: 'R25_0000004344_AZ_PHX',
    roleFamily: 'Build',
    title: 'Construction Manager',
    city: 'Phoenix',
    state: 'AZ',
    postedDate: '2025-10-15',
    jobId: 'R25_0000004344_PHX',
    category: 'Construction',
    company: 'Lennar',
    jdSummary: 'Oversee home construction; quality control, cost mgmt, schedules, code & safety, vendor coordination, inspections, documentation, cross-team collaboration.',
    responsibilities: [
      'Supervise construction phases ensuring schedule, quality, profitability',
      'Coordinate trade partners; pre-construction through close',
      'Maintain compliance with building codes and safety regulations',
      'Conduct inspections and final walkthroughs'
    ],
    requirements: [
      'HS diploma or GED (college preferred)',
      'Experience in residential construction management preferred',
      'Knowledge of construction practices/codes/blueprints'
    ],
    mustHaves: ['Vendor/trade management', 'Schedule management', 'Safety & code compliance', 'Blueprint/plan reading', 'Inspection management'],
    niceToHaves: ['Procore or Bluebeam', 'Cost management', 'Punch/warranty coordination'],
    licensesRequired: ['Valid Driver\'s License'],
    shiftRequirements: ['On-site presence', 'Early mornings'],
    commutePolicy: { mode: 'miles', max: 60 },
    salaryRange: { min: 70000, max: 100000 }
  },

  // CARE — Customer Care Representative (3 cities)
  {
    reqId: 'R25_0000004244_GA_PER',
    roleFamily: 'Care',
    title: 'Customer Care Representative',
    city: 'Perry',
    state: 'GA',
    postedDate: '2025-10-09',
    jobId: 'R25_0000004244',
    category: 'Customer Care/Service',
    company: 'Lennar',
    jdSummary: 'Link between homeowners and trades; orientations; diagnose, schedule & complete warranty service; maintain logs; evaluate partners; drive satisfaction.',
    responsibilities: [
      'Schedule and oversee repairs to completion',
      'Maintain service logs and documentation',
      'Evaluate trade partner performance',
      'Participate in meetings and on-call rotation',
      'Conduct home orientations and walkthroughs',
      'Manage warranty claims and service requests'
    ],
    requirements: [
      'HS diploma or GED (Associate\'s preferred)',
      '1–3 years residential CS or construction preferred',
      'Valid driver\'s license',
      'Strong communication and organization',
      'Basic construction knowledge helpful'
    ],
    mustHaves: ['Warranty/service coordination', 'Customer communication & de-escalation', 'Scheduling trades', 'Basic construction components knowledge', 'Documentation & follow-up'],
    niceToHaves: ['Warranty systems experience', 'Bilingual (job-related)'],
    licensesRequired: ['Valid Driver\'s License'],
    shiftRequirements: ['On-site presence', 'On-call rotation'],
    commutePolicy: { mode: 'miles', max: 60 },
    salaryRange: { min: 45000, max: 65000 }
  },
  {
    reqId: 'R25_0000004244_FL_JAX',
    roleFamily: 'Care',
    title: 'Customer Care Representative',
    city: 'Jacksonville',
    state: 'FL',
    postedDate: '2025-10-09',
    jobId: 'R25_0000004244_JAX',
    category: 'Customer Care/Service',
    company: 'Lennar',
    jdSummary: 'Link between homeowners and trades; orientations; diagnose, schedule & complete warranty service; maintain logs; evaluate partners; drive satisfaction.',
    responsibilities: [
      'Schedule and oversee repairs to completion',
      'Maintain service logs and documentation',
      'Evaluate trade partner performance',
      'Participate in meetings and on-call rotation'
    ],
    requirements: [
      'HS diploma or GED (Associate\'s preferred)',
      '1–3 years residential CS or construction preferred',
      'Valid driver\'s license',
      'Strong communication and organization'
    ],
    mustHaves: ['Warranty/service coordination', 'Customer communication & de-escalation', 'Scheduling trades', 'Basic construction components knowledge', 'Documentation & follow-up'],
    niceToHaves: ['Warranty systems experience', 'Bilingual (job-related)'],
    licensesRequired: ['Valid Driver\'s License'],
    shiftRequirements: ['On-site presence', 'On-call rotation'],
    commutePolicy: { mode: 'miles', max: 60 },
    salaryRange: { min: 48000, max: 68000 }
  },
  {
    reqId: 'R25_0000004244_NV_LV',
    roleFamily: 'Care',
    title: 'Customer Care Representative',
    city: 'Las Vegas',
    state: 'NV',
    postedDate: '2025-10-09',
    jobId: 'R25_0000004244_LV',
    category: 'Customer Care/Service',
    company: 'Lennar',
    jdSummary: 'Link between homeowners and trades; orientations; diagnose, schedule & complete warranty service; maintain logs; evaluate partners; drive satisfaction.',
    responsibilities: [
      'Schedule and oversee repairs to completion',
      'Maintain service logs and documentation',
      'Evaluate trade partner performance',
      'Participate in meetings and on-call rotation'
    ],
    requirements: [
      'HS diploma or GED (Associate\'s preferred)',
      '1–3 years residential CS or construction preferred',
      'Valid driver\'s license'
    ],
    mustHaves: ['Warranty/service coordination', 'Customer communication & de-escalation', 'Scheduling trades', 'Basic construction components knowledge', 'Documentation & follow-up'],
    niceToHaves: ['Warranty systems experience', 'Bilingual (job-related)'],
    licensesRequired: ['Valid Driver\'s License'],
    shiftRequirements: ['On-site presence', 'On-call rotation'],
    commutePolicy: { mode: 'miles', max: 60 },
    salaryRange: { min: 50000, max: 70000 }
  },

  // SELL — New Home Consultant (3 cities)
  {
    reqId: 'R25_0000004192_CA_LAT',
    roleFamily: 'Sell',
    title: 'New Home Consultant',
    city: 'Lathrop',
    state: 'CA',
    postedDate: '2025-10-06',
    jobId: 'R25_0000004192',
    category: 'Sales',
    company: 'Lennar',
    jdSummary: 'Manage purchase process end-to-end; welcome center operations, prospecting, agreements, closings; exceptional experience; maintain models & inventory homes.',
    responsibilities: [
      'Engage visitors; assess needs; follow selling philosophy',
      'Self-generate leads via community & realtor engagement',
      'Maintain market and competitive knowledge',
      'Follow through from first contact to post-close; accurate CRM records',
      'Participate in promotions; maintain models',
      'Achieve sales goals and customer satisfaction targets'
    ],
    requirements: [
      'HS diploma (degree & real estate license preferred)',
      '1–2 years homebuilding or real estate sales preferred',
      'Valid driver\'s license & reliable transportation',
      'Strong communication & service; MS Office proficiency',
      'Ability to work weekends and evenings'
    ],
    mustHaves: ['Lead qualification', 'Consultative selling', 'CRM usage', 'Weekend availability', 'Mortgage basics understanding'],
    niceToHaves: ['Builder sales experience', 'Real estate license'],
    licensesRequired: ['Valid Driver\'s License'],
    shiftRequirements: ['Weekends', 'Evenings'],
    commutePolicy: { mode: 'miles', max: 60 },
    salaryRange: { min: 55000, max: 85000 }
  },
  {
    reqId: 'R25_0000004192_CA_SAC',
    roleFamily: 'Sell',
    title: 'New Home Consultant',
    city: 'Sacramento',
    state: 'CA',
    postedDate: '2025-10-06',
    jobId: 'R25_0000004192_SAC',
    category: 'Sales',
    company: 'Lennar',
    jdSummary: 'Manage purchase process end-to-end; welcome center operations, prospecting, agreements, closings; exceptional experience; maintain models & inventory homes.',
    responsibilities: [
      'Engage visitors; assess needs; follow selling philosophy',
      'Self-generate leads via community & realtor engagement',
      'Maintain market and competitive knowledge',
      'Follow through from first contact to post-close'
    ],
    requirements: [
      'HS diploma (degree & real estate license preferred)',
      '1–2 years homebuilding or real estate sales preferred',
      'Valid driver\'s license & reliable transportation',
      'Strong communication & service'
    ],
    mustHaves: ['Lead qualification', 'Consultative selling', 'CRM usage', 'Weekend availability', 'Mortgage basics understanding'],
    niceToHaves: ['Builder sales experience', 'Real estate license'],
    licensesRequired: ['Valid Driver\'s License'],
    shiftRequirements: ['Weekends', 'Evenings'],
    commutePolicy: { mode: 'miles', max: 60 },
    salaryRange: { min: 58000, max: 90000 }
  },
  {
    reqId: 'R25_0000004192_NV_HEN',
    roleFamily: 'Sell',
    title: 'New Home Consultant',
    city: 'Henderson',
    state: 'NV',
    postedDate: '2025-10-06',
    jobId: 'R25_0000004192_HEN',
    category: 'Sales',
    company: 'Lennar',
    jdSummary: 'Manage purchase process end-to-end; welcome center operations, prospecting, agreements, closings; exceptional experience; maintain models & inventory homes.',
    responsibilities: [
      'Engage visitors; assess needs; follow selling philosophy',
      'Self-generate leads via community & realtor engagement',
      'Maintain market and competitive knowledge'
    ],
    requirements: [
      'HS diploma (degree & real estate license preferred)',
      '1–2 years homebuilding or real estate sales preferred',
      'Valid driver\'s license & reliable transportation'
    ],
    mustHaves: ['Lead qualification', 'Consultative selling', 'CRM usage', 'Weekend availability', 'Mortgage basics understanding'],
    niceToHaves: ['Builder sales experience', 'Real estate license'],
    licensesRequired: ['Valid Driver\'s License'],
    shiftRequirements: ['Weekends', 'Evenings'],
    commutePolicy: { mode: 'miles', max: 60 },
    salaryRange: { min: 52000, max: 80000 }
  }
];