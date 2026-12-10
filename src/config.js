// Site switches. Everything here is safe to leave empty: the site falls back
// to "opening soon" and to opening the visitor's email app.

export const DONATE = {
  // Turn on only after the receiving entity, receipts and (for foreign money) FCRA are sorted.
  open: false,

  // Donors in India: a hosted payment page (for example a Razorpay Payment Page)
  // that takes any amount and issues receipts. Paste its full https:// link.
  indiaUrl: '',

  // Donors abroad: a page run by an FCRA-registered partner or a crowdfunding
  // platform that can legally accept foreign contributions. Paste its link.
  internationalUrl: '',

  // Cash target and amount raised so far, in rupees. Update raised by hand.
  target: 650000,
  raised: 0,
  // Optional: date the raised figure was last updated, e.g. '2027-02-15'.
  updated: '',
};

// Where the partner form and "notify me" box send entries. Works with any
// service that accepts a JSON POST and returns 2xx (Formspree, Web3Forms,
// Getform, a Google Apps Script web app...). Leave empty to use email instead.
export const FORMS = {
  endpoint: '',
  // Extra fields some services need, e.g. { access_key: '...' } for Web3Forms.
  extra: {},
};
