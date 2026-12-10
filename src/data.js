// All expedition facts come from the Dhara Expedition Brochure 2027 and
// Sponsorship Proposal 2027. Edit here; the page reads from this file.

export const CONTACT = {
  email: 'nsrawat.rawat09@gmail.com',
  people: [
    { name: 'Vipin Chaudhary', role: 'Expedition Leader', phone: '+91 97183 71020' },
    { name: 'Dr. Nishant Singh Rawat', role: 'Co-lead & Narrative', phone: '+91 75032 60909' },
  ],
};

export const STAGES = [
  { id: 'A', name: 'Himalayan source', days: 'Days 1–6', dates: '23–28 May', from: 'Gaumukh', to: 'Haridwar', km: 396, color: '#4f86b4',
    mood: 'Cold, clean, cinematic', text: 'Prayer flags and the grey ice mouth of the river, then four days of descent through pine and deodar beside the roaring young Bhagirathi.' },
  { id: 'B', name: 'Upper plains', days: 'Days 7–16', dates: '29 May – 7 Jun', from: 'Haridwar', to: 'Prayagraj', km: 827, color: '#c99a3e',
    mood: 'Heat arrives, history deepens', text: 'Long straight roads through sugar cane and wheat stubble; Hastinapur, Bithoor and the Valmiki ashram; and the Sangam at Prayagraj.' },
  { id: 'C', name: 'Middle Ganga', days: 'Days 17–25', dates: '8–16 Jun', from: 'Prayagraj', to: 'Bhagalpur', km: 714, color: '#c25a3f',
    mood: 'The furnace and the heart', text: 'Kashi at dawn, then Bihar: the heat at its worst, the roads at their roughest, the river at its widest.' },
  { id: 'D', name: 'Bhagirathi–Hooghly delta', days: 'Days 26–31', dates: '17–22 Jun', from: 'Bhagalpur', to: 'Gangasagar', km: 601, color: '#3f8a58',
    mood: 'Green, wet, downhill to the sea', text: "Bengal's palm and paddy under the first monsoon rains; Plassey, Kalna, Kolkata, and the last ferry to Gangasagar." },
];

// Route waypoints: approximate lat/lon, elevation (m), cumulative km ridden
// (Gaumukh is -18: the trek down to Gangotri, where cycling starts), day, stage index.
export const ROUTE = [
  { name: 'Gaumukh', lat: 30.926, lon: 79.081, el: 4000, km: -18, day: 1, s: 0, major: true },
  { name: 'Gangotri', lat: 30.994, lon: 78.940, el: 3100, km: 0, day: 2, s: 0 },
  { name: 'Uttarkashi', lat: 30.729, lon: 78.443, el: 1158, km: 100, day: 2, s: 0 },
  { name: 'New Tehri', lat: 30.380, lon: 78.430, el: 830, km: 220, day: 3, s: 0 },
  { name: 'Devprayag', lat: 30.146, lon: 78.598, el: 475, km: 303, day: 4, s: 0 },
  { name: 'Rishikesh', lat: 30.087, lon: 78.268, el: 372, km: 370, day: 5, s: 0 },
  { name: 'Haridwar', lat: 29.946, lon: 78.164, el: 314, km: 396, day: 5, s: 0, major: true },
  { name: 'Shukratal', lat: 29.470, lon: 78.040, el: 240, km: 468, day: 7, s: 1 },
  { name: 'Garhmukteshwar', lat: 28.787, lon: 78.103, el: 215, km: 566, day: 8, s: 1 },
  { name: 'Narora', lat: 28.197, lon: 78.381, el: 178, km: 646, day: 9, s: 1 },
  { name: 'Kachhla', lat: 27.930, lon: 78.860, el: 165, km: 723, day: 10, s: 1 },
  { name: 'Farrukhabad', lat: 27.390, lon: 79.580, el: 150, km: 837, day: 11, s: 1 },
  { name: 'Bithoor', lat: 26.612, lon: 80.272, el: 126, km: 970, day: 12, s: 1 },
  { name: 'Kanpur', lat: 26.449, lon: 80.331, el: 126, km: 995, day: 13, s: 1, major: true },
  { name: 'Dalmau', lat: 26.066, lon: 81.030, el: 110, km: 1106, day: 14, s: 1 },
  { name: 'Prayagraj', lat: 25.430, lon: 81.885, el: 98, km: 1223, day: 15, s: 1, major: true },
  { name: 'Mirzapur', lat: 25.146, lon: 82.569, el: 82, km: 1310, day: 17, s: 2 },
  { name: 'Varanasi', lat: 25.317, lon: 83.010, el: 81, km: 1376, day: 18, s: 2, major: true },
  { name: 'Buxar', lat: 25.564, lon: 83.978, el: 60, km: 1508, day: 20, s: 2 },
  { name: 'Chapra', lat: 25.780, lon: 84.727, el: 52, km: 1620, day: 21, s: 2 },
  { name: 'Patna', lat: 25.594, lon: 85.137, el: 53, km: 1690, day: 22, s: 2, major: true },
  { name: 'Simariya', lat: 25.420, lon: 86.050, el: 50, km: 1800, day: 24, s: 2 },
  { name: 'Bhagalpur', lat: 25.244, lon: 86.971, el: 45, km: 1937, day: 25, s: 2 },
  { name: 'Sahibganj', lat: 25.250, lon: 87.640, el: 38, km: 2015, day: 26, s: 3 },
  { name: 'Farakka', lat: 24.814, lon: 87.920, el: 30, km: 2070, day: 27, s: 3 },
  { name: 'Jangipur', lat: 24.470, lon: 88.070, el: 25, km: 2140, day: 27, s: 3 },
  { name: 'Plassey', lat: 23.800, lon: 88.250, el: 18, km: 2237, day: 28, s: 3 },
  { name: 'Kalna', lat: 23.220, lon: 88.360, el: 12, km: 2327, day: 29, s: 3 },
  { name: 'Kolkata', lat: 22.572, lon: 88.364, el: 9, km: 2421, day: 30, s: 3, major: true },
  { name: 'Gangasagar', lat: 21.640, lon: 88.080, el: 0, km: 2538, day: 31, s: 3, major: true },
];

export const STOPS = [
  { day: 'Day 1', name: 'Gaumukh', text: 'The snout of the Gangotri Glacier at about 4,000 m, where the Bhagirathi is born. Reached only on foot. The film’s opening frame.' },
  { day: 'Days 5–6', name: 'Haridwar', text: 'The Ganga’s gateway to the plains. The Har Ki Pauri aarti at dusk, the end of the mountains and the first big public event.' },
  { day: 'Day 13', name: 'Kanpur', text: 'Industrial heart and a national symbol of river pollution, with the 1857 trail. A short riding day for a college talk.' },
  { day: 'Days 15–16', name: 'Prayagraj', text: 'The Triveni Sangam: the strongest spiritual and environmental backdrop on the route, and our main water-sampling event.' },
  { day: 'Days 18–19', name: 'Varanasi', text: 'Kashi, one of the oldest continuously inhabited cities in the world. More than eighty ghats and the evening aarti.' },
  { day: 'Days 22–23', name: 'Patna', text: 'Ancient Pataliputra. The service point at about 1,700 km: new chains, new tyres and a medical check.' },
  { day: 'Day 30', name: 'Kolkata', text: 'The City of Joy on the Hooghly: Howrah Bridge, the riverfront, and the river’s last great city.' },
  { day: 'Day 31', name: 'Gangasagar', text: 'Where the Ganga meets the Bay of Bengal. The Kapil Muni temple, the ritual dip and the lighthouse.' },
];

// Partner tiers: overview only. Prices stay in the confidential proposal.
export const TIERS = [
  { name: 'Title Partner', slots: '1 slot', text: '“Dhara, powered by your brand.” Front-of-jersey and vehicle bonnet, open and close of the documentary, a dedicated brand film and first right to renew.' },
  { name: 'Associate Partner', slots: '3 slots', text: 'Jersey sleeve and vehicle side panel, four social features, a 2-minute branded cut and a place on the live tracker for 12 months.' },
  { name: 'Cause Partner', slots: '1 per cause', text: 'Environment, Education or Heritage. Your name on that cause’s activations across the whole route, with its own impact report.' },
  { name: 'State-Leg Partner', slots: '1 per state', text: 'Own a state: its content, its city event and local media association, from the glacier in Uttarakhand to the sea in Bengal.' },
  { name: 'Official In-Kind Partner', slots: '1 per category', text: 'Cycles, vehicle, nutrition, apparel, eyewear, tech or stay. Your product in daily content, tagged posts and a staff ride-along day.' },
  { name: 'Knowledge / Media Partner', slots: 'Open', text: 'No cash. Co-branding, field footage, data and quotes for your channels, and joint activations.' },
];

// Set available:false once a leg is sold.
export const LEGS = [
  { name: 'Uttarakhand', dates: '23–28 May', km: 396, moment: 'The glacier, the flag-off, the Haridwar aarti', available: true },
  { name: 'Uttar Pradesh', dates: '29 May – 10 Jun', km: 980, moment: 'Kanpur college talk, the Sangam, Kashi rest day', available: true },
  { name: 'Bihar', dates: '11–16 Jun', km: 561, moment: 'Patna service day and clean-up hour', available: true },
  { name: 'Jharkhand', dates: '17 Jun', km: 78, moment: 'Sahibganj crossing; a youth session', available: true },
  { name: 'West Bengal', dates: '18–22 Jun', km: 523, moment: 'Kolkata arrival and the finish at Gangasagar', available: true },
];

export const BUDGET = [
  { item: 'Cycles and riding kit', lean: 155000 },
  { item: 'Support vehicle + driver (~3,000 km)', lean: 140000 },
  { item: 'Stay and meals for riders and crew', lean: 95000 },
  { item: 'Nutrition, permits, insurance, travel, comms', lean: 76000 },
  { item: 'Documentation, activations, design', lean: 28000 },
  { item: 'Contingency (~12%)', lean: 60000 },
];

// What a gift covers, worked out from the lean budget (amount ÷ days or activations).
export const GIFTS = [
  { amount: 400, what: 'About one day of on-ride food and electrolytes for the team.' },
  { amount: 700, what: 'About the materials for one school session or one ghat clean-up.' },
  { amount: 3000, what: 'About one day of stay and meals for the riders and crew.' },
  { amount: 4400, what: 'About one day of the support vehicle and its driver.' },
  { amount: 18000, what: 'Insurance for the whole ride: medical, adventure and the bikes.' },
];
