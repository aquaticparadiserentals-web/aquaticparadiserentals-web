/* ────────────────────────────────────────────────────────────────────
   Aquatic Paradise Rentals — Staff Academy settings
   Owner: Delroy Stapleton (internal — never shown on the public site)

   These are the starting values. Anything you change in the Academy's
   Owner → Settings screen is saved to the backend and wins over this file.
   ──────────────────────────────────────────────────────────────────── */
window.ACADEMY_CONFIG = {

  // ── 14-DAY EMPLOYEE TRIAL ─────────────────────────────────────────
  trial: {
    lengthDays: 14,
    budgetXCD: 500,              // proposed initial operating budget for the trial

    // Employment terms: OWNER TO CONFIRM. Left blank on purpose, so nobody
    // is shown pay terms that haven't been agreed. Fill these in from
    // Owner → Settings (or here), then tick "Terms approved".
    payBasis: '',                // 'daily' or 'hourly'
    payRateXCD: null,            // e.g. pay per day, or per hour
    paidHoursPerDay: null,       // paid working hours per trial day
    trainingMinutesPerDay: 60,   // mandatory training inside those paid hours
    commissionPct: null,         // null = use the % on the person's Team record in admin
    otherCosts: [],              // e.g. { label: 'Staff T-shirt', amountXCD: 0 }
    termsApproved: false,
    termsNote: '',
  },

  // A lesson quiz passes at this score (percent).
  passMarkPct: 80,

  // Duties a trainee may NOT do alone until the owner signs off the lesson.
  // Shown on the trainee's home screen and the owner dashboard.
  clearances: [
    { id: 'prep',     label: 'Inflate and prepare boards alone',     lesson: 'L04' },
    { id: 'inspect',  label: 'Pass gear as safe to rent',            lesson: 'L05' },
    { id: 'pfd',      label: 'Choose and fit life jackets alone',     lesson: 'L06' },
    { id: 'weather',  label: 'Make the weather go / no-go call',     lesson: 'L07' },
    { id: 'brief',    label: 'Give guest safety briefings alone',    lesson: 'L08' },
    { id: 'handover', label: 'Deliver and hand over gear alone',     lesson: 'L15' },
    { id: 'incident', label: 'Lead the response to an incident',     lesson: 'L20' },
    { id: 'cash',     label: 'Handle and reconcile cash alone',      lesson: 'L23' },
  ],

  // Lesson statuses the owner can set here without the backend (rarely
  // needed — normally set from Owner → Content). Example: { L01: 'published' }
  statusOverrides: {},
};
