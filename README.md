# Lennar Top-3 Candidate Slate

A desktop-only web application for managing and ranking job candidates using an AI-powered scoring system with role-specific weights, compliance-checked notes, and self-serve interview scheduling.

## Features

### Core Functionality
- **AI-Powered Candidate Scoring**: Sophisticated scoring algorithm with role-specific weights for Build, Sell, and Care positions
- **Top-3 Candidate Slate**: Automatically generates and maintains top 3 candidates with reveal-next functionality
- **Silver Medalists Pool**: Cross-requisition pool of high-performing historical candidates with intelligent recommendations
- **Compliance-Checked Notes**: Real-time filtering to prevent protected class information and PII in notes
- **Self-Serve Scheduling**: Unique links for candidates to select interview time preferences
- **Resume Viewer**: Embedded viewer with download functionality
- **Virtualized Lists**: Efficiently handles 50-100 candidates per requisition

### User Roles
- **Recruiter**: Full access including sending slates, adding notes, managing silver medalists
- **Hiring Manager**: Can interview/decline candidates, view all information, but cannot add to candidate pool

### Data Model
- 9 seeded requisitions (3 per role family: Build, Sell, Care)
- 50-100 procedurally generated candidates per requisition
- 60-90 silver medalists in global pool
- Deterministic seeding for consistent data

## Installation & Setup

```bash
# Clone the repository
git clone [repository-url]
cd lennar-slate

# Install dependencies
npm install

# Start development server
npm run dev
```

The application will be available at `http://localhost:5173`

## Technology Stack

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **Routing**: React Router v6
- **Styling**: Tailwind CSS
- **State Management**: React Context + localStorage
- **Utilities**: date-fns, lodash-es, zod
- **List Virtualization**: react-window
- **Testing**: Vitest

## Architecture

### Project Structure
```
lennar-slate/
├── src/
│   ├── components/       # React components
│   ├── contexts/         # State management
│   ├── data/            # Seed data and generators
│   ├── pages/           # Page components
│   ├── utils/           # Utility functions
│   ├── scoring.ts       # Scoring engine
│   ├── notesFilter.ts   # Compliance filtering
│   ├── silver.ts        # Silver medalist logic
│   └── scheduling.ts    # Interview scheduling
├── tests/               # Unit tests
└── public/             # Static assets
```

### Key Modules

#### Scoring Engine (`src/scoring.ts`)
- Gates: work authorization, commute distance, licenses, shifts
- Features: Skills match, assessment scores, experience, recency, distance, availability
- Role-specific weights for Build, Sell, and Care positions
- Tie-breaking logic: role blend, must-have coverage, application timestamp

#### Notes Filter (`src/notesFilter.ts`)
- Protected class term detection
- PII pattern matching
- Toxicity filtering
- Real-time linting with suggestions

#### Silver Medalists (`src/silver.ts`)
- Cross-requisition candidate pool
- Intelligent recommendations based on requisition requirements
- Add to candidate pool functionality

#### Scheduling (`src/scheduling.ts`)
- Unique token generation
- Link validation and expiration
- Response submission handling

## Usage Guide

### Dashboard
1. View all requisitions grouped by role family
2. Click on any requisition to open the Slate View
3. Switch between Recruiter and Hiring Manager roles

### Slate View
1. Click "Generate Slate" to create initial Top-3
2. Review candidates in the Top-3 cards
3. Actions per candidate:
   - **View Resume**: Opens detailed candidate drawer
   - **Interview**: Creates scheduling link
   - **Decline**: Opens decline modal with reason selection
4. When a candidate is declined, click "Reveal Next" to show the next ranked candidate

### Silver Medalists (Recruiter only)
1. Click "Recommend Silver Medalists" in Slate View
2. Review top 5 recommendations
3. Click "Add to Candidate Pool" to include in requisition

### Interview Scheduling
1. Click "Interview" on a candidate
2. Enter Hiring Manager name and duration
3. Copy the generated link
4. Share with candidate (link valid for 7 days)
5. Track responses in "Scheduling Links" page

### Notes Management
1. Add notes in the Candidate Drawer
2. Real-time compliance checking
3. Blocked content prevents saving
4. Flagged content shows warnings

### Settings
- Configure min/max candidates per requisition (10-200)
- Reset all data to regenerate from seed

## Acceptance Criteria Checklist

✅ Open a req, Send to HM, see snapshot with Top-3
✅ View Resume opens Resume tab with embedded viewer + Download
✅ HM clicks Interview → modal shows unique scheduling link
✅ Decline requires a reason; Top-3 maintains 3 visible by revealing next
✅ Notes editor flags & blocks improper content
✅ Candidate lists render smoothly with virtualization (50-100 per req)
✅ Silver Medalists can be recommended and added to candidate pool
✅ App blocks on mobile widths with explanatory message

## Testing

```bash
# Run unit tests
npm test

# Run tests in watch mode
npm run test:watch
```

Test coverage includes:
- Scoring engine normalization and tie-breakers
- Notes filter compliance checks
- Schedule link state transitions
- Silver medalist recommendation logic

## Data Persistence

All data is stored in browser localStorage:
- Candidates and requisitions
- Slate snapshots and decisions
- Notes and scheduling links
- User preferences and settings

To reset all data, go to Settings → Reset All Data

## Desktop-Only Requirement

The application blocks access on screens < 1024px width with an informative message. This ensures optimal user experience for the complex slate management interface.

## Performance Optimizations

- React-window for virtualized lists (handles 100+ candidates smoothly)
- Deterministic PRNG for consistent candidate generation
- localStorage caching to persist state across sessions
- Lazy loading of candidate details

## Security & Compliance

- Protected class term filtering
- PII detection and redaction
- Sanitized notes with real-time validation
- Job-related content enforcement

## Development Notes

### Adding New Role Families
1. Update `RoleFamily` type in `src/types.ts`
2. Add scoring weights in `src/scoring.ts`
3. Add requisitions in `src/data/requisitions.ts`
4. Update candidate generation in `src/data/candidates.generate.ts`

### Customizing Scoring Weights
Edit the `WEIGHTS` object in `src/scoring.ts`:
```typescript
const WEIGHTS: Record<RoleFamily, WeightConfig> = {
  Build: { SKILLS: 40, ASSESS: 20, ... },
  // Modify weights here
}
```

### Extending Compliance Filters
Add terms to arrays in `src/notesFilter.ts`:
- `protectedTerms`: Protected class references
- `piiPatterns`: Personal information patterns
- `toxicityTerms`: Inappropriate language

## License

Proprietary - Lennar Corporation

## Support

For issues or questions, please contact the development team.