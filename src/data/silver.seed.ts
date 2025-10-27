import { Candidate, RoleFamily } from '../types';
import { PRNG } from '../utils/prng';
import { format, subDays } from 'date-fns';

const silverTags = [
  'Runner-up',
  'Great culture fit',
  'Strong technical skills',
  'Assessment strong',
  'Interview excellent',
  'Timing mismatch',
  'Location flexible',
  'High potential'
];

function generateSilverMedalist(
  prng: PRNG,
  index: number,
  roleFamily: RoleFamily
): Candidate {
  const firstNames = [
    'Alexander', 'Olivia', 'Ethan', 'Emma', 'Mason', 'Ava', 'Noah', 'Sophia',
    'Liam', 'Isabella', 'Jacob', 'Mia', 'William', 'Charlotte', 'James', 'Amelia'
  ];

  const lastNames = [
    'Peterson', 'Cooper', 'Reed', 'Bailey', 'Bell', 'Murphy', 'Rivera', 'Cook',
    'Morgan', 'Rogers', 'Patterson', 'Hughes', 'Flores', 'Washington', 'Butler', 'Simmons'
  ];

  const states = ['TX', 'CA', 'AZ', 'GA', 'FL', 'NV'];
  const stateData: Record<string, string[]> = {
    TX: ['Houston', 'Dallas', 'Austin', 'San Antonio'],
    CA: ['Sacramento', 'Los Angeles', 'San Diego', 'Lathrop'],
    AZ: ['Phoenix', 'Tucson', 'Mesa', 'Scottsdale'],
    GA: ['Atlanta', 'Perry', 'Columbus', 'Macon'],
    FL: ['Jacksonville', 'Miami', 'Tampa', 'Orlando'],
    NV: ['Las Vegas', 'Henderson', 'Reno', 'Paradise']
  };

  const firstName = prng.choice(firstNames);
  const lastName = prng.choice(lastNames);
  const state = prng.choice(states);
  const city = prng.choice(stateData[state]);

  // Silver medalists typically have good scores (they were runner-ups)
  const overallPercentile = prng.randomFloat(0.65, 0.92);

  // Generate strong subscales based on role
  const subscales: Record<string, number> = {};
  if (roleFamily === 'Build') {
    subscales.safety = prng.randomFloat(0.70, 0.95);
    subscales.problemSolving = prng.randomFloat(0.65, 0.95);
    subscales.conscientiousness = prng.randomFloat(0.65, 0.95);
  } else if (roleFamily === 'Sell') {
    subscales.salesDrive = prng.randomFloat(0.70, 0.95);
    subscales.serviceOrientation = prng.randomFloat(0.65, 0.95);
    subscales.problemSolving = prng.randomFloat(0.60, 0.90);
  } else { // Care
    subscales.serviceOrientation = prng.randomFloat(0.70, 0.95);
    subscales.conscientiousness = prng.randomFloat(0.65, 0.95);
    subscales.problemSolving = prng.randomFloat(0.60, 0.90);
  }

  // Generate skills based on role
  const roleSkills: Record<RoleFamily, string[]> = {
    Build: [
      'Vendor/trade management', 'Schedule management', 'Safety & code compliance',
      'Blueprint/plan reading', 'Inspection management', 'Procore or Bluebeam',
      'Cost management', 'Punch/warranty coordination'
    ],
    Sell: [
      'Lead qualification', 'Consultative selling', 'CRM usage',
      'Weekend availability', 'Mortgage basics understanding',
      'Builder sales experience', 'Closing techniques', 'Market analysis'
    ],
    Care: [
      'Warranty/service coordination', 'Customer communication & de-escalation',
      'Scheduling trades', 'Basic construction components knowledge',
      'Documentation & follow-up', 'Warranty systems experience', 'Conflict resolution'
    ]
  };

  const skillCount = prng.randomInt(4, 7);
  const parsedSkills = prng.sample(roleSkills[roleFamily], skillCount);

  // Good experience for silver medalists
  const experienceYearsRelevant = prng.randomInt(2, 10);
  const lastRelevantMonthsAgo = prng.randomInt(0, 12); // More recent

  // Build resume text
  const bullets: string[] = [
    `${experienceYearsRelevant} years of experience in ${roleFamily === 'Build' ? 'construction management' : roleFamily === 'Sell' ? 'new home sales' : 'customer care'}`,
    `Previously finalist for ${roleFamily} role at major homebuilder`,
    `Strong assessment scores with ${Math.floor(overallPercentile * 100)}th percentile overall`
  ];

  parsedSkills.forEach(skill => {
    bullets.push(`Demonstrated expertise in ${skill.toLowerCase()}`);
  });

  bullets.push('Available for immediate start');
  bullets.push('Willing to relocate for the right opportunity');

  return {
    candId: `SILVER_${roleFamily}_${index.toString().padStart(3, '0')}`,
    name: `${firstName} ${lastName}`,
    email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@email.com`,
    phone: `555-${prng.randomInt(100, 999)}-${prng.randomInt(1000, 9999)}`,
    location: {
      city,
      state,
      milesToWorksite: prng.randomInt(10, 45),
      minutesToWorksite: prng.randomInt(15, 55),
      relocation: true
    },
    workAuth: prng.choice(['US Citizen', 'Green Card Holder']),
    earliestStart: format(subDays(new Date(), prng.randomInt(-7, 14)), 'yyyy-MM-dd'),
    licenses: ['Valid Driver\'s License'],
    availability: roleFamily === 'Sell'
      ? ['Weekends', 'Evenings']
      : roleFamily === 'Build'
        ? ['On-site presence', 'Early mornings']
        : ['On-site presence', 'On-call rotation'],
    desiredComp: prng.randomInt(55000, 85000),
    resumeText: bullets.map(b => `• ${b}`).join('\n'),
    parsedSkills,
    roleAlignment: [roleFamily],
    experienceYearsRelevant,
    lastRelevantMonthsAgo,
    assessment: {
      provider: 'Paradox',
      date: format(subDays(new Date(), prng.randomInt(1, 60)), 'yyyy-MM-dd'),
      overallPercentile,
      subscales
    },
    isSilverMedalist: true,
    silverSourceReqId: `R24_HIST_${roleFamily}_${prng.randomInt(1000, 9999)}`,
    silverTags: prng.sample(silverTags, prng.randomInt(1, 2)),
    applicationTimestamp: format(
      subDays(new Date(), prng.randomInt(30, 90)),
      "yyyy-MM-dd'T'HH:mm:ss"
    )
  };
}

export function generateSilverMedalists(): Candidate[] {
  const prng = new PRNG('SILVER_SEED_2025');
  const silverMedalists: Candidate[] = [];

  // Generate 60-90 silver medalists across all role families
  const totalCount = prng.randomInt(60, 90);

  // Distribute across role families
  const distribution = {
    Build: Math.floor(totalCount * 0.35),
    Sell: Math.floor(totalCount * 0.35),
    Care: Math.floor(totalCount * 0.3)
  };

  let index = 0;
  for (const [roleFamily, count] of Object.entries(distribution)) {
    for (let i = 0; i < count; i++) {
      silverMedalists.push(
        generateSilverMedalist(prng, index++, roleFamily as RoleFamily)
      );
    }
  }

  return silverMedalists;
}