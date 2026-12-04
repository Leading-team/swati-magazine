export const siteDetails = {
  contactEmail: 'swatipublication2026@gmail.com',
  contactPhone: '9848034998',
  officeAddress: [
    'SWATI OFFICE',
    '33-12-5,',
    'ANIL BUILDINGS,',
    'BOYAPATI VARI STREET,',
    'SURAYARAOPET,',
    'VIJAYAWADA-520002',
  ],
  effectiveDate: new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date()),
  updatedDate: '4 December 2026',
} as const
