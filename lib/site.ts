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
  // Company names on project pages link here
  companyLinks: {
    Bloomfield: 'https://bloomfield.ai',
    'Penn Entertainment': 'https://www.pennentertainment.com',
    'PNC Bank': 'https://www.pnc.com',
    Wegmans: 'https://www.wegmans.com',
    ServiceLink: 'https://www.svclnk.com',
  } as Record<string, string>,
};
