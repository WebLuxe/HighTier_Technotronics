/* =============================================================================
   Technotronics Ltd: everything about the business in one place.
   Facts come from technotronics.mu (contact, about and repair pages, Nov 2026).
   After editing, run `npm run build`.
   ============================================================================= */
export default {
    name: 'Technotronics',
    legal: 'Technotronics Ltd',
    since: 2009,

    // The web address of the live site (used for the sitemap, share previews and Google).
    siteUrl: 'https://technotronics.mu/',
    // The same site also runs as a preview on GitHub Pages under this folder, until the domain points there.
    previewPath: '/HighTier_Technotronics/',

    phones: ['5893 6333', '5290 4333', '5290 8861'],
    whatsapp: '23052904333',              // the WhatsApp button on the current site
    email: 'info@technotronics.mu',
    address: ['Vacoas Square Mall', 'Quinze Canton, Vacoas', 'Mauritius'],
    map: 'https://maps.google.com/maps?q=Vacoas%20Square%20Mall%2C%20Quinze%20Canton%2C%20Vacoas%2C%20Mauritius&z=16&output=embed',
    directions: 'https://www.google.com/maps/dir/?api=1&destination=Vacoas+Square+Mall,+Vacoas,+Mauritius',

    // Opening hours, Mauritius time. 0 = Sunday. Public holidays follow Sunday hours.
    hours: {
        0: ['10:30', '15:00'],
        1: ['10:30', '19:30'], 2: ['10:30', '19:30'], 3: ['10:30', '19:30'],
        4: ['10:30', '19:30'], 5: ['10:30', '19:30'], 6: ['10:30', '19:30']
    },
    timeZone: 'Indian/Mauritius',

    freeDelivery: 10000,
    delivery: 'Free island-wide delivery on orders over Rs 10,000',
    finance: 'Pay monthly through CIM Finance or Rogers Capital',   // from their own listings

    social: { facebook: '', instagram: '', tiktok: '' },          // CONFIRM: add the shop's pages

    // Demo mode: WhatsApp, calls, email and forms show what would happen instead
    // of contacting the shop, and search engines are asked not to index the site.
    // false = the live site: buttons contact the shop for real and Google may index it.
    // On (true) while the site is a proposal: set to false when Technotronics signs, then rebuild.
    demo: true
};
