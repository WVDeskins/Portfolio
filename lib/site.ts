// Site-wide details that don't live in Notion.
export const site = {
  name: 'Will Deskins',
  email: 'Deskins21@gmail.com',
  linkedin: 'https://www.linkedin.com/in/will-deskins-88762b51',
  description: 'Will Deskins, product designer in Pittsburgh.',
  about: [
    "I'm a product designer in Pittsburgh. I most recently led design as Staff Product Designer at Bloomfield Robotics, making tools for growers in the field and the office.",
    'Before that I designed for Penn Entertainment, PNC Wealth and ServiceLink. I like hard problems with real-world constraints, and working side by side with engineers.',
  ],
  details: [
    ['Based', 'Millvale, Pittsburgh'],
    ['Focus', 'Product & UX design, robotics'],
    ['Studied', 'BA Art and Design, West Virginia University'],
  ] as [string, string][],
  // Download button in About. To update it, replace the PDF in /public and keep the same file name.
  resume: '/WillDeskins-Resume.pdf',
  // Work history in About, newest first. **Double stars** make text bold.
  history: [
    { company: 'Bloomfield Robotics', dates: '2024 – 2026', position: 'Staff Product Designer', wins: [
      '**Cut setup-related support tickets 77%**, nearly halved time-to-first-scan (35 to 18 min), and enabled growers to self-resolve 80% of camera and ATV issues by redesigning the camera setup app and adding in-product troubleshooting steps.',
      'Unlocked **expansion into 3+ crops and 40+ varieties** by replacing a dashboard that needed constant per-crop changes with a universal, detection-level architecture.',
      "Grew farmers' digital engagement **300% year over year** by replacing a map-only UI with data-driven reporting.",
    ] },
    { company: 'Penn Entertainment', dates: '2022 – 2023', position: 'Sr. Product Designer', wins: [
      '**Drove ~3,000 bet slip shares** a week by designing social sharing for group chats and social media, turning bettors into a referral channel.',
      "Helped consolidate Barstool Sportsbook into Penn's new flagship app by migrating it into a theme within a shared platform.",
    ] },
    { company: 'PNC Wealth', dates: '2018 – 2022', position: 'Sr. Product Designer', wins: [
      '**Cut client onboarding from 3–4 meetings to 1–2** by designing an app that let clients gather documents ahead of time, shifting meetings from paperwork to life planning.',
      'Ensured pages and components met **WCAG accessibility standards** across the PNC Wealth experience.',
    ] },
    { company: 'ServiceLink', dates: '2015 – 2018', position: 'Product Designer', wins: [
      'Helped home buyers schedule appraisals sooner by leading the vision for a cross-platform scheduling app, with a companion appraiser app that auto-booked assignments onto their calendars.',
    ] },
  ],
  aboutPhoto: { src: '/about-van.png', alt: 'Will sitting on the bumper of his red Volkswagen camper van at a roadside overlook at dusk' },
  aboutLink: { label: 'Read my WVU Stories profile, Connect the Dots', url: 'https://stories.wvu.edu/connect-the-dots' },
  // Covers kept in /public/covers, by project slug. These win over the Notion Cover,
  // so delete a line here to go back to whatever is uploaded in Notion.
  covers: {
    wegmans: { src: '/covers/wegmans-inventory.webp', bg: '#c9d7ee', alt: 'Tablet showing the Wegmans Equipment Ordering Application' },
    servicelink: { src: '/covers/servicelink-appraisal.webp', bg: '#bde9fb', alt: 'Three phone screens for appraisers: a day schedule, a property and a monthly orders summary' },
  } as Record<string, { src: string; bg: string; alt: string }>,
  // Covers show at 916 × 567 and are trimmed evenly to fit. Name the edge to keep when something
  // important sits near it, by project slug.
  coverKeep: {
    'crop-and-farm-management': 'top', // the chart is near the top
  } as Record<string, string>,
  // Videos kept in /public/videos as name.webm, name.mp4 and name-poster.jpg (1018 × 866), with the
  // description screen readers hear. In Notion, upload name.mp4 to a video block and this copy plays.
  videos: {
    'season-boundary': 'An ATV drives through vineyard rows, then a boundary is drawn around the land and labeled Assigned to Sunday Road Vineyard',
    'onboarding-setup': "Bloom Go connects to the camera, then guides the operator through row alignment, an arm's length crop distance, camera balance and aiming",
    'bloomgo-error-handling': 'Bloom Go stops a scan because the memory card is full, shows how to replace the card, then confirms the error is resolved and scanning resumes',
    'screen-reflections': "Clouds drift across two tablets. The sky's reflection hides the buttons on the old dark screen, while the new light screen stays readable",
    'operation-to-plant': 'The dashboard map zooms from every ranch in the operation to one ranch, then a block, then a single scan point and its photo',
    'report-builder': 'An empty report is filled in with dates, ranches and grape varieties, then its charts are opened up from dates to ranches to blocks',
    'block-tools': 'A block map is filtered by berry diameter, uniformity and shoot length, then a weak area is circled, reviewed and given a comment',
    'variety-stages': 'A blueberry variety is edited: a stage is renamed, colors are added from a dropdown, a size slider is set, and the variety is saved',
    'shareable-betslip': 'On an iPhone, a bet slip is shared to a group chat with the message Easy money tonight, and friends react with hearts and thumbs up',
    'live-bet-tracking': 'A lock screen alert opens My Bets, where scores and progress bars update as two games play out, until both bets are won',
    'search-bets-casino': 'A search for Packers adds a bet to the betslip, then a search for Starburst opens the casino game',
    'theme-change': 'The same app screen changes from the Barstool theme to theScore Bet, then to ESPN BET, while the layout stays the same',
  } as Record<string, string>,
  // How each company appears under a project title, and where it links
  companies: {
    Bloomfield: { label: 'Bloomfield.ai', url: 'https://bloomfield.ai' },
    Barstool: { label: 'Barstool', url: 'https://sportsbook.thescore.bet/' },
    'PNC Bank': { label: 'PNC Bank', url: 'https://www.pnc.com' },
    Wegmans: { label: 'Wegmans', url: 'https://www.wegmans.com' },
    ServiceLink: { label: 'ServiceLink', url: 'https://www.svclnk.com' },
  } as Record<string, { label: string; url: string }>,
};
