/* ────────────────────────────────────────────────────────────────────
   Aquatic Paradise Rentals — Staff Academy content (v1)
   Owner: Delroy Stapleton (internal)

   Every lesson here ships as UNPUBLISHED. Trainees only see a lesson after
   the owner approves it in Academy → Owner → Content. Lessons marked
   safety:true also need a qualified safety reviewer's name recorded first.

   Image kinds (shown as a label on every picture):
     business      – a real Aquatic Paradise photo
     manufacturer  – the maker's product photo for a model in our fleet
     illustration  – drawn instructional example, not a photo
     screenshot    – a real screen of our app, filled with demo data
     sandbox       – the training sandbox (practice only, not the live app)
     owner         – a photo or video the owner uploaded in the Studio
   ──────────────────────────────────────────────────────────────────── */
(function () {
  const ph = (name, alt, kind = 'manufacturer') => ({ src: `img/academy/photo/${name}-960.webp`, sm: `img/academy/photo/${name}-480.webp`, alt, kind });
  const sv = (name, alt, kind = 'illustration') => ({ src: `img/academy/${name}.svg`, alt, kind });
  const sh = (name, alt, kind = 'screenshot') => ({ src: `img/academy/shots/${name}-960.webp`, sm: `img/academy/shots/${name}-480.webp`, alt, kind });

  // ── EQUIPMENT LIBRARY ───────────────────────────────────────────────
  // inventory: the category used in the INVENTORY sheet (admin → Fleet).
  // specs.owner: facts the owner has recorded (OPERATIONS.md). Nothing here
  // is a manufacturer specification until the owner enters it from the
  // label or manual and ticks it verified in the Studio.
  const equipment = [
    {
      id: 'sup', name: 'Paddleboards (inflatable SUP)', group: 'Boards & boats', code: 'PB-', inventory: 'paddle-board', service: 'SUP',
      keywords: 'paddle board sup isup inflatable board rainbow snake sea turtle horizon manta ray sunshine',
      photos: {
        front: ph('sup-sage', 'Green Sea Turtle style inflatable paddleboard shown from the top with its paddle, pump, fins and bag'),
        side: null,
        setup: [ph('hero', 'Four of our inflated paddleboards on the sand at the beach, ready for guests', 'business')],
        more: [ph('sup-blue', 'Blue inflatable paddleboard with its accessories, from the top'), ph('sup-tiki', 'White Tiki inflatable paddleboard with paddle, fin and pump'), ph('sup-grey', 'Grey inflatable paddleboard with turtle print, top and bottom view')],
      },
      diagram: sv('dg-isup', 'Labelled drawing of an inflatable paddleboard from the top and the side'),
      components: ['Nose (front)', 'Tail (back)', 'Deck pad (where you stand)', 'Carry handle (middle)', 'Bungee cords (front)', 'D-rings (clip points)', 'Valve (near the tail)', 'Fin box (under the tail)', 'Fin', 'Leash plug (tail)', 'Rails (the sides)'],
      prep: ['Unroll on smooth ground, valve end near you, away from shells and rocks.', 'Open the valve cap. Push the pin and turn it so it sits UP (closed).', 'Screw the pump hose on snug.', 'Pump to the pressure printed on the board beside the valve. Never go above the maximum printed there.', 'Unscrew the hose, close the valve cap.', 'Fit the board\'s own fin and leash. Set the board\'s own paddle.'],
      inspect: ['Board is firm all over — press with your thumb, it barely dents.', 'Listen and feel round the valve and seams for hissing.', 'Valve cap closes and the valve is free of sand.', 'Fin box is not cracked; the fin locks in.', 'D-rings and handle are firmly glued.', 'Leash cord is not cut; ankle strap still grips.', 'Deck pad is not peeling.'],
      damage: [sv('dmg-board', 'Drawing of common paddleboard damage: seam lifting, pinhole leak with bubbles, cracked fin box, peeling deck pad')],
      clean: ['Rinse top and bottom with fresh water.', 'Rinse sand out of the valve and fin box.', 'Wipe dry in the shade.'],
      store: ['Never in the sun. Shade or water only.', 'If stored inflated, let out a little air so heat cannot over-pressure it.', 'Keep each board with its own fin, leash and paddle — never mix sets.'],
      specs: { verified: false, owner: ['6 boards in service (Dec 2026), each with its own name, fin set and paddle (see Fleet list).', 'Recorded sizes: Rainbow Snake 10\'; Sea Turtle 10\'6"; Horizon (yellow, pink) 11\'; Manta Ray ×3 10\' × 32" × 6"; Sunshine 11\' × 33" × 6".'], note: 'Pressure and weight limits: read them from the label on each board and enter them in the Studio. Do not guess.' },
    },
    {
      id: 'seat', name: 'Convertible kayak seats (for paddleboards)', group: 'Boards & boats', code: '—', inventory: null, service: 'SUP',
      keywords: 'kayak seat convertible sup seat backrest clip d-ring',
      photos: { front: ph('seat-crop', 'Clip-on kayak seat that turns a paddleboard into a sit-down kayak'), side: null, setup: [], more: [] },
      diagram: sv('dg-seat', 'Labelled drawing of a clip-on kayak seat fitted to a paddleboard\'s D-rings'),
      components: ['Seat pad', 'Backrest', 'Front straps', 'Back straps', 'Clips', 'Board D-rings'],
      prep: ['Place the seat in the middle of the deck pad, backrest towards the tail.', 'Clip the front straps to the front D-rings, back straps to the back D-rings.', 'Pull all straps tight so the seat does not slide.', 'Fit the double-blade kayak paddle (not the SUP paddle).'],
      inspect: ['Clips open and close and lock.', 'Straps are not frayed.', 'Backrest is not torn.'],
      damage: [], clean: ['Rinse with fresh water, open the clips and rinse inside.', 'Dry in the shade.'], store: ['Store dry, out of the sun, clipped together so straps do not tangle.'],
      specs: { verified: false, owner: ['Some of our boards convert to a kayak (owner records which).'], note: 'Owner: record which boards take a seat, and take a photo of a seat fitted correctly.' },
    },
    {
      id: 'kayak', name: 'Kayaks (single and double)', group: 'Boards & boats', code: 'KY-', inventory: 'kayak', service: 'KAY', availability: 'Coming soon — shown as "coming soon" on the booking page.',
      keywords: 'kayak single double tandem sit on top',
      photos: { front: ph('kayak-single', 'Single sit-on-top kayak with paddle, seen from above'), side: null, setup: [], more: [ph('kayak-double', 'Double sit-on-top kayak with two paddles, seen from above')] },
      diagram: sv('dg-kayak', 'Labelled drawing of a sit-on-top kayak'),
      components: ['Bow (front)', 'Stern (back)', 'Seat', 'Foot wells', 'Scupper holes (drain holes)', 'Carry handles', 'Hatch (if fitted)'],
      prep: ['Check the drain plugs and hatch covers are in.', 'Fit and adjust the seat.', 'Set the foot rests to the guest\'s leg length.', 'Give each paddler a paddle and a life jacket.'],
      inspect: ['No cracks or deep scratches in the hull.', 'Carry handles are solid.', 'Seat clips hold.', 'Paddle joints lock.'],
      damage: [], clean: ['Rinse inside and out with fresh water.', 'Tip up to drain.'], store: ['Upside down, in the shade, off the sand.'],
      specs: { verified: false, owner: ['Kayaks are listed as coming soon. Inventory codes KY-1 to KY-6 are placeholders until the boats arrive.'], note: 'Add maker, model and weight limit when the kayaks arrive.' },
    },
    {
      id: 'mask', name: 'Snorkelling masks', group: 'Snorkel gear', code: 'SK-', inventory: 'snorkel-set', service: 'SNK',
      keywords: 'snorkel mask goggles lens skirt strap',
      photos: { front: ph('snorkel-mask', 'Clear snorkelling mask with a turquoise frame and attached snorkel'), side: null, setup: [], more: [ph('snorkel-set', 'Snorkel set: mask, snorkel and a pair of fins')] },
      diagram: sv('dg-snorkel', 'Labelled drawing of a snorkel mask, snorkel and fin'),
      components: ['Lens (glass)', 'Skirt (soft seal)', 'Frame', 'Strap', 'Buckles', 'Nose pocket'],
      prep: ['Rinse with fresh water.', 'Show the guest how to defog (our approved method).', 'Fit test: hold the mask on the face without the strap and breathe in through the nose. A good fit stays on by itself.', 'Adjust the strap to sit high on the back of the head.'],
      inspect: ['No cracks or chips in the lens.', 'Skirt not torn or stiff.', 'Strap not cracked; buckles lock.', 'Not fogged inside.'],
      damage: [sv('dmg-snorkel', 'Drawing of snorkel gear damage: cracked lens, torn skirt, split strap, bitten-through mouthpiece, torn fin strap')],
      clean: ['Sanitise before and after every use (hot water, as our procedure says).', 'Rinse and dry in the shade.'],
      store: ['Lens down on a soft surface, never in the sun, never squashed under heavy gear.'],
      specs: { verified: false, owner: ['8 diving masks in stock (owner record).'], note: '' },
    },
    {
      id: 'snorkel', name: 'Snorkels', group: 'Snorkel gear', code: 'SK-', inventory: 'snorkel-set', service: 'SNK',
      keywords: 'snorkel tube mouthpiece purge valve dry top',
      photos: { front: ph('snorkel-mask', 'Snorkel attached to the side of a mask'), side: null, setup: [], more: [] },
      diagram: sv('dg-snorkel', 'Labelled drawing of a snorkel mask, snorkel and fin'),
      components: ['Mouthpiece', 'Tube', 'Top (dry or splash top)', 'Purge valve (bottom)', 'Keeper clip (holds it to the strap)'],
      prep: ['Sanitise the mouthpiece.', 'Clip the snorkel to the left side of the mask strap.', 'Show the guest how to clear water: a short, sharp blow.'],
      inspect: ['Mouthpiece not bitten through or torn.', 'Tube not cracked.', 'Keeper clip holds.'],
      damage: [sv('dmg-snorkel', 'Drawing of snorkel gear damage')],
      clean: ['Sanitise before and after every use.', 'Rinse through with fresh water; shake dry.'], store: ['Dry, in the shade, attached to its mask.'],
      specs: { verified: false, owner: [], note: '' },
    },
    {
      id: 'fins', name: 'Snorkel fins', group: 'Snorkel gear', code: 'SK-', inventory: 'snorkel-set', service: 'SNK',
      keywords: 'fins flippers swim fins foot pocket heel strap',
      photos: { front: ph('fins-crop', 'A pair of blue snorkelling fins with adjustable heel straps'), side: null, setup: [], more: [] },
      diagram: sv('dg-snorkel', 'Labelled drawing of a snorkel mask, snorkel and fin'),
      components: ['Foot pocket', 'Blade', 'Heel strap', 'Buckle'],
      prep: ['Match the fin size to the guest\'s shoe size.', 'Guest puts fins on at the water\'s edge, not on the beach.', 'Tighten the heel strap so the fin does not slip off.'],
      inspect: ['Blade not split.', 'Heel strap not cracked; buckle locks.'],
      damage: [sv('dmg-snorkel', 'Drawing of snorkel gear damage')],
      clean: ['Rinse with fresh water, sand out of the foot pocket.'], store: ['Flat, in pairs, in the shade.'],
      specs: { verified: false, owner: ['8 pairs of fins in stock (owner record).'], note: 'Record the size range of each pair.' },
    },
    {
      id: 'tube', name: 'Floating tubes', group: 'Floats', code: 'FL-', inventory: 'floater', service: 'FLT',
      keywords: 'floating tube float ring donut river tube',
      photos: { front: ph('tube', 'Inflatable floating tube with a backrest and handles'), side: null, setup: [], more: [ph('tube-ring', 'Rainbow inflatable ring float')] },
      diagram: sv('dg-float', 'Labelled drawing of a floating tube and a floating lounge chair'),
      components: ['Chambers', 'Valves', 'Handles', 'Mesh seat (if fitted)', 'Backrest'],
      prep: ['Inflate firm but not hard — it should give a little when pressed.', 'Close every valve and push the plug in fully.'],
      inspect: ['No leaks at the seams or valves.', 'Handles are solid.', 'Mesh seat not torn.'],
      damage: [sv('dmg-float', 'Drawing of float damage: split seam, valve that will not seal, torn mesh')],
      clean: ['Rinse with fresh water, wipe dry.'], store: ['In the shade. Heat makes the air expand and can split seams.'],
      specs: { verified: false, owner: [], note: 'Record the maker\'s weight limit from the label.' },
    },
    {
      id: 'lounge', name: 'Floating lounge chairs', group: 'Floats', code: 'LC-', inventory: 'floater', service: 'FLC',
      keywords: 'floating lounge chair lounger float bed',
      photos: { front: ph('lounge', 'Inflatable floating lounge chair with headrest and armrests'), side: null, setup: [], more: [ph('lounge-ring', 'Inflatable lounge ring with backrest')] },
      diagram: sv('dg-float', 'Labelled drawing of a floating tube and a floating lounge chair'),
      components: ['Headrest', 'Armrests', 'Mesh bed', 'Valves', 'Cup holder'],
      prep: ['Inflate each chamber firm.', 'Close every valve.'],
      inspect: ['All chambers hold air.', 'Mesh not torn.'],
      damage: [sv('dmg-float', 'Drawing of float damage')],
      clean: ['Rinse with fresh water, wipe dry.'], store: ['In the shade, never left in the sun on the sand.'],
      specs: { verified: false, owner: [], note: 'Record the maker\'s weight limit from the label.' },
    },
    {
      id: 'games', name: 'Beach paddle games', group: 'Beach', code: 'BG-', inventory: null, service: 'BPG',
      keywords: 'beach paddle game bat ball racket',
      photos: { front: ph('games', 'Two wooden beach paddles with a palm tree print and an orange ball'), side: null, setup: [], more: [] },
      diagram: sv('dg-games', 'Labelled drawing of a beach paddle game set'),
      components: ['Paddle (×2)', 'Grip', 'Ball'],
      prep: ['Count: 2 paddles + 1 ball per set.'],
      inspect: ['Paddle face not split.', 'Grip tape not peeling.'],
      damage: [], clean: ['Wipe off sand and salt.'], store: ['Dry, in the bag, in the shade.'],
      specs: { verified: false, owner: [], note: '' },
    },
    {
      id: 'pfd', name: 'Life jackets (PFDs)', group: 'Safety gear', code: 'LJ-A / LJ-K', inventory: ['life-jacket-adult', 'life-jacket-kid'], service: null,
      keywords: 'life jacket pfd vest buoyancy aid whistle adult kid child',
      photos: { front: null, side: null, setup: [], more: [] },
      diagram: sv('dg-pfd', 'Labelled drawing of a life jacket with buckles, straps, whistle and size label'),
      components: ['Size label (weight / chest range)', 'Front buckles or zip', 'Side adjustment straps', 'Shoulder straps', 'Whistle', 'Crotch strap (on some child jackets)'],
      prep: ['Read the size label. Choose by the weight and chest range printed on it.', 'Children always get a child jacket (LJ-K), never an adult one.', 'Every jacket has a whistle attached.'],
      inspect: ['Size label readable.', 'Every buckle clicks and holds.', 'Straps not frayed or cut.', 'No tears; foam not crushed or lumpy.', 'Whistle attached and works.'],
      damage: [sv('dmg-pfd', 'Drawing of life jacket damage: torn shell, broken buckle, frayed strap, missing whistle, unreadable label')],
      clean: ['Rinse with fresh water.', 'Hang to dry in the shade — the sun weakens the fabric.'], store: ['Hung up or laid flat, dry, out of the sun. Never used as a seat or cushion.'],
      specs: { verified: false, owner: ['8 adult jackets (4 blue, 4 red). Life jackets are free with every rental.'], note: 'Owner: take a front and side photo of each jacket type and record its label ratings.' },
    },
    {
      id: 'pump', name: 'Pumps', group: 'Accessories', code: '—', inventory: null, service: null,
      keywords: 'pump hand pump gauge psi hose',
      photos: { front: ph('pump-crop', 'Hand pump with pressure gauge and hose, as supplied with a paddleboard'), side: null, setup: [], more: [] },
      diagram: sv('dg-pump', 'Labelled drawing of a hand pump with gauge, hose and valve adapter'),
      components: ['Handle', 'Barrel', 'Pressure gauge', 'Hose', 'Valve adapter (screws onto the board)', 'Base / foot plates'],
      prep: ['Screw the hose into the pump and the adapter onto the board valve.', 'Stand on the foot plates. Use slow, full strokes.', 'Watch the gauge.'],
      inspect: ['Gauge needle moves and returns to zero.', 'Hose not cracked; adapter thread clean.', 'Handle and base not cracked.'],
      damage: [], clean: ['Wipe off sand. Keep sand out of the hose.'], store: ['Dry, upright, with the hose wrapped loosely.'],
      specs: { verified: false, owner: ['Every board has a pump.'], note: '' },
    },
    {
      id: 'paddle', name: 'Paddles', group: 'Accessories', code: '—', inventory: null, service: null,
      keywords: 'paddle sup paddle kayak paddle blade shaft handle adjustable',
      photos: { front: ph('paddle-crop', 'Adjustable paddleboard paddle'), side: null, setup: [], more: [] },
      diagram: sv('dg-paddle', 'Labelled drawing of a paddleboard paddle and a kayak paddle'),
      components: ['Blade', 'Shaft', 'Adjustment clamp', 'Handle (T-grip)'],
      prep: ['Use the paddle that belongs to that board.', 'Adjust the length for the guest, then lock the clamp.', 'Blade angle points forward, towards the nose of the board.'],
      inspect: ['Clamp locks and the shaft does not slip.', 'Blade not cracked.', 'Handle firm.'],
      damage: [sv('dmg-paddle', 'Drawing of paddle damage: cracked blade, clamp that will not lock')], clean: ['Rinse with fresh water, especially the clamp.'], store: ['Dry, with its board.'],
      specs: { verified: false, owner: ['All boards: adjustable paddles (black or white, Sunshine has black with blue tail).'], note: '' },
    },
    {
      id: 'acc', name: 'Accessories & safety kit', group: 'Accessories', code: '—', inventory: null, service: null,
      keywords: 'leash fin dry bag buoy whistle anemometer walkie talkie first aid rescue breather carabiner phone case',
      photos: { front: ph('drybag', 'Orange inflatable swim buoy with dry bag (snorkelling buoy)'), side: null, setup: [], more: [ph('leash-crop', 'Coiled ankle leash and fins supplied with a paddleboard')] },
      diagram: sv('dg-acc', 'Drawing of our safety kit: leash, whistle, anemometer, walkie-talkie, first aid kit, waterproof bag'),
      components: ['Ankle leash', 'Board fins', 'Snorkelling buoy / dry bag', 'Whistles', 'Anemometer (wind meter)', 'Walkie-talkies (2)', 'First aid kit', 'CPR rescue breathers (2)', 'Waterproof bags', 'Carabiners', 'Business phone in waterproof case'],
      prep: ['Charge the walkie-talkies and the business phone every night.', 'Phone stays sealed in its waterproof case on the beach.', 'Check the first aid kit is complete each morning.'],
      inspect: ['Leash velcro grips; cord not cut.', 'Whistles work.', 'Anemometer turns on.', 'Walkies charged and on the same channel.'],
      damage: [], clean: ['Rinse leashes and bags with fresh water.'], store: ['Electronics in the waterproof bags. Never in the sun.'],
      specs: { verified: false, owner: ['Walkie-talkies are not fully waterproof (owner record).', 'Rescue breathers are for water emergencies only.'], note: '' },
    },
  ];

  // ── QUESTION HELPERS ────────────────────────────────────────────────
  const mcq = (q, options, answer, explain, extra = {}) => ({ type: 'mcq', q, options, answer, explain, ...extra });
  const pick = (q, options, answer, explain) => ({ type: 'imgpick', q, options, answer, explain });
  const seq = (q, items, explain) => ({ type: 'sequence', q, items, explain });

  // ── LESSONS ─────────────────────────────────────────────────────────
  const lessons = [
    {
      id: 'L01', num: 1, title: 'Business orientation', minutes: 10, safety: false, supervisor: false, video: 'service',
      image: ph('hero', 'Our paddleboards lined up on the beach with yachts in the bay behind', 'business'),
      objective: 'Know who we are, what we rent, where we work and how a booking moves from the guest\'s phone to the water.',
      steps: [
        { t: 'Who we are', c: 'Aquatic Paradise Rentals rents water-sports gear in Bequia. We deliver to the beach, villas and yachts.', icon: 'home' },
        { t: 'Who our guests are', c: 'Mostly visitors and yacht guests. Many are first-timers. They expect a smooth, friendly, high-quality service.', icon: 'user' },
        { t: 'Where we work', c: 'Princess Margaret Beach, Lower Bay and Friendship Bay, plus delivery around Admiralty Bay. Some customers pick up at Port Elizabeth Harbour.', icon: 'map' },
        { t: 'What we rent', c: 'Paddleboards, snorkel sets, floating tubes, floating lounge chairs and beach paddle games. Kayaks are coming soon.', img: ph('snorkel-set', 'Snorkel set: mask, snorkel and fins') },
        { t: 'Life jackets are free', c: 'Every rental gets life jackets at no charge. It is never an extra.', icon: 'vest' },
        { t: 'How a booking moves', c: 'Guest books online → Pending → we Confirm → we Deliver → Done.', img: sh('dispatch-list', 'Staff app list of bookings with status labels') },
      ],
      compare: [],
      safetyNotes: ['Safety comes before every sale. If it is not safe, we do not rent — and the guest gets a free rebooking or a full refund.'],
      quiz: [
        mcq('Which of these is ALWAYS free with a rental?', ['Snorkel set', 'Life jacket', 'Delivery to a yacht', 'An extra hour'], 1, 'Life jackets come with every rental at no charge.'),
        seq('Put a booking\'s steps in order.', ['Pending', 'Confirmed', 'Delivering', 'Done'], 'Every booking moves Pending → Confirmed → Delivering → Done.'),
        mcq('Conditions turn unsafe before a guest\'s rental. What does the guest get?', ['Nothing — it is their risk', 'Half their money back', 'A free rebooking or a full refund', 'A discount on next year'], 2, 'Our weather policy: unsafe conditions mean a free rebooking or a full refund.'),
      ],
      practical: ['Walk the storage area and point out where each type of gear lives.', 'Show where the first aid kit, rescue breathers and walkie-talkies are kept.', 'Say the three beaches we serve.'],
    },
    {
      id: 'L02', num: 2, title: 'Employee responsibilities', minutes: 10, safety: false, supervisor: false, video: 'service',
      image: sh('dispatch-pin', 'Staff app sign-in screen with the PIN keypad'),
      objective: 'Know what is expected of you every shift: being on time, looking after gear and phones, keeping guest details private and speaking up about problems.',
      steps: [
        { t: 'Be on time and ready', c: 'Arrive before your shift starts, signed in to the staff app, phone charged.', icon: 'clock' },
        { t: 'Keep your PIN secret', c: 'Never share the staff PIN. Never tick "keep me signed in" on someone else\'s phone.', img: sh('dispatch-pin', 'Staff app PIN screen') },
        { t: 'Protect the business phone', c: 'It stays charged and sealed in its waterproof case on the beach. Nobody else uses it.', img: sv('dg-acc', 'Our safety kit, including the waterproof bag for the business phone') },
        { t: 'Guest details are private', c: 'Use names and numbers only for the booking. Never save a guest\'s number for yourself.', icon: 'lock' },
        { t: 'Never take card numbers', c: 'Never ask a guest for a card number, PIN or banking password.', icon: 'cash', warn: 'If a guest offers card details, stop them and tell Delroy.' },
        { t: 'Speak up early', c: 'Double booking, broken gear, a worried guest, or anything unsafe — tell Delroy straight away.', img: sh('dispatch-chats', 'Guest Chats in the staff app') },
        { t: 'Clear head, safe work', c: 'No alcohol or drugs before or during a shift.', icon: 'shield' },
      ],
      compare: [
        { title: 'Professional and unprofessional service', good: { img: sv('cmp-service-good', 'Staff member facing the guest, smiling, phone away, greeting them by name'), c: 'Phone away, faces the guest, uses their name.' }, bad: { img: sv('cmp-service-bad', 'Staff member looking at their phone while a guest waits'), c: 'On the phone, guest left waiting.' } },
      ],
      safetyNotes: ['Never work under the influence of alcohol or drugs.', 'Any safety problem on the water: deal with the guest\'s safety first, then call Delroy.'],
      quiz: [
        mcq('A guest says "Just take my card number and charge me." What do you do?', ['Write it down carefully', 'Take a photo of the card', 'Politely refuse and tell Delroy', 'Ask a co-worker to keep it'], 2, 'We never take card numbers. Politely refuse and let Delroy arrange payment.', { scenario: true }),
        mcq('A friend asks to borrow the business phone for a minute. What do you say?', ['Sure, quickly', 'Only if they are careful', 'No — nobody else uses the business phone', 'Yes, but take it out of the case'], 2, 'The business phone is for business only and stays in its case.'),
        pick('Which picture shows professional service?', [{ img: sv('cmp-service-bad', 'Staff on phone, guest waiting'), label: 'A' }, { img: sv('cmp-service-good', 'Staff facing guest and smiling'), label: 'B' }], 1, 'Phone away, facing the guest and using their name is professional.'),
      ],
      practical: ['Sign in to the staff app on your own phone.', 'Seal the business phone in its waterproof case.', 'Explain what you do if you notice a double booking.'],
    },
    {
      id: 'L03', num: 3, title: 'Equipment identification', minutes: 15, safety: false, supervisor: false, video: 'prep', equipment: ['sup', 'mask', 'snorkel', 'fins', 'tube', 'lounge', 'games', 'pfd', 'pump', 'paddle'],
      image: ph('hero', 'Our inflated paddleboards on the beach', 'business'),
      objective: 'Name every item we rent, read its inventory code, and keep each board with its own fin, leash and paddle.',
      steps: [
        { t: 'Every item has a code', c: 'PB = paddleboard, KY = kayak, SK = snorkel set, FL = floater, LJ-A = adult life jacket, LJ-K = kids\' life jacket.', icon: 'list' },
        { t: 'Boards have names', c: 'Each board has a name, like Rainbow Snake or Sea Turtle, and a PB number. Check the Gear library for the boards in service now.', img: ph('sup-sage', 'Green Sea Turtle style paddleboard') },
        { t: 'Matched sets', c: 'Each board has its own fin, leash and paddle. Never mix parts between boards.', img: sv('dg-isup', 'Labelled paddleboard drawing') },
        { t: 'Snorkel sets', c: 'One set = mask + snorkel + fins.', img: ph('snorkel-set', 'Mask, snorkel and fins') },
        { t: 'Floats and games', c: 'Floating tubes, floating lounge chairs and beach paddle game sets (2 paddles + 1 ball).', img: ph('lounge', 'Floating lounge chair') },
        { t: 'Use the Gear library', c: 'Open Gear in the menu any time to see photos, parts and checks for each item.', icon: 'search' },
      ],
      compare: [],
      safetyNotes: ['The support boat is never rented to guests.'],
      quiz: [
        pick('Tap the floating lounge chair.', [{ img: ph('tube', 'Floating tube'), label: 'A' }, { img: ph('lounge', 'Floating lounge chair'), label: 'B' }, { img: ph('games', 'Beach paddle game'), label: 'C' }], 1, 'B is the lounge chair — it has a headrest, armrests and a mesh bed.'),
        pick('Tap the snorkel set.', [{ img: ph('snorkel-set', 'Mask, snorkel and fins'), label: 'A' }, { img: ph('drybag', 'Swim buoy dry bag'), label: 'B' }, { img: ph('pump-crop', 'Hand pump'), label: 'C' }], 0, 'A snorkel set is a mask, snorkel and fins.'),
        mcq('What does the code LJ-K mean?', ['Large jacket, kayak', 'Kids\' life jacket', 'Leash, knotted', 'Lounge chair'], 1, 'LJ-K is a kids\' life jacket. LJ-A is adult.'),
        mcq('Manta Ray #2\'s fin is missing. What do you do?', ['Use the fin from Sea Turtle', 'Send it out without a fin', 'Find its own fin or take the board out of service', 'Use any fin that fits'], 2, 'Fins and paddles are matched per board. Find the right one or take the board out of service.', { scenario: true }),
      ],
      practical: ['Point to and name every type of gear in storage.', 'Read the code on 5 items.', 'Put together one complete board set (board, fin, leash, paddle, pump).'],
    },
    {
      id: 'L04', num: 4, title: 'Equipment preparation', minutes: 20, safety: true, supervisor: true, video: 'prep', equipment: ['sup', 'pump', 'paddle', 'seat', 'mask'],
      image: ph('sup-blue', 'Inflatable paddleboard with paddle, pump, leash and fins laid out'),
      objective: 'Prepare a paddleboard, paddle and snorkel set the approved way, so every guest gets safe, ready-to-use gear.',
      steps: [
        { t: 'Choose a safe spot', c: 'Smooth ground, valve end near you, away from shells, rocks and the sun.', icon: 'sun' },
        { t: 'Close the valve', c: 'Open the valve cap. Push the pin and turn it so it sits UP — closed.', img: sv('dg-valve', 'Drawing of a board valve with the pin up (closed) and down (open)') },
        { t: 'Attach the pump', c: 'Screw the hose onto the valve until snug. A loose hose leaks with every stroke.', img: sv('dg-pump', 'Labelled hand pump drawing') },
        { t: 'Pump to the board\'s pressure', c: 'Slow, full strokes. Stop at the pressure printed on the board beside the valve.', icon: 'pump', warn: 'Never pump past the maximum printed on the board.' },
        { t: 'Close up', c: 'Unscrew the hose (a short hiss is normal) and screw the valve cap on tight.', icon: 'check' },
        { t: 'Fin, leash, paddle', c: 'Fit the board\'s own fin until it locks. Clip the leash. Set the board\'s own paddle.', img: sv('dg-isup', 'Paddleboard drawing showing fin box and leash plug') },
        { t: 'Set the paddle', c: 'Adjust the length for the guest and lock the clamp. Blade angle points forward.', img: sv('cmp-paddle-good', 'Paddle held with the blade angle pointing forward') },
        { t: 'Snorkel set', c: 'Sanitise mask and snorkel, check the lens, clip the snorkel to the strap.', img: ph('snorkel-mask', 'Snorkel mask with snorkel') },
      ],
      compare: [
        { title: 'Correct and incorrect fin fitting', good: { img: sv('cmp-fin-good', 'Fin slid fully into the fin box and locked'), c: 'Fin slid all the way in and locked.' }, bad: { img: sv('cmp-fin-bad', 'Fin only half in the fin box, not locked'), c: 'Fin half in, not locked — it will fall out.' } },
        { title: 'Paddle blade direction', good: { img: sv('cmp-paddle-good', 'Blade angle pointing forward'), c: 'Blade angle points forward, to the nose.' }, bad: { img: sv('cmp-paddle-bad', 'Blade angle pointing backward'), c: 'Blade angle points back — hard work, poor control.' } },
      ],
      safetyNotes: ['Never inflate past the maximum pressure printed on the board.', 'Inflated gear left in the sun can over-pressure and burst. Shade or water only.', 'Never mix fins or paddles between boards.'],
      quiz: [
        mcq('How do you know how much air to pump into a board?', ['Pump until you are tired', 'Use the pressure printed on the board beside the valve', 'Squeeze it and guess', 'Always 20 PSI'], 1, 'Each board shows its own pressure beside the valve. Never pump past the maximum.'),
        seq('Put the inflation steps in order.', ['Valve pin up (closed)', 'Screw on the pump hose', 'Pump to the printed pressure', 'Unscrew hose and close the cap', 'Fit fin and leash'], 'Close the valve first or the air escapes when you remove the hose.'),
        pick('Which fin is fitted correctly?', [{ img: sv('cmp-fin-bad', 'Fin half in'), label: 'A' }, { img: sv('cmp-fin-good', 'Fin fully in and locked'), label: 'B' }], 1, 'B: the fin is fully in and locked.'),
        mcq('An inflated board will sit for an hour before the guest arrives. Where should it wait?', ['On the hot sand', 'In the shade or in the water', 'On the car roof in the sun', 'It does not matter'], 1, 'Sun heats the air inside and raises the pressure. Keep it in the shade or the water.'),
      ],
      practical: ['Inflate a board to its printed pressure while the supervisor watches.', 'Fit the fin and leash correctly.', 'Set and lock a paddle with the blade facing forward.', 'Prepare a snorkel set and explain the fit test.'],
    },
    {
      id: 'L05', num: 5, title: 'Equipment inspection', minutes: 15, safety: true, supervisor: true, video: 'inspect', equipment: ['sup', 'pfd', 'mask', 'paddle', 'tube'],
      image: sv('dmg-board', 'Drawing of common paddleboard damage to look for'),
      objective: 'Check every item before and after each rental, and take anything unsafe out of service.',
      steps: [
        { t: 'Check before AND after', c: 'Every item is checked before it goes out and again when it comes back.', icon: 'eye' },
        { t: 'Boards', c: 'Firm all over, no hissing at valve or seams, fin box solid, D-rings and handle glued, leash not cut.', img: sv('dg-isup', 'Paddleboard parts to check') },
        { t: 'Life jackets', c: 'Label readable, every buckle clicks, straps not frayed, no tears, whistle attached.', img: sv('dg-pfd', 'Life jacket parts to check') },
        { t: 'Snorkel gear', c: 'No cracked lens, no torn skirt or mouthpiece, straps and buckles work.', img: sv('dg-snorkel', 'Snorkel gear parts to check') },
        { t: 'Paddles and floats', c: 'Paddle clamp locks, blade not cracked. Floats hold air, valves seal.', icon: 'paddle' },
        { t: 'Found a problem?', c: 'Take it out of service: set it to maintenance and, if needed, turn it off in Equipment & Services. Tell Delroy with a photo.', img: sh('dispatch-services', 'Equipment and Services screen with Turn Off buttons') },
      ],
      compare: [
        { title: 'Acceptable and unacceptable condition — board', good: { img: sv('cmp-board-good', 'Firm board with intact seams and fin box'), c: 'Firm, seams flat, fin box whole.' }, bad: { img: sv('cmp-board-bad', 'Soft board with a lifting seam and bubbles from a leak'), c: 'Seam lifting, leak bubbles — out of service.' } },
        { title: 'Acceptable and unacceptable condition — mask', good: { img: sv('cmp-mask-good', 'Clear mask lens with soft intact skirt'), c: 'Clear lens, soft skirt, strap whole.' }, bad: { img: sv('cmp-mask-bad', 'Mask with cracked lens and torn skirt'), c: 'Cracked lens, torn skirt — never rent.' } },
      ],
      safetyNotes: ['If in doubt, take it out. Never rent gear you are unsure about.', 'A life jacket with a broken buckle or no whistle is not usable.'],
      quiz: [
        pick('Which mask is safe to rent?', [{ img: sv('cmp-mask-bad', 'Cracked mask'), label: 'A' }, { img: sv('cmp-mask-good', 'Intact mask'), label: 'B' }], 1, 'B. A cracked lens can cut a guest and will leak.'),
        mcq('A life jacket buckle will not click shut. What do you do?', ['Tie the strap instead', 'Give it to a strong swimmer', 'Take it out of service and report it', 'Tape it'], 2, 'A jacket that cannot be fastened is not safe. Take it out of service.', { scenario: true }),
        mcq('When do you inspect gear?', ['Once a week', 'Only when it looks dirty', 'Before and after every rental', 'When the owner asks'], 2, 'Before and after every rental.'),
        pick('Which board can go out?', [{ img: sv('cmp-board-good', 'Firm intact board'), label: 'A' }, { img: sv('cmp-board-bad', 'Leaking board'), label: 'B' }], 0, 'A. B has a lifting seam and a leak.'),
      ],
      practical: ['Inspect one board, one life jacket and one snorkel set aloud, naming each check.', 'Show how to set an item to "maintenance" and how to turn a gear type off.', 'Photograph a fault and send it to Delroy.'],
    },
    {
      id: 'L06', num: 6, title: 'Life jacket selection and fitting', minutes: 15, safety: true, supervisor: true, video: 'briefing', equipment: ['pfd'],
      image: sv('dg-pfd', 'Labelled life jacket drawing'),
      objective: 'Choose the right life jacket from its label and fit it so it stays on in the water — for adults and children.',
      steps: [
        { t: 'Read the label', c: 'Choose by the weight and chest size printed on the jacket\'s label. Never guess by looks.', img: sv('dg-pfd', 'Life jacket size label highlighted') },
        { t: 'Children get child jackets', c: 'Kids always wear a child jacket (LJ-K) sized for their weight — never an adult jacket.', icon: 'user' },
        { t: 'Fasten everything', c: 'Close every buckle and zip.', icon: 'check' },
        { t: 'Tighten from the bottom up', c: 'Pull the side and shoulder straps snug. It should feel firm but let them breathe.', icon: 'vest' },
        { t: 'Do the lift test', c: 'Hold the shoulders and lift. If the jacket rides up past the chin or ears, tighten it or choose a smaller size.', img: sv('cmp-pfd-good', 'Jacket staying in place during the lift test') },
        { t: 'Whistle on', c: 'Show the whistle and how to use it.', icon: 'alert' },
        { t: 'Ask how it feels', c: 'Ask the guest if it is too tight and adjust. Re-check children yourself.', icon: 'chat' },
      ],
      compare: [
        { title: 'Correct and incorrect life jacket fitting', good: { img: sv('cmp-pfd-good', 'Guest in a snug jacket that stays below the chin when lifted'), c: 'Snug; stays below the chin when lifted.' }, bad: { img: sv('cmp-pfd-bad', 'Guest in a loose jacket that rides up over the face when lifted'), c: 'Loose; rides up over the chin and ears — refit.' } },
      ],
      safetyNotes: ['Every guest on the water wears a life jacket. No exceptions.', 'If no jacket fits a guest correctly, that guest does not go on the water.', 'This lesson is internal training, not a lifeguard or first-aid qualification.'],
      quiz: [
        mcq('How do you choose a life jacket size?', ['By how tall the guest is', 'By the weight and chest range on the label', 'Whatever is closest', 'Adults choose their own'], 1, 'The label shows who the jacket is rated for.'),
        pick('Which jacket is fitted correctly?', [{ img: sv('cmp-pfd-bad', 'Loose jacket riding up'), label: 'A' }, { img: sv('cmp-pfd-good', 'Snug jacket'), label: 'B' }], 1, 'B stays in place during the lift test.'),
        seq('Put the fitting steps in order.', ['Read the label', 'Fasten all buckles', 'Tighten straps bottom to top', 'Lift test at the shoulders', 'Show the whistle'], 'Label first, then fasten, tighten, test and show the whistle.'),
        mcq('There is no child jacket that fits a 6-year-old. What now?', ['Use a tight adult jacket', 'Let the parent hold the child', 'The child does not go on the water until one fits', 'Use two floats instead'], 2, 'No correct fit, no water. Tell Delroy so we can get the right size.', { scenario: true }),
      ],
      practical: ['Choose and fit a jacket on an adult volunteer, then do the lift test.', 'Fit a child jacket (on a volunteer or explain with the jacket in hand).', 'Explain what you do if no jacket fits.'],
    },
    {
      id: 'L07', num: 7, title: 'Weather and water safety', minutes: 15, safety: true, supervisor: true, video: 'briefing',
      image: sv('sc-weather', 'Drawing of a wind meter, the weather banner and wind flags at the beach'),
      objective: 'Check wind and sea conditions before and during every rental, know our limits and act early when conditions change.',
      steps: [
        { t: 'Check the app and the wind meter', c: 'Look at the weather banner in the app and measure wind with the anemometer before and after every rental.', img: sv('sc-weather', 'Wind meter and weather banner') },
        { t: 'Know our system limits', c: 'Our system warns at about 28 km/h (15 knots) and marks unsafe at about 37 km/h (20 knots). These are business settings — the owner and safety reviewer confirm them.', icon: 'wind' },
        { t: 'Offshore wind is the danger', c: 'Wind blowing from the land out to sea can carry a paddler away fast. Be extra careful.', img: sv('sc-zone', 'Drawing of the beach with the safe area marked and an arrow showing offshore wind') },
        { t: 'Stay in the safe area', c: 'Guests stay inside the designated area unless staff say otherwise. Watch for boat traffic.', img: sv('sc-zone', 'Safe area drawing') },
        { t: 'Wind picks up? Call them in', c: 'If wind rises during a rental, call or signal the renter back early. Use the walkie-talkie or phone.', icon: 'phone' },
        { t: 'Storm or lightning', c: 'Everyone off the water straight away.', icon: 'alert', warn: 'Do not wait for the rental time to end.' },
        { t: 'Emergency numbers', c: 'Police, fire and Coast Guard: 999 or 911 · Bequia Hospital 784-458-3294 · Bequia Police 784-458-3350. They are also on the rules page.', icon: 'first-aid' },
      ],
      compare: [
        { title: 'Safe and unsafe guest behaviour on the water', good: { img: sv('cmp-behave-good', 'Guest wearing a life jacket paddling inside the marked area'), c: 'Life jacket on, inside the area, leash on.' }, bad: { img: sv('cmp-behave-bad', 'Guest without a life jacket paddling far out near a boat'), c: 'No life jacket, outside the area, near boats.' } },
      ],
      safetyNotes: ['When in doubt, do not rent. A free rebooking is always better than a rescue.', 'Never send guests out when conditions show unsafe.', 'Call 999/911 or the Coast Guard first in a real emergency, then Delroy.'],
      quiz: [
        mcq('When do you check the wind?', ['Once in the morning', 'Before and after every rental', 'Only if it looks windy', 'Never — the app does it'], 1, 'Before and after every rental, plus during it if it changes.'),
        mcq('Why is offshore wind dangerous?', ['It makes waves bigger on the beach', 'It can carry paddlers out to sea', 'It is cold', 'It is not dangerous'], 1, 'Wind from the land pushes paddlers away from shore.'),
        mcq('Wind is rising halfway through a rental. What do you do?', ['Wait until time is up', 'Call or signal the renter back early', 'Post about it', 'Nothing'], 1, 'Act early. Call them in.', { scenario: true }),
        pick('Which guest is behaving safely?', [{ img: sv('cmp-behave-bad', 'No life jacket, far out'), label: 'A' }, { img: sv('cmp-behave-good', 'Life jacket, inside area'), label: 'B' }], 1, 'B wears a life jacket and stays in the area.'),
      ],
      practical: ['Take a wind reading with the anemometer and read it out.', 'Point out the safe area and where boats travel.', 'Say what you do if you hear thunder.'],
    },
    {
      id: 'L08', num: 8, title: 'Customer safety briefings', minutes: 15, safety: true, supervisor: true, video: 'briefing',
      image: sv('sc-briefing', 'Drawing of a staff member giving a safety briefing to two guests beside a board'),
      objective: 'Give every guest the same clear safety briefing before they go on the water, and record that it was given.',
      steps: [
        { t: 'Life jacket on — always', c: 'Fitted and fastened before they touch the water.', icon: 'vest' },
        { t: 'Leash on the ankle', c: 'The board is your float. If you fall, the board stays with you.', img: sv('dg-isup', 'Leash plug at the tail') },
        { t: 'Start on your knees', c: 'Kneel in the middle, find balance, then stand slowly. Fall away from the board, not onto it.', icon: 'board' },
        { t: 'Go out against the wind', c: 'Paddle into the wind first, so the way back is easier.', icon: 'wind' },
        { t: 'Stay in the area', c: 'Show the area. Keep away from boats and swimmers.', img: sv('sc-zone', 'Safe area drawing') },
        { t: 'Calling for help', c: 'Blow the whistle and wave both arms. Stay with your board.', img: sv('sc-help', 'Drawing of a paddler sitting on a board waving both arms') },
        { t: 'Return time', c: 'Say the return time out loud and check they understood.', icon: 'clock' },
        { t: 'Record it', c: 'Tick "safety brief given" in the field app at handover.', img: sh('field-handover', 'Field app handover screen with safety acknowledgement ticks') },
      ],
      compare: [],
      safetyNotes: ['Never skip the briefing, even for experienced guests — keep it short, but give it.', 'No alcohol before or during a rental.', 'If a guest will not wear a life jacket, they do not go on the water.'],
      quiz: [
        seq('Put the briefing points in order.', ['Life jacket on', 'Leash on the ankle', 'Start on your knees', 'Stay in the area', 'Return time'], 'Safety gear first, then how to paddle, where to go and when to come back.'),
        mcq('How should a guest call for help?', ['Swim to shore without the board', 'Whistle and wave both arms, stay with the board', 'Shout once', 'Phone a friend'], 1, 'Whistle, wave both arms and stay with the board.'),
        mcq('A guest says "I\'ve done this a hundred times, skip it." What do you do?', ['Skip it', 'Give a short version of the full briefing', 'Refuse the rental', 'Ask them to brief you'], 1, 'Every guest gets the briefing. Keep it short and friendly.', { scenario: true }),
      ],
      practical: ['Give the full briefing to the supervisor as if they were a guest.', 'Record the briefing in the field app (or explain where).'],
      roleplay: 'RP_WIND',
    },
    {
      id: 'L09', num: 9, title: 'Customer engagement', minutes: 10, safety: false, supervisor: false, video: 'service',
      image: sv('cmp-service-good', 'Staff member greeting a guest with a smile'),
      objective: 'Make every guest feel welcome and looked after, from first message to goodbye.',
      steps: [
        { t: 'Greet them warmly', c: 'Smile, say your name, use theirs.', img: sv('cmp-service-good', 'Staff member greeting a guest by name with a smile') },
        { t: 'Ask about experience', c: '"Have you paddled before?" — then explain at their level.', icon: 'chat' },
        { t: 'Show, then let them try', c: 'Demonstrate, then watch them do it.', img: sv('sc-briefing', 'Staff member showing guests how to use a board') },
        { t: 'Families and first-timers', c: 'Be patient. Re-check children\'s jackets yourself.', icon: 'user' },
        { t: 'Photos and reviews', c: 'Invite them to tag us on Instagram. After the rental, "Ask Feedback" sends a review link.', img: sh('dispatch-delivering', 'Booking cards in the staff app, with the Ask Feedback button on a finished booking') },
      ],
      compare: [
        { title: 'Professional and unprofessional service', good: { img: sv('cmp-service-good', 'Friendly staff facing guest'), c: 'Friendly, focused, uses names.' }, bad: { img: sv('cmp-service-bad', 'Staff on phone ignoring guest'), c: 'Distracted, guest ignored.' } },
      ],
      safetyNotes: ['Being friendly never means bending the safety rules.'],
      quiz: [
        mcq('What is the best first question for a new guest?', ['"Cash or card?"', '"Have you paddled before?"', '"How long are you here?"', '"Where are you from?"'], 1, 'Their experience tells you how to explain things.'),
        mcq('When do you send the review link?', ['Before the rental', 'After the rental is done', 'Never', 'Every day to every guest'], 1, 'After Done, tap Ask Feedback.'),
      ],
      practical: ['Greet a "guest" (the supervisor) and find out their experience level.'],
      roleplay: 'RP_NERVOUS',
    },
    {
      id: 'L10', num: 10, title: 'Sales techniques', minutes: 10, safety: false, supervisor: false, video: 'service',
      image: ph('snorkel-set', 'Snorkel set often added to a paddleboard rental'),
      objective: 'Help guests choose the right gear and packages honestly, so they have a better day and the business grows.',
      steps: [
        { t: 'Listen first', c: 'Ask what they want to do: relax, explore, snorkel, family fun.', icon: 'chat' },
        { t: 'Suggest the right package', c: 'Families → Family Package. Paddle + snorkel → Duo or Day Rental Combo. Check today\'s prices in the booking page Rates tab.', img: sh('booking-gear', 'Gear choices on the booking page') },
        { t: 'Add-ons that help', c: 'A snorkel set with a board, a lounge chair for the non-paddler.', img: ph('lounge', 'Floating lounge chair') },
        { t: 'Longer can be better value', c: 'Half day, full day or weekend is often better value per hour. Show them.', img: sh('booking-duration', 'Duration choices with the order total') },
        { t: 'Never pressure', c: 'No pushing. And never sell when conditions are not safe.', icon: 'shield' },
      ],
      compare: [],
      safetyNotes: ['Never sell or upgrade a rental when the weather is unsafe.'],
      quiz: [
        mcq('A family of four wants a full beach day. What do you suggest first?', ['Four separate 30-minute rentals', 'The Family Package', 'Nothing', 'Only life jackets'], 1, 'The Family Package fits a family day.', { scenario: true }),
        mcq('Where do you check today\'s prices?', ['From memory', 'The booking page Rates tab', 'Ask the guest', 'Old flyers'], 1, 'Prices can change. Check the live Rates tab.'),
        mcq('Wind is near our unsafe limit. A guest wants to upgrade to a full day. What do you do?', ['Sell it quickly', 'Explain the conditions and offer another day', 'Give a discount', 'Ignore the wind'], 1, 'Safety before sales — always.', { scenario: true }),
      ],
      practical: ['Suggest the right package for two different "guests" described by the supervisor.'],
    },
    {
      id: 'L11', num: 11, title: 'Booking creation', minutes: 15, safety: false, supervisor: false, video: 'booking', walkthrough: 'W_BOOK',
      image: sh('booking-gear', 'Booking page with gear choices'),
      objective: 'Book a guest correctly on our booking page and check it appears in the staff app.',
      steps: [
        { t: 'Open the booking page', c: 'aquaticparadiserental.vacations — on the guest\'s phone or yours.', img: sh('booking-gear', 'Booking page gear list') },
        { t: 'Choose gear and time', c: 'Pick the gear, the duration and the start time. Check how many are left.', img: sh('booking-gear', 'Gear and duration selection') },
        { t: 'Guest details', c: 'Name, WhatsApp number, email if they have one, group size, children, beach.', img: sh('booking-details', 'Guest details form') },
        { t: 'Waiver', c: 'The guest reads the waiver and signs with a finger, or types their name.', img: sh('booking-waiver', 'Waiver and signature pad') },
        { t: 'Submit and check', c: 'Note the booking reference. It appears as Pending in the staff app.', img: sh('booking-success', 'Booking received screen with reference and deposit') },
        { t: '"Not enough gear"?', c: 'That time is full. Never force it — offer another time.', icon: 'alert' },
      ],
      compare: [],
      safetyNotes: [],
      quiz: [
        seq('Put the booking steps in order.', ['Choose gear and time', 'Enter guest details', 'Guest signs the waiver', 'Submit and note the reference'], 'Gear and time, details, waiver, submit.'),
        mcq('You see "Not enough gear for that time." What do you do?', ['Try again until it works', 'Offer the guest another time', 'Book a different guest\'s gear', 'Write it on paper'], 1, 'The slot is full. Offer another time.'),
      ],
      practical: ['Make a practice booking in the Training Sandbox.', 'Show where a new booking appears in the staff app.'],
      sandbox: 'create',
    },
    {
      id: 'L12', num: 12, title: 'Payment collection', minutes: 15, safety: false, supervisor: false, video: 'booking',
      image: sv('cmp-cash-good', 'Cash counted and matching the booking total'),
      objective: 'Take payment the approved ways, give correct change, and report every payment accurately.',
      steps: [
        { t: 'Ways guests pay', c: 'Cash (EC$ or US$), bank transfer, or card arranged by Delroy on WhatsApp.', icon: 'cash' },
        { t: 'Deposits', c: 'The booking page asks for a deposit to hold the slot. The balance is due at the start of the rental.', img: sh('booking-success', 'Deposit amount shown on the booking received screen') },
        { t: 'Bank details', c: 'Never post our account number. Guests ask for it on WhatsApp.', icon: 'lock' },
        { t: 'Count in front of the guest', c: 'Count the cash out loud, then count the change back.', img: sv('cmp-cash-good', 'Cash counted and matching the booking total') },
        { t: 'US dollars', c: 'Use the rate in the app (EC$2.70 = US$1). Round fairly.', icon: 'cash' },
        { t: 'Report it straight away', c: 'Message Delroy: booking reference, amount, method. He records it in the system.', img: sh('sbx-payment', 'Practice payment screen in the training sandbox', 'sandbox') },
      ],
      compare: [
        { title: 'Correct and incorrect cash handling', good: { img: sv('cmp-cash-good', 'Cash counted in front of the guest and matching the total'), c: 'Counted, matches, reported.' }, bad: { img: sv('cmp-cash-bad', 'Cash stuffed in a pocket, no count'), c: 'Not counted, not reported.' } },
      ],
      safetyNotes: ['Never take card numbers, PINs or banking passwords.'],
      quiz: [
        mcq('A EC$40 rental. The guest pays with a EC$100 note. Change?', ['EC$40', 'EC$50', 'EC$60', 'EC$70'], 2, '100 − 40 = EC$60.'),
        mcq('A guest wants our bank account number. What do you do?', ['Write it on the beach board', 'Send it in a public post', 'They request it on WhatsApp, Delroy sends it', 'Say we have none'], 2, 'Bank details are only shared privately on WhatsApp.'),
        mcq('After taking cash, what do you send Delroy?', ['Nothing', 'Reference, amount and method', 'A photo of the guest', 'Your hours'], 1, 'Reference, amount and method — every time.'),
      ],
      practical: ['Take a practice payment in the Sandbox and give change.', 'Send a practice payment report message.'],
      sandbox: 'payment',
    },
    {
      id: 'L13', num: 13, title: 'Customer waiver completion', minutes: 10, safety: false, supervisor: false, video: 'delivery', walkthrough: 'W_WAIVER',
      image: sh('booking-waiver', 'Waiver with signature pad on the booking page'),
      objective: 'Make sure every renter has a signed waiver before gear is handed over.',
      steps: [
        { t: 'Most guests sign online', c: 'The booking page asks them to sign with a finger or type their name.', img: sh('booking-waiver', 'Online waiver and signature pad') },
        { t: 'Not signed yet?', c: 'At handover, the guest signs in the field app.', img: sh('field-handover', 'Field app in-person signature') },
        { t: 'Children', c: 'A parent or guardian signs for each child. If neither is there, ask Delroy first.', icon: 'user' },
        { t: 'No waiver, no gear', c: 'Never hand over gear without a signed waiver.', icon: 'shield' },
      ],
      compare: [],
      safetyNotes: ['No signed waiver — no gear. No exceptions.'],
      quiz: [
        mcq('A guest arrives without a signed waiver. What do you do?', ['Hand over the gear anyway', 'Have them sign in the field app first', 'Sign it for them', 'Cancel the booking'], 1, 'They sign in person in the field app before handover.', { scenario: true }),
        mcq('Who signs for a 10-year-old?', ['The child', 'The staff member', 'Their parent or guardian', 'Nobody'], 2, 'A parent or guardian signs for a child.'),
      ],
      practical: ['Complete a waiver signature in the Sandbox.'],
      sandbox: 'waiver',
    },
    {
      id: 'L14', num: 14, title: 'Equipment transportation', minutes: 10, safety: false, supervisor: false, video: 'delivery',
      image: sv('cmp-carry-good', 'Two people carrying a board by its handles'),
      objective: 'Move gear safely without damaging it or hurting yourself.',
      steps: [
        { t: 'Load by the booking', c: 'Check the booking list: every board with its own fin, leash, paddle and pump; enough life jackets for the group.', img: sh('dispatch-list', 'Booking card showing the gear and group size to load') },
        { t: 'Fins off for transport', c: 'Remove fins so they don\'t snap. Keep them with their board.', icon: 'board' },
        { t: 'Carry safely', c: 'Use the handles. Two people for long or heavy items. Bend your knees.', img: sv('cmp-carry-good', 'Two people carrying a board') },
        { t: 'Secure the load', c: 'Strap boards down so they cannot slide or fly off.', icon: 'truck' },
        { t: 'No hot vehicles', c: 'Never leave inflated gear in a hot car or in the sun.', img: sv('cmp-store-bad', 'Inflatable gear left in strong sun — what not to do') },
      ],
      compare: [
        { title: 'Correct and incorrect carrying', good: { img: sv('cmp-carry-good', 'Board carried by handles, fins off'), c: 'Handles, fins off, two people.' }, bad: { img: sv('cmp-carry-bad', 'Board dragged on the ground by the leash'), c: 'Dragged across the ground — damages the board.' } },
        { title: 'Proper and improper storage', good: { img: sv('cmp-store-good', 'Boards stored in the shade off the sand'), c: 'Shade, off the sand, sets kept together.' }, bad: { img: sv('cmp-store-bad', 'Boards left in full sun on the sand'), c: 'Full sun — pressure rises, seams weaken.' } },
      ],
      safetyNotes: ['Lift with your legs. Get help for heavy loads.'],
      quiz: [
        pick('Which is correct?', [{ img: sv('cmp-carry-bad', 'Dragging a board'), label: 'A' }, { img: sv('cmp-carry-good', 'Carrying by handles'), label: 'B' }], 1, 'B — carried by the handles.'),
        pick('Which storage is correct?', [{ img: sv('cmp-store-good', 'Shade storage'), label: 'A' }, { img: sv('cmp-store-bad', 'Sun storage'), label: 'B' }], 0, 'A — in the shade, off the sand.'),
      ],
      practical: ['Load gear for a 2-board booking and show the checklist.', 'Carry a board correctly with a partner.'],
    },
    {
      id: 'L15', num: 15, title: 'Delivery and customer handover', minutes: 15, safety: true, supervisor: true, video: 'delivery', walkthrough: 'W_DELIVER',
      image: sh('dispatch-delivering', 'Staff app booking card with Start Delivery and Share Location'),
      objective: 'Deliver on time and hand over gear safely: right guest, waiver signed, life jackets fitted, briefing given.',
      steps: [
        { t: 'Start Delivery', c: 'Tap Start Delivery when you leave. Your location is shared every minute while the app is open.', img: sh('dispatch-delivering', 'Start Delivery button') },
        { t: 'Arrive on time', c: 'Running late? Message the guest before the start time.', icon: 'clock' },
        { t: 'Confirm the guest', c: 'Check the name and booking reference.', icon: 'user' },
        { t: 'Waiver signed?', c: 'If not, they sign in the field app now.', img: sh('field-handover', 'Field app handover screen') },
        { t: 'Fit life jackets', c: 'Every person, every time. Do the lift test.', img: sv('cmp-pfd-good', 'Correct life jacket fit') },
        { t: 'Brief and demonstrate', c: 'Full safety briefing, show how to stand and paddle.', img: sv('sc-briefing', 'Safety briefing') },
        { t: 'Agree the return', c: 'Return time and place, out loud.', icon: 'flag' },
      ],
      compare: [],
      safetyNotes: ['No waiver, no life jacket, no briefing — no handover.', 'Never hand gear to someone who appears drunk.'],
      quiz: [
        seq('Put the handover in order.', ['Confirm the guest', 'Check the waiver', 'Fit life jackets', 'Safety briefing', 'Agree return time'], 'Right guest, waiver, jackets, briefing, return time.'),
        mcq('When do you tap Start Delivery?', ['When the guest returns', 'When you leave with the gear', 'The night before', 'Never'], 1, 'When you leave with the gear.'),
        mcq('The guest smells of alcohol and is unsteady. What do you do?', ['Hand over quickly', 'Do not hand over; call Delroy', 'Give a smaller board', 'Skip the briefing'], 1, 'Never rent to someone under the influence.', { scenario: true }),
      ],
      practical: ['Do a full practice handover with the supervisor as the guest.', 'Use Start Delivery and Share Location in the staff app.'],
    },
    {
      id: 'L16', num: 16, title: 'Proof of delivery', minutes: 10, safety: false, supervisor: false, video: 'delivery', walkthrough: 'W_PROOF',
      image: sh('field-proof', 'Field app delivery proof screen'),
      objective: 'Record a complete handover, every time, so there is no doubt what was delivered and that safety steps were done.',
      steps: [
        { t: 'Signature and ticks', c: 'Guest signature, "life jackets fitted" and "safety brief given" ticked in the field app.', img: sh('field-handover', 'Signature and safety ticks') },
        { t: 'Delivery photo', c: 'One clear photo: all the gear, the guests, life jackets visible.', img: sh('field-proof', 'Delivery photo step') },
        { t: 'Gear codes', c: 'Note the codes handed over, e.g. PB-3, SK-5.', icon: 'list' },
        { t: 'Check it saved', c: 'After the photo, the corner label says SAVED. If it says NOT SAVED (no signal), send the photo to the team WhatsApp instead.', icon: 'whatsapp', warn: 'NOT SAVED means there is no record yet: WhatsApp it before you leave the beach.' },
      ],
      compare: [
        { title: 'Complete and incomplete delivery documentation', good: { img: sv('cmp-docs-good', 'Delivery record with signature, safety ticks, gear codes and photo'), c: 'Signature, ticks, codes, photo.' }, bad: { img: sv('cmp-docs-bad', 'Delivery record missing signature and photo'), c: 'No signature, no photo — incomplete.' } },
      ],
      safetyNotes: [],
      quiz: [
        pick('Which delivery record is complete?', [{ img: sv('cmp-docs-bad', 'Missing signature and photo'), label: 'A' }, { img: sv('cmp-docs-good', 'Complete record'), label: 'B' }], 1, 'B has every item.'),
        mcq('What must the delivery photo show?', ['Only the sea', 'All the gear, the guests and their life jackets', 'Your face', 'The car'], 1, 'Gear, guests and life jackets.'),
      ],
      practical: ['Record a proof of delivery in the Sandbox.'],
      sandbox: 'proof',
    },
    {
      id: 'L17', num: 17, title: 'Equipment collection', minutes: 10, safety: false, supervisor: false, video: 'delivery', walkthrough: 'W_CLOSE',
      image: sh('dispatch-delivering', 'Staff app card with the Done button'),
      objective: 'Collect gear on time, count and check it in front of the guest, and only then close the booking.',
      steps: [
        { t: 'Arrive on time', c: 'Be there at the return time.', icon: 'clock' },
        { t: 'Count everything', c: 'Every board, fin, leash, paddle, pump, life jacket and snorkel set against the booking.', img: sv('dg-isup', 'Every part of a board set to count at collection') },
        { t: 'Check in front of the guest', c: 'Look for damage together. Photograph any damage.', img: sv('dmg-board', 'Board damage to look for at collection') },
        { t: 'Deflate and pack', c: 'Rinse off sand, deflate, roll from the nose.', icon: 'pump' },
        { t: 'Then tap Done', c: 'Only when all gear is back and checked. Done frees the gear for other guests.', img: sh('dispatch-delivering', 'Done button') },
        { t: 'Ask for feedback', c: 'Ask Feedback sends a review request on WhatsApp.', icon: 'star' },
      ],
      compare: [],
      safetyNotes: ['Never tap Done early — the gear could be double-booked.'],
      quiz: [
        mcq('When do you tap Done?', ['When you leave to collect', 'When all gear is back and checked', 'At the end of the day', 'When the guest pays'], 1, 'Only when everything is back and checked.'),
        mcq('A fin is missing at collection. What do you do?', ['Tap Done anyway', 'Note it, photograph, tell Delroy before closing', 'Charge the guest yourself', 'Ignore it'], 1, 'Record it and tell Delroy.', { scenario: true }),
      ],
      practical: ['Collect and count a full board set; close the booking in the Sandbox.'],
      sandbox: 'close',
    },
    {
      id: 'L18', num: 18, title: 'Cleaning and maintenance', minutes: 15, safety: false, supervisor: false, video: 'cleaning',
      image: sv('sc-cleaning', 'Drawing of gear being rinsed with fresh water and drying in the shade'),
      objective: 'Clean and dry every item after use so it stays safe, hygienic and lasts longer.',
      steps: [
        { t: 'Fresh-water rinse', c: 'Boards, paddles, leashes, floats, life jackets — rinse off salt and sand.', img: sv('sc-cleaning', 'Rinsing gear') },
        { t: 'Sanitise masks and snorkels', c: 'Before and after every use, with hot water as our procedure says.', img: ph('snorkel-mask', 'Mask and snorkel') },
        { t: 'Sand out of valves and fin boxes', c: 'Rinse and check the valve seals cleanly.', img: sv('dg-valve', 'Board valve') },
        { t: 'Dry in the shade', c: 'Never dry gear in direct sun.', icon: 'sun' },
        { t: 'Before-and-after clip', c: 'Film a short cleaning clip for social media when asked — it shows guests we keep gear clean.', icon: 'camera' },
      ],
      compare: [
        { title: 'Proper and improper storage', good: { img: sv('cmp-store-good', 'Gear in shade'), c: 'Dry, shaded, sets together.' }, bad: { img: sv('cmp-store-bad', 'Gear in sun'), c: 'Wet and in the sun.' } },
      ],
      safetyNotes: ['Keep sanitiser and hot water away from guests and children.'],
      quiz: [
        mcq('How often do you sanitise masks and snorkels?', ['Weekly', 'Before and after every use', 'When dirty', 'Never'], 1, 'Before and after every use.'),
        mcq('Where should gear dry?', ['In full sun — faster', 'In the shade', 'In a closed bag', 'On the hot car'], 1, 'In the shade. Sun damages the material.'),
      ],
      practical: ['Clean and dry one board set and one snorkel set.'],
    },
    {
      id: 'L19', num: 19, title: 'Damage identification', minutes: 10, safety: true, supervisor: false, video: 'inspect',
      image: sv('dmg-board', 'Common paddleboard damage'),
      objective: 'Spot damage early, tell wear from damage, and report it correctly.',
      steps: [
        { t: 'Leaks', c: 'Soft spots, hissing, bubbles when you wet a seam with soapy water.', img: sv('dmg-board', 'Leak bubbles on a seam') },
        { t: 'Cracks and splits', c: 'Fin boxes, paddle blades, mask lenses, fin blades.', img: sv('dmg-snorkel', 'Cracked lens and split fin') },
        { t: 'Straps and buckles', c: 'Frayed straps, cracked buckles, missing whistles on life jackets.', img: sv('dmg-pfd', 'Life jacket damage') },
        { t: 'Wear or damage?', c: 'Scuffs and faded colour are wear. Anything that affects safety or holding air is damage.', icon: 'eye' },
        { t: 'Report it', c: 'Photo, gear code, what happened. Set to maintenance. Tell Delroy.', icon: 'camera' },
      ],
      compare: [],
      safetyNotes: ['Never try to repair safety gear yourself unless Delroy has trained you to.'],
      quiz: [
        mcq('Which is DAMAGE (not wear)?', ['Faded colour', 'Small scuff on the rail', 'A buckle that will not click', 'Sand on the deck'], 2, 'A broken buckle affects safety.'),
        mcq('What goes in a damage report?', ['Photo, gear code, what happened', 'Only the date', 'Nothing — just fix it', 'Guest\'s card number'], 0, 'Photo, code and what happened.'),
      ],
      practical: ['Find and report one real or demo fault correctly.'],
    },
    {
      id: 'L20', num: 20, title: 'Incident reporting', minutes: 15, safety: true, supervisor: true, video: 'service',
      image: sv('sc-incident', 'Drawing of the incident steps: make safe, call for help, report'),
      objective: 'Respond to an incident in the right order — safety first — and report it fully.',
      steps: [
        { t: 'Make it safe', c: 'Get people out of danger without putting yourself in danger.', icon: 'shield' },
        { t: 'Call for help', c: 'Call 999 or 911 for police, fire and Coast Guard. Bequia Hospital 784-458-3294.', img: sv('dg-acc', 'Phone, walkie-talkie and first aid kit') },
        { t: 'First aid within your training', c: 'Only what you are trained to do. Our CPR guide is in the app.', icon: 'first-aid' },
        { t: 'Tell Delroy', c: 'As soon as people are safe.', icon: 'whatsapp' },
        { t: 'Write it down', c: 'Who, what, when, where, witnesses, photos, gear codes — while you remember.', img: sv('sc-incident', 'Incident report card') },
        { t: 'Facts only', c: 'Do not guess, blame or admit fault. Just the facts.', icon: 'clipboard' },
      ],
      compare: [],
      safetyNotes: ['Your safety matters too. Do not enter the water beyond your ability.', 'Internal training is not a first-aid or lifeguard qualification.'],
      quiz: [
        seq('Put these in order.', ['Make it safe', 'Call for help', 'First aid within your training', 'Tell Delroy', 'Write it down'], 'Safety first, then help, care, owner, report.'),
        mcq('What should an incident report contain?', ['Your opinion of who is to blame', 'Facts: who, what, when, where, witnesses, photos', 'Only the guest\'s name', 'Nothing'], 1, 'Facts only.'),
      ],
      practical: ['Talk through a practice incident with the supervisor and fill in a report.'],
    },
    {
      id: 'L21', num: 21, title: 'Customer complaints', minutes: 10, safety: false, supervisor: false, video: 'service',
      image: sv('cmp-service-good', 'Staff member listening calmly to a guest'),
      objective: 'Handle complaints calmly and fairly, and know when to pass them to Delroy.',
      steps: [
        { t: 'Listen', c: 'Let them finish. Do not interrupt.', img: sv('cmp-service-good', 'Staff member facing the guest and listening') },
        { t: 'Apologise for the experience', c: '"I\'m sorry this happened."', icon: 'hand' },
        { t: 'Solve what you can', c: 'Swap gear, fix a fit, adjust a time.', img: sh('dispatch-services', 'Equipment and Services screen for swapping or turning off faulty gear') },
        { t: 'Refunds go to Delroy', c: 'Never promise money back yourself. Weather problems: free rebooking or full refund — Delroy arranges it.', icon: 'cash' },
        { t: 'Thank them', c: 'Thank them for telling you.', icon: 'star' },
      ],
      compare: [],
      safetyNotes: [],
      quiz: [
        mcq('A guest wants a refund. What do you do?', ['Give cash from the float', 'Listen, then pass it to Delroy', 'Say no', 'Ignore it'], 1, 'Listen, then pass refund decisions to Delroy.'),
      ],
      practical: ['Handle a practice complaint role-play with the supervisor.'],
      roleplay: 'RP_LATE',
    },
    {
      id: 'L22', num: 22, title: 'Hotel and taxi partnerships', minutes: 10, safety: false, supervisor: false, video: 'service',
      image: ph('qr', 'Our WhatsApp booking QR card', 'business'),
      objective: 'Understand how partner referrals work and represent the business well with hotels and taxi drivers.',
      steps: [
        { t: 'Partner links', c: 'Each partner gets its own link and QR code. Guests who book through it are credited to that partner for 30 days.', img: ph('qr', 'Our QR booking card', 'business') },
        { t: 'Commission on completed bookings', c: 'Partners earn on completed bookings only. Delroy sets the rate — never promise a rate yourself.', icon: 'handshake' },
        { t: 'Visit professionally', c: 'Clean, on time, flyers and QR cards ready.', img: sv('cmp-service-good', 'Friendly, professional staff member') },
        { t: 'Taxi drivers', c: 'Drivers can have a partner code too. Ask Delroy to make one.', icon: 'truck' },
      ],
      compare: [],
      safetyNotes: [],
      quiz: [
        mcq('A hotel asks what commission they get. You say:', ['20%', 'Whatever they want', 'Delroy will confirm the rate', 'None'], 2, 'Only Delroy sets partner rates.'),
        mcq('When does a partner earn commission?', ['On every enquiry', 'On completed bookings', 'Monthly regardless', 'Never'], 1, 'On completed bookings.'),
      ],
      practical: ['Explain the partner link to the supervisor as if they were a hotel manager.'],
    },
    {
      id: 'L23', num: 23, title: 'Daily cash reconciliation', minutes: 15, safety: false, supervisor: true, video: 'reporting',
      image: sv('cmp-cash-good', 'Cash count sheet matching the bookings'),
      objective: 'Count the day\'s cash, match it to the day\'s cash bookings, and report any difference honestly.',
      steps: [
        { t: 'Start with the float', c: 'Know the float (change) you started with.', icon: 'cash' },
        { t: 'Count by note and coin', c: 'Use the Cash Counter tool in Practice.', img: sv('cmp-cash-good', 'Cash count sheet counted by note and coin') },
        { t: 'Add up cash bookings', c: 'Total the cash paid for today\'s completed bookings.', icon: 'list' },
        { t: 'Compare', c: 'Counted cash − float should equal cash bookings.', img: sv('cmp-cash-good', 'Matching count') },
        { t: 'Report differences', c: 'Over or short — report the exact amount. Never cover a shortfall from your own pocket.', img: sv('cmp-cash-bad', 'A count that was guessed and not reported — what not to do') },
      ],
      compare: [
        { title: 'Correct and incorrect cash reconciliation', good: { img: sv('cmp-cash-good', 'Count matches with notes'), c: 'Counted by denomination, matches, sent.' }, bad: { img: sv('cmp-cash-bad', 'Uncounted cash, missing amounts'), c: 'Guessed, not matched, not sent.' } },
      ],
      safetyNotes: ['Count cash out of sight of the public.'],
      quiz: [
        mcq('Float EC$100. You count EC$415. Cash bookings EC$315. Result?', ['EC$100 short', 'It matches', 'EC$15 over', 'EC$15 short'], 1, '415 − 100 = 315. It matches.'),
        mcq('You are EC$20 short. What do you do?', ['Add EC$20 of your own', 'Report EC$20 short', 'Say nothing', 'Change the bookings'], 1, 'Report it exactly. Never cover it up.'),
      ],
      practical: ['Count a practice cash bag with the Cash Counter and reconcile it.'],
      tool: 'cash',
    },
    {
      id: 'L24', num: 24, title: 'End-of-shift reporting', minutes: 10, safety: false, supervisor: false, video: 'reporting',
      image: sv('cmp-docs-good', 'Completed end-of-shift report'),
      objective: 'Close your shift properly and send a complete report to Delroy.',
      steps: [
        { t: 'Bookings up to date', c: 'Every booking shows the right status in the staff app.', img: sh('dispatch-list', 'Staff app bookings list') },
        { t: 'Gear back and counted', c: 'All gear returned, counted, cleaned and stored in the shade.', icon: 'box' },
        { t: 'Faults reported', c: 'Damaged items set to maintenance and reported.', icon: 'alert' },
        { t: 'Charge everything', c: 'Business phone and walkie-talkies on charge.', icon: 'phone' },
        { t: 'Cash reconciled', c: 'Use the Cash Counter.', img: sv('cmp-cash-good', 'Cash count that matches') },
        { t: 'Send the report', c: 'Use Shift Report in Practice — it builds the WhatsApp message for you.', img: sh('tool-shift-send', 'Shift report with the Send to Delroy button') },
      ],
      compare: [],
      safetyNotes: [],
      quiz: [
        mcq('Which is NOT part of closing a shift?', ['Charging the phone', 'Reconciling cash', 'Leaving boards in the sun to dry', 'Reporting faults'], 2, 'Gear dries in the shade, never the sun.'),
      ],
      practical: ['Send a practice shift report to the supervisor.'],
      tool: 'shift',
      sandbox: 'report',
    },
    {
      id: 'L25', num: 25, title: 'Employee performance evaluation', minutes: 10, safety: false, supervisor: false, video: 'reporting',
      image: sv('cmp-docs-good', 'Trial review checklist'),
      objective: 'Understand how your trial is assessed, how your pay and commission work, and what happens at the end.',
      steps: [
        { t: 'What is tracked', c: 'Lessons, quiz scores, practical checks, owner sign-offs, mistakes, improvement and sales.', img: sv('cmp-docs-good', 'A completed checklist') },
        { t: 'Halfway check-in', c: 'Delroy reviews your progress and agrees what to improve.', icon: 'chat' },
        { t: 'Last day review', c: 'Delroy decides: offer, extend the trial, or end it.', icon: 'flag' },
        { t: 'Your pay and commission', c: 'Open "My trial" on the home screen to see your approved terms.', img: sh('sbx-commission', 'Commission practice in the training sandbox', 'sandbox') },
        { t: 'What this is not', c: 'Completing this academy is internal training. It is not a professional water-sports, lifeguard or first-aid qualification.', icon: 'shield' },
      ],
      compare: [],
      safetyNotes: [],
      quiz: [
        mcq('Is finishing the academy a lifeguard qualification?', ['Yes', 'No — it is internal training only', 'Only for safety lessons', 'After the last day'], 1, 'Internal training only.'),
        mcq('Where do you see your trial terms?', ['Ask a co-worker', '"My trial" on the home screen', 'The public website', 'Nowhere'], 1, '"My trial" on the home screen.'),
      ],
      practical: ['Last day: final review meeting with Delroy.'],
      sandbox: 'commission',
    },
  ];

  // ── ROLE-PLAY SIMULATIONS ──────────────────────────────────────────
  const roleplays = {
    RP_NERVOUS: {
      title: 'A nervous first-timer', lesson: 'L09',
      nodes: {
        start: { say: 'Hi… I\'ve never done this before. I\'m honestly a bit scared I\'ll fall in.', choices: [
          { t: '"No worries! Most people fall in once — it\'s part of the fun. Let\'s start on your knees in calm water, and I\'ll show you everything."', score: 2, fb: 'Warm, honest and gives a plan.', next: 'n2' },
          { t: '"You\'ll be fine, it\'s easy."', score: 1, fb: 'Friendly but doesn\'t help them feel safe.', next: 'n2' },
          { t: '"Maybe this isn\'t for you then."', score: 0, fb: 'Puts the guest off. Encourage them safely.', next: 'n2' },
        ] },
        n2: { say: 'Do I really need the life jacket? It\'s so hot.', choices: [
          { t: '"Yes, everyone wears one on the water — it\'s our rule and it keeps you safe. Let me fit it so it\'s comfortable."', score: 2, fb: 'Firm on safety, kind in tone.', next: 'n3' },
          { t: '"Just hold it on the board."', score: 0, fb: 'Never. Every guest wears a life jacket on the water.', next: 'n3' },
          { t: '"It\'s up to you."', score: 0, fb: 'Not up to them. It is our rule.', next: 'n3' },
        ] },
        n3: { say: 'Okay. What if I drift too far?', choices: [
          { t: '"Paddle into the wind first so coming back is easy. Stay inside this area. If you need help, blow the whistle and wave both arms — we\'re watching."', score: 2, fb: 'Clear, practical briefing points.', next: 'end' },
          { t: '"You won\'t."', score: 0, fb: 'Missed the chance to brief them.', next: 'end' },
        ] },
        end: { end: true },
      },
    },
    RP_WIND: {
      title: 'Guest wants to go out in high wind', lesson: 'L08',
      nodes: {
        start: { say: 'The wind meter says it\'s really gusty, but we only have today. Can we go anyway?', choices: [
          { t: '"I\'m sorry — it\'s above our safe limit right now. You can rebook free for another day, or get a full refund. Let\'s look at tomorrow."', score: 2, fb: 'Safety first and you offered the policy.', next: 'n2' },
          { t: '"Okay, but stay close."', score: 0, fb: 'Never rent when conditions are unsafe.', next: 'n2' },
          { t: '"Let me ask my co-worker if they think it\'s fine."', score: 1, fb: 'Our limits decide, not opinions. If unsure, call Delroy.', next: 'n2' },
        ] },
        n2: { say: 'That\'s really disappointing. We paid a deposit!', choices: [
          { t: '"I understand. Your deposit is safe — you choose a free rebooking or a full refund. I\'ll message Delroy now to arrange it."', score: 2, fb: 'Empathy plus the exact policy.', next: 'end' },
          { t: '"Not my problem."', score: 0, fb: 'Stay kind and offer the policy.', next: 'end' },
        ] },
        end: { end: true },
      },
    },
    RP_LATE: {
      title: 'Complaint about a late delivery', lesson: 'L21',
      nodes: {
        start: { say: 'You\'re 30 minutes late! We\'ve been waiting in the sun.', choices: [
          { t: '"I\'m really sorry you waited. Let\'s get you set up straight away — and I\'ll make sure you still get your full rental time."', score: 1, fb: 'Good apology — but only promise extra time if Delroy agrees.', next: 'n2' },
          { t: '"I\'m really sorry you waited. Let me get you on the water quickly, and I\'ll tell Delroy so he can make it right."', score: 2, fb: 'Apology, action, and the decision goes to Delroy.', next: 'n2' },
          { t: '"Traffic was bad, not my fault."', score: 0, fb: 'Excuses make it worse. Apologise first.', next: 'n2' },
        ] },
        n2: { say: 'I want some money back.', choices: [
          { t: '"I understand. I can\'t decide refunds myself, but I\'m messaging Delroy right now with your booking reference."', score: 2, fb: 'Honest and passes it on correctly.', next: 'end' },
          { t: '"Here\'s EC$20 from the float."', score: 0, fb: 'Never refund from the float. Delroy decides.', next: 'end' },
        ] },
        end: { end: true },
      },
    },
  };

  // ── VIDEO CENTRE CATEGORIES ─────────────────────────────────────────
  // No built-in videos: only owner uploads and owner-approved links.
  const videoCategories = [
    { id: 'prep', label: 'Equipment preparation' },
    { id: 'inspect', label: 'Equipment inspection' },
    { id: 'briefing', label: 'Safety briefings' },
    { id: 'booking', label: 'Booking management' },
    { id: 'delivery', label: 'Delivery and collection' },
    { id: 'service', label: 'Customer service' },
    { id: 'cleaning', label: 'Cleaning and maintenance' },
    { id: 'reporting', label: 'Daily reporting' },
  ];

  // ── 14-DAY TRIAL PLAN ───────────────────────────────────────────────
  const trialPlan = [
    { day: 1, lessons: ['L01', 'L02', 'L03'], focus: 'Welcome, the business and the gear' },
    { day: 2, lessons: ['L04', 'L05'], focus: 'Preparing and inspecting gear' },
    { day: 3, lessons: ['L06', 'L07'], focus: 'Life jackets and weather' },
    { day: 4, lessons: ['L08', 'L09'], focus: 'Safety briefings and guests' },
    { day: 5, lessons: ['L11', 'L13'], focus: 'Bookings and waivers' },
    { day: 6, lessons: ['L12', 'L23'], focus: 'Payments and cash' },
    { day: 7, lessons: [], focus: 'Review day: retake weak quizzes. Day 7 check-in with Delroy.' },
    { day: 8, lessons: ['L14', 'L15'], focus: 'Transport and handover' },
    { day: 9, lessons: ['L16', 'L17'], focus: 'Proof of delivery and collection' },
    { day: 10, lessons: ['L18', 'L19'], focus: 'Cleaning and damage' },
    { day: 11, lessons: ['L20', 'L21'], focus: 'Incidents and complaints' },
    { day: 12, lessons: ['L10', 'L22'], focus: 'Sales and partners' },
    { day: 13, lessons: ['L24'], focus: 'End of shift, full sandbox run' },
    { day: 14, lessons: ['L25'], focus: 'Final practicals and Day 14 review' },
  ];

  // ── TRAINING SANDBOX DEMO DATA (never sent anywhere) ────────────────
  // Prices mirror the live booking page (index.html GEAR). tests/academy.test.js
  // fails if they drift apart.
  const sandbox = {
    prices: {
      SUP: { name: 'Paddle Board', price60: 40, priceHD: 80, priceFD: 120 },
      SNK: { name: 'Snorkel Set', price60: 15, priceHD: 40, priceFD: 55 },
      FLT: { name: 'Floating Tube', price60: 15, priceHD: 30, priceFD: 45 },
      FLC: { name: 'Floating Lounge Chair', price60: 10, priceFD: 20 },
      BPG: { name: 'Beach Paddle Games', price60: 8, priceFD: 15 },
    },
    durations: [{ key: 'price60', label: '1 Hour' }, { key: 'priceHD', label: 'Half Day' }, { key: 'priceFD', label: 'Full Day' }],
    inventory: [
      { code: 'PB-1', type: 'SUP', note: 'Rainbow Snake' }, { code: 'PB-2', type: 'SUP', note: 'Sea Turtle' }, { code: 'PB-3', type: 'SUP', note: 'Horizon (yellow)' },
      { code: 'PB-5', type: 'SUP', note: 'Manta Ray #1', status: 'maintenance' }, { code: 'SK-1', type: 'SNK' }, { code: 'SK-2', type: 'SNK' }, { code: 'SK-3', type: 'SNK' },
      { code: 'FL-1', type: 'FLT' }, { code: 'FL-2', type: 'FLT' }, { code: 'LC-1', type: 'FLC' }, { code: 'BG-1', type: 'BPG' },
      { code: 'LJ-A1', type: 'PFD' }, { code: 'LJ-A2', type: 'PFD' }, { code: 'LJ-A3', type: 'PFD' }, { code: 'LJ-K1', type: 'PFD' },
    ],
    guests: [
      { name: 'Demo Guest — Sam Carter', phone: '000-0000', group: 2 },
      { name: 'Demo Guest — Ana Lopez', phone: '000-0001', group: 3 },
    ],
    chat: {
      guest: 'Hi! Is the paddleboard OK for my 9-year-old? And do you have life jackets for kids?',
      replies: [
        { t: 'Hi! Yes — children can join with an adult. Kids\' life jackets are free, and we\'ll fit one for your child. What time would you like?', ok: true, fb: 'Answers both questions, friendly, moves to booking.' },
        { t: 'yes', ok: false, fb: 'Too short — answer both questions and help them book.' },
        { t: 'Kids can go without a life jacket if they swim well.', ok: false, fb: 'Wrong and unsafe. Every guest wears a life jacket.' },
      ],
    },
  };

  window.ACADEMY = { version: '1.0.0', equipment, lessons, roleplays, videoCategories, trialPlan, sandbox };
})();
