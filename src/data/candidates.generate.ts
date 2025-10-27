import { Candidate, Requisition, RoleFamily } from '../types';
import { PRNG } from '../utils/prng';
import { format, subDays } from 'date-fns';

// Name lists for generation
const firstNames = [
  'James', 'Mary', 'Robert', 'Patricia', 'John', 'Jennifer', 'Michael', 'Linda',
  'William', 'Elizabeth', 'David', 'Barbara', 'Richard', 'Susan', 'Joseph', 'Jessica',
  'Thomas', 'Sarah', 'Christopher', 'Karen', 'Charles', 'Lisa', 'Daniel', 'Nancy',
  'Matthew', 'Betty', 'Anthony', 'Helen', 'Carlos', 'Maria', 'Luis', 'Rosa',
  'Jose', 'Ana', 'Juan', 'Sofia', 'Diego', 'Isabella', 'Marcus', 'Ashley'
];

const lastNames = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis',
  'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson',
  'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Perez', 'Thompson',
  'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson', 'Walker'
];

const cities = {
  TX: ['Houston', 'Austin', 'Dallas', 'San Antonio', 'Corpus Christi', 'Fort Worth', 'Arlington', 'Plano'],
  CA: ['Los Angeles', 'San Diego', 'Sacramento', 'San Jose', 'Fresno', 'Lathrop', 'Stockton', 'Oakland'],
  AZ: ['Phoenix', 'Tucson', 'Mesa', 'Chandler', 'Scottsdale', 'Glendale', 'Gilbert', 'Tempe'],
  GA: ['Atlanta', 'Perry', 'Macon', 'Columbus', 'Augusta', 'Savannah', 'Warner Robins', 'Albany'],
  FL: ['Jacksonville', 'Miami', 'Tampa', 'Orlando', 'St. Petersburg', 'Hialeah', 'Tallahassee', 'Fort Lauderdale'],
  NV: ['Las Vegas', 'Henderson', 'Reno', 'North Las Vegas', 'Sparks', 'Carson City', 'Paradise', 'Spring Valley']
};

const workAuthOptions = [
  'US Citizen',
  'Green Card Holder',
  'H1B Visa',
  'Work Authorization'
];

const extraSkills = {
  Build: [
    'OSHA 30', 'Project scheduling', 'Subcontractor management', 'Quality control',
    'Budget tracking', 'Permit processing', 'Construction defect resolution', 'Site safety management',
    'Material procurement', 'Lean construction', 'BIM coordination', 'Residential codes'
  ],
  Sell: [
    'Closing techniques', 'Objection handling', 'Community outreach', 'Market analysis',
    'Sales presentations', 'Contract negotiation', 'Customer relationship management',
    'Digital marketing', 'Open house management', 'Financing options', 'Upgrade sales', 'Realtor relations'
  ],
  Care: [
    'Conflict resolution', 'Home systems knowledge', 'Vendor management', 'Quality assurance',
    'Customer satisfaction', 'Warranty administration', 'Home inspection basics',
    'Service scheduling', 'Emergency response', 'Documentation skills', 'Training delivery', 'Process improvement'
  ]
};

function generateResumeText(skills: string[], roleFamily: RoleFamily, expYears: number, prng: PRNG): string {
  const bullets: string[] = [];

  // Add role-specific experience
  if (roleFamily === 'Build') {
    if (expYears > 5) {
      bullets.push('Senior Construction Manager with ' + expYears + ' years overseeing residential projects');
    } else {
      bullets.push('Construction professional with ' + expYears + ' years in residential building');
    }

    skills.forEach(skill => {
      if (skill.includes('Vendor') || skill.includes('trade')) {
        bullets.push('Managed 15+ trade partners across multiple job sites ensuring quality and schedule adherence');
      }
      if (skill.includes('Schedule')) {
        bullets.push('Maintained on-time delivery for 95% of projects through effective schedule management');
      }
      if (skill.includes('Safety')) {
        bullets.push('Zero safety incidents across 50+ home builds with strict OSHA compliance');
      }
      if (skill.includes('Blueprint')) {
        bullets.push('Expert in reading and interpreting architectural plans and construction drawings');
      }
      if (skill.includes('Inspection')) {
        bullets.push('Conducted 500+ quality inspections ensuring code compliance and customer satisfaction');
      }
    });
  } else if (roleFamily === 'Sell') {
    if (expYears > 3) {
      bullets.push('Top-performing New Home Sales Consultant with ' + expYears + ' years in residential real estate');
    } else {
      bullets.push('Sales professional with ' + expYears + ' years experience in new home sales');
    }

    skills.forEach(skill => {
      if (skill.includes('Lead')) {
        bullets.push('Generated and qualified 100+ leads monthly through proactive outreach');
      }
      if (skill.includes('Consultative')) {
        bullets.push('Expert in consultative selling approach, matching buyers with ideal homes');
      }
      if (skill.includes('CRM')) {
        bullets.push('Proficient in Salesforce CRM, maintaining detailed customer records and pipeline');
      }
      if (skill.includes('Weekend')) {
        bullets.push('Flexible schedule including weekends and evenings to meet customer needs');
      }
      if (skill.includes('Mortgage')) {
        bullets.push('Strong knowledge of mortgage products and financing options for homebuyers');
      }
    });
  } else { // Care
    if (expYears > 4) {
      bullets.push('Experienced Customer Care Specialist with ' + expYears + ' years in warranty service');
    } else {
      bullets.push('Customer service professional with ' + expYears + ' years in residential support');
    }

    skills.forEach(skill => {
      if (skill.includes('Warranty')) {
        bullets.push('Coordinated 200+ warranty service requests with 98% customer satisfaction');
      }
      if (skill.includes('Customer communication')) {
        bullets.push('Expert at de-escalation and maintaining positive customer relationships');
      }
      if (skill.includes('Scheduling')) {
        bullets.push('Efficiently scheduled and coordinated multiple trade partners for timely repairs');
      }
      if (skill.includes('construction components')) {
        bullets.push('Solid understanding of home systems including HVAC, plumbing, and electrical');
      }
      if (skill.includes('Documentation')) {
        bullets.push('Meticulous documentation and follow-up ensuring all issues resolved completely');
      }
    });
  }

  // Add some generic professional bullets
  bullets.push('Strong communication and interpersonal skills');
  bullets.push('Detail-oriented with excellent organizational abilities');
  bullets.push('Proficient in Microsoft Office Suite and industry-specific software');

  return bullets.join('\n• ');
}

function generateDataUrl(text: string): string {
  // Create a simple text-based "PDF" data URL
  const content = btoa(unescape(encodeURIComponent(text)));
  return `data:application/pdf;base64,${content}`;
}

export function generateCandidatesForReq(req: Requisition, min = 50, max = 100): Candidate[] {
  const prng = new PRNG(req.reqId);
  const count = prng.randomInt(min, max);
  const candidates: Candidate[] = [];

  const stateCities = cities[req.state as keyof typeof cities] || cities.TX;

  console.log('Generating candidates for req:', req.reqId, 'count:', count);
  console.log('firstNames array length:', firstNames.length);
  console.log('lastNames array length:', lastNames.length);

  for (let i = 0; i < count; i++) {
    const firstName = prng.choice(firstNames) || 'John';
    const lastName = prng.choice(lastNames) || 'Doe';

    if (!firstName || !lastName) {
      console.error('PRNG choice failed!', { firstName, lastName, i });
    }
    const candId = `CAND_${req.reqId}_${i.toString().padStart(4, '0')}`;

    // Location and distance
    const city = prng.random() < 0.7 ? req.city : prng.choice(stateCities);
    const isLocal = city === req.city;
    const milesToWorksite = isLocal
      ? prng.randomInt(5, 35)
      : prng.randomInt(25, 75);
    const minutesToWorksite = Math.floor(milesToWorksite * prng.randomFloat(1.2, 1.8));

    // Experience
    const experienceYearsRelevant = Math.floor(prng.random() * prng.random() * 12); // Bias towards lower
    const lastRelevantMonthsAgo = prng.randomInt(0, 48);

    // Assessment scores
    const overallPercentile = prng.randomFloat(0.30, 0.95);
    const subscales: Record<string, number> = {};

    if (req.roleFamily === 'Build') {
      subscales.safety = prng.randomFloat(0.35, 0.95);
      subscales.problemSolving = prng.randomFloat(0.35, 0.95);
      subscales.conscientiousness = prng.randomFloat(0.35, 0.95);
    } else if (req.roleFamily === 'Sell') {
      subscales.salesDrive = prng.randomFloat(0.35, 0.95);
      subscales.serviceOrientation = prng.randomFloat(0.35, 0.95);
      subscales.problemSolving = prng.randomFloat(0.35, 0.95);
    } else { // Care
      subscales.serviceOrientation = prng.randomFloat(0.35, 0.95);
      subscales.conscientiousness = prng.randomFloat(0.35, 0.95);
      subscales.problemSolving = prng.randomFloat(0.35, 0.95);
    }

    // Skills - mix of must-haves, nice-to-haves, and extras
    const mustHaveCount = prng.randomInt(
      Math.floor(req.mustHaves.length * 0.3),
      req.mustHaves.length
    );
    const niceHaveCount = prng.randomInt(0, req.niceToHaves.length);
    const extraCount = prng.randomInt(0, 3);

    const parsedSkills = [
      ...prng.sample(req.mustHaves, mustHaveCount),
      ...prng.sample(req.niceToHaves, niceHaveCount),
      ...prng.sample(extraSkills[req.roleFamily], extraCount)
    ];

    // Licenses - most have required, some missing
    const hasRequiredLicense = prng.random() > 0.15;
    const licenses = hasRequiredLicense ? [...req.licensesRequired] : [];
    if (prng.random() > 0.7 && req.roleFamily === 'Sell') {
      licenses.push('Real Estate License');
    }

    // Availability - most have required shifts
    const hasRequiredShifts = prng.random() > 0.1;
    const availability = hasRequiredShifts
      ? [...req.shiftRequirements]
      : prng.sample(req.shiftRequirements, Math.max(1, req.shiftRequirements.length - 1));

    // Work auth - most are good
    const workAuth = prng.random() > 0.05
      ? prng.choice(['US Citizen', 'Green Card Holder'])
      : prng.choice(workAuthOptions);

    // Resume
    const resumeText = generateResumeText(parsedSkills, req.roleFamily, experienceYearsRelevant, prng);
    const hasResumeFile = prng.random() < 0.3;

    const candidate: Candidate = {
      candId,
      name: `${firstName} ${lastName}`,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@email.com`,
      phone: `555-${prng.randomInt(100, 999)}-${prng.randomInt(1000, 9999)}`,
      location: {
        city,
        state: req.state,
        milesToWorksite,
        minutesToWorksite,
        relocation: milesToWorksite > 50 ? prng.random() > 0.5 : false
      },
      workAuth,
      earliestStart: format(subDays(new Date(), prng.randomInt(-30, 60)), 'yyyy-MM-dd'),
      licenses,
      availability,
      desiredComp: req.salaryRange
        ? prng.randomInt(req.salaryRange.min - 5000, req.salaryRange.max + 10000)
        : prng.randomInt(45000, 95000),
      resumeText: `• ${resumeText}`,
      ...(hasResumeFile && {
        resumeUrl: generateDataUrl(resumeText),
        resumeFileName: `${firstName}_${lastName}_Resume.pdf`
      }),
      parsedSkills,
      roleAlignment: [req.roleFamily],
      experienceYearsRelevant,
      lastRelevantMonthsAgo,
      assessment: {
        provider: 'Paradox',
        date: format(subDays(new Date(), prng.randomInt(1, 30)), 'yyyy-MM-dd'),
        overallPercentile,
        subscales
      },
      applicationTimestamp: format(
        subDays(new Date(), prng.randomInt(1, 30)),
        "yyyy-MM-dd'T'HH:mm:ss"
      )
    };

    candidates.push(candidate);
  }

  return candidates;
}