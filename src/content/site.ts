// All Home copy. Source: V6 reference (unchanged). Placeholders tracked in docs/CONTENT.md.

export const EMAIL = 'hello@rainbowmediahouse.com'
/** Interim target for project pages that are not designed yet (docs/DECISIONS.md D-004). */
export const LIVE_SITE = 'https://rainbowmediahouse.com'

export type SectionId = 'work' | 'studio' | 'ai-lab'

export const primaryNav: { href: string; label: string; section: SectionId }[] = [
  { href: '#work', label: 'Work', section: 'work' },
  { href: '#studio', label: 'Studio', section: 'studio' },
  { href: '#ai-lab', label: 'AI Lab', section: 'ai-lab' },
]

export const menuLinks: { href: string; label: string }[] = [
  { href: '#top', label: 'Index' },
  { href: '#services', label: 'Services' },
  { href: '#work', label: 'Work' },
  { href: '#studio', label: 'Studio' },
  { href: '#ai-lab', label: 'AI Lab' },
  { href: '#contact', label: 'Contact' },
]

export type Service = {
  title: string
  line: string
  items: string[]
  /** Card tint and crop of the hero photo used as placeholder art. */
  tint: string
  bgPos: string
  bgSize: string
}

export const services: Service[] = [
  {
    title: 'Branding',
    line: 'Make your brand shine like a rainbow.',
    items: ['Brand Image', 'Logo & Identity', 'Style Guides', 'Voice & Tone', 'Packaging'],
    tint: '#C93C1E', bgPos: '12% 78%', bgSize: '300%',
  },
  {
    title: 'Designing',
    line: 'From pixels to perfection.',
    items: ['3D Ad Creatives', 'Animation Design', 'Design Research', 'Graphic Design', 'Web Design & Development'],
    tint: '#2B47D0', bgPos: '50% 100%', bgSize: '240%',
  },
  {
    title: 'Marketing',
    line: 'Loud and clear, like a rainbow after the rain.',
    items: ['Social Media', 'Copywriting', 'Campaign Strategy', 'PR Marketing', 'Photo & Video Production'],
    tint: '#1C7A52', bgPos: '92% 70%', bgSize: '300%',
  },
]

export type Project = {
  name: string
  categories: string[]
  year: number
  description?: string
  href: string
  cursor: 'View' | 'Open'
}

export const projects: Project[] = [
  {
    name: 'Hartvan Clothing',
    categories: ['Branding', 'Designing', 'Website'],
    year: 2023,
    description: 'A streetwear brand with a passion for bold designs and comfortable, high-quality clothing.',
    href: LIVE_SITE,
    cursor: 'View',
  },
  {
    name: 'ELL Diamonds',
    categories: ['Branding', 'Designing', 'Marketing', 'Website'],
    year: 2023,
    description: 'A luxury jewellery brand known for diamond pieces of timeless elegance.',
    href: LIVE_SITE,
    cursor: 'View',
  },
  { name: 'Panash Wellness', categories: ['Marketing'], year: 2023, href: LIVE_SITE, cursor: 'Open' },
  { name: 'Krishna Dairy', categories: ['Branding', 'Designing'], year: 2022, href: LIVE_SITE, cursor: 'Open' },
]

/** Shown in "All work (n)". Reference says 8; only 4 projects are known (docs/CONTENT.md). */
export const ALL_WORK_COUNT = 8

export const clients = [
  'Hartvan Clothing', 'ELL Diamonds', 'Krishna Dairy', 'Panash Wellness', 'Madhusudan Group',
  'Just Beanify', 'Muwin', 'Nutrition By Yashika', 'Bare Minimum', 'S.P Textworld',
]

export const faqs: { q: string; a: string }[] = [
  {
    q: 'How long does a project take?',
    a: 'It depends on the scope. A logo refresh and a full identity-plus-website build are very different jobs, so we agree a timeline with you after the discovery call, before any work starts.',
  },
  {
    q: 'How much does it cost?',
    a: 'Every project is quoted to its scope. Start with a free discovery call; once we understand your goals, we send a clear proposal so you know exactly what you are paying for.',
  },
  {
    q: 'Do you work with startups and small businesses?',
    a: 'Yes. We work with startups and established brands alike, on small projects and big campaigns. The care we put in is the same either way.',
  },
  {
    q: 'What happens after we contact you?',
    a: 'We set up a discovery conversation about your brand, goals and audience. Then we build a strategy made for you, bring it to life, and measure how it performs.',
  },
  {
    q: 'What do we receive at the end?',
    a: 'Everything your scope covers, ready to use: for example final logo files, a style guide, packaging artwork, campaign assets or a live website. The full list is confirmed in your proposal.',
  },
]

export const socials: { label: string; href: string }[] = [
  { label: 'Instagram', href: 'https://www.instagram.com/rainbowmediahouse/' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/company/rainbow-media-house/' },
  { label: 'Facebook', href: 'https://www.facebook.com/rainbowmediahousefb/' },
  { label: 'YouTube', href: 'https://www.youtube.com/channel/UCI_s9nVSNqRMxpY7TpAuLBw' },
  { label: 'Careers', href: 'https://www.linkedin.com/company/rainbow-media-house/jobs/' },
]
