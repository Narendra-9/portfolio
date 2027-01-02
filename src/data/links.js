export const email = 'sivanarendravanapalli@gmail.com';

export const links = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/narendra-vanapalli-853b15256/' },
  { label: 'GitHub', href: 'https://github.com/Narendra-9' },
  { label: 'Instagram', href: 'https://www.instagram.com/narendra_vanapalli/' },
  { label: 'Resume', href: '/Narendra_Vanapalli_Resume.pdf' },
];

export const resume = links.find(({ label }) => label === 'Resume').href;
