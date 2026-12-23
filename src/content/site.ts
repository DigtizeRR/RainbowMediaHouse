// All site copy and content. Source: V7 reference (unchanged). Open items are tracked in docs/CONTENT.md.
import campaign from '../assets/services/campaign.webp'
import copywriting from '../assets/services/copy.webp'
import graphic from '../assets/services/graphic.webp'
import guide from '../assets/services/guide.webp'
import image from '../assets/services/image.webp'
import logo from '../assets/services/logo.webp'
import motion from '../assets/services/motion.webp'
import pack from '../assets/services/pack.webp'
import photo from '../assets/services/photo.webp'
import post from '../assets/services/post.webp'
import three from '../assets/services/three.webp'
import web from '../assets/services/web.webp'

export const SITE_NAME = 'Rainbow Media House'
export const EMAIL = 'hello@rainbowmediahouse.com'
export const LIVE_SITE = 'https://rainbowmediahouse.com'

export const navLinks: { href: string; label: string }[] = [
  { href: '#services', label: 'Services' },
  { href: '#work', label: 'Work' },
  { href: '#studio', label: 'Studio' },
  { href: '#journal', label: 'Journal' },
]

export const hero = {
  /** The last word drops to its own line on tall screens. */
  title: { first: 'A little colour.', second: 'A different', last: 'perspective.' },
  sub: 'Brands, campaigns and films. Made to move people.',
  hint: 'Scroll into the film',
  filmLabel: 'Rainbow Media House showreel',
  sceneLabel:
    'A vintage television playing our showreel, on top of a grassy hill covered in pink, blue and orange wildflowers, framed by a rainbow and white clouds',
}

export const studio = {
  statement:
    'We sprinkle creativity and magic in your brand’s journey through branding, design, content, and strategy.',
  small: 'We’re not afraid to push boundaries and take risks. Let’s create some magic together!',
}

export const headings = {
  services: 'Three colours. One brand.',
  work: 'Selected work, in full colour.',
  process: 'Four steps. No mystery.',
  clients: 'Some friends we’ve made while working together.',
  journal: 'Notes on marketing, brands and people.',
  faq: 'Questions, answered.',
  contact: 'Have something good in mind?',
}

export const workNote = 'Colour covers stand in until project photographs are supplied.'
export const projectNote = 'Project photographs and results are still to be supplied, so none are shown.'
export const contactIntro = 'Request a personalized strategy, or write to'

export type Discipline = 'Branding' | 'Designing' | 'Marketing'

export const disciplines: { name: Discipline; dot: string }[] = [
  { name: 'Branding', dot: 'var(--red)' },
  { name: 'Designing', dot: 'var(--blue)' },
  { name: 'Marketing', dot: 'var(--green)' },
]

export type Service = {
  name: string
  discipline: Discipline
  text: string
  /** Shown under "All" before "Show all" is pressed. */
  first?: boolean
  /** A picture, or a colour panel that shows the service name. */
  panel: { src: string; alt: string } | { bg: string; fg: string }
}

export const services: Service[] = [
  {
    discipline: 'Branding',
    name: 'Logo & Identity',
    text: 'Marks, colour, type and the visual system around them.',
    panel: { src: logo, alt: 'Four client logos, including Masala Hut, The Trippy Tribe and Nutrition By Yashika' },
    first: true,
  },
  {
    discipline: 'Designing',
    name: '3D Ad Creatives',
    text: 'Dimensional ad visuals built to stop the scroll.',
    panel: { src: three, alt: '3D jewellery scenes made for ELL Diamonds' },
    first: true,
  },
  {
    discipline: 'Marketing',
    name: 'Social Media',
    text: 'Strategy, content and community across your channels.',
    panel: { src: post, alt: 'Three social media posts designed for clients' },
    first: true,
  },
  {
    discipline: 'Branding',
    name: 'Packaging',
    text: 'Packs that stand out on the shelf and still feel like the brand.',
    panel: { src: pack, alt: 'Milk pouches, pet shampoo bottles and coffee cups with client branding' },
    first: true,
  },
  {
    discipline: 'Designing',
    name: 'Web Design & Development',
    text: 'Sites designed and built in-house, start to launch.',
    panel: { src: web, alt: 'The Hartvan online store on a screen' },
    first: true,
  },
  {
    discipline: 'Marketing',
    name: 'Photo & Video Production',
    text: 'Art-directed shoots that give your brand its imagery.',
    panel: { src: photo, alt: 'Three stills from product shoots for Panash' },
    first: true,
  },
  {
    discipline: 'Branding',
    name: 'Brand Image',
    text: 'Positioning, audience and the idea your brand stands on.',
    panel: { src: image, alt: 'A Hartvan tote bag and branded discount vouchers' },
  },
  {
    discipline: 'Designing',
    name: 'Animation Design',
    text: 'Motion that explains, delights and gets remembered.',
    panel: { src: motion, alt: 'A diamond animation playing on a tablet' },
  },
  {
    discipline: 'Marketing',
    name: 'Copywriting',
    text: 'Words that sound like you and get people to act.',
    panel: { src: copywriting, alt: 'An advert with the headline Because your face deserves better' },
  },
  {
    discipline: 'Branding',
    name: 'Style Guides',
    text: 'The rulebook that keeps your brand consistent as it grows.',
    panel: { src: guide, alt: 'A printed brochure and coffee shop flyers' },
  },
  {
    discipline: 'Designing',
    name: 'Graphic Design',
    text: 'Print, social, editorial: everything your brand puts out.',
    panel: { src: graphic, alt: 'Two posters: In the fabric of time, and Future of fashion' },
  },
  {
    discipline: 'Marketing',
    name: 'Campaign Strategy',
    text: 'Launches and campaigns planned around clear goals.',
    panel: { src: campaign, alt: 'Two adverts from an Onlyplant rolled oats launch' },
  },
  {
    discipline: 'Branding',
    name: 'Voice & Tone',
    text: 'How your brand speaks, in copy, captions and conversations.',
    panel: { bg: 'var(--sun)', fg: 'var(--ink)' },
  },
  {
    discipline: 'Designing',
    name: 'Design Research',
    text: 'Understanding your audience before we pick up a pen.',
    panel: { bg: 'var(--red)', fg: 'var(--paper)' },
  },
  {
    discipline: 'Marketing',
    name: 'PR Marketing',
    text: 'Getting your story told beyond your own channels.',
    panel: { bg: 'var(--blue)', fg: 'var(--paper)' },
  },
]

/** Fills the empty cell when the grid has an odd number of services. */
export const askCard = {
  panel: 'Free discovery call',
  title: 'Not sure which you need?',
  text: 'Book a discovery call and we’ll work it out together.',
}

export type Category = Discipline | 'Website'
export const categories: Category[] = ['Branding', 'Designing', 'Marketing', 'Website']

export type CaseStudy = {
  /** Address of the project page: `#id`. */
  id: string
  lead: string
  facts: [term: string, detail: string][]
  parts: [heading: string, text: string][]
  delivered: string[]
  /** `id` of the project linked at the end of the page. */
  next: string
}

export type Project = {
  name: string
  categories: Category[]
  year: number
  /** Cover colour, text colour and text size. Colours without a token belong to that project only. */
  bg: string
  fg: string
  size: string
  /** Projects without a case study link to the live site. */
  caseStudy?: CaseStudy
}
export type CaseProject = Project & { caseStudy: CaseStudy }

export const projects: Project[] = [
  {
    name: 'Hartvan Clothing',
    categories: ['Branding', 'Designing', 'Website'],
    year: 2023,
    bg: 'var(--ink)',
    fg: 'var(--sun)',
    size: '9vw',
    caseStudy: {
      id: 'hartvan',
      lead: 'A streetwear brand with a passion for bold designs and comfortable, high-quality clothing.',
      facts: [
        ['Client', 'Hartvan Clothing'],
        ['Category', 'Streetwear fashion'],
        ['Scope', 'Strategy, identity, packaging, website'],
        ['Year', '2023'],
      ],
      parts: [
        [
          'One bold label, one consistent identity.',
          'Hartvan asked for a logo, a brand identity, packaging and a website: everything a streetwear label needs to look like itself everywhere.',
        ],
        [
          'From the swing tag to the cart.',
          'The identity was rolled out across logo design, packaging and a website, so the experience feels like one brand wherever a customer meets it.',
        ],
      ],
      delivered: [
        'Brand strategy & positioning',
        'Logo design',
        'Identity system',
        'Art direction & styling guidance',
        'Packaging',
        'Website',
      ],
      next: 'ell',
    },
  },
  {
    name: 'ELL Diamonds',
    categories: ['Branding', 'Designing', 'Marketing', 'Website'],
    year: 2023,
    bg: '#BFD8EC',
    fg: '#1B2C73',
    size: '8vw',
    caseStudy: {
      id: 'ell',
      lead: 'A luxury jewellery brand known for diamond pieces of timeless elegance.',
      facts: [
        ['Client', 'ELL Diamonds'],
        ['Category', 'Luxury jewellery'],
        ['Scope', 'Strategy, logo, visual identity, guidelines, website'],
        ['Year', '2023'],
      ],
      parts: [
        [
          'Establish the identity, then raise it.',
          'Give ELL a clear brand identity, and enhance how that identity carries the brand’s sense of quality and elegance.',
        ],
        [
          'Guidelines that keep it consistent.',
          'Brand guidelines document how the identity is used, so it stays as precise in every application as on day one.',
        ],
      ],
      delivered: ['Brand strategy', 'Logo design', 'Visual identity & elements', 'Brand guidelines', 'Website'],
      next: 'hartvan',
    },
  },
  {
    name: 'Panash Wellness',
    categories: ['Marketing'],
    year: 2023,
    bg: 'var(--green)',
    fg: 'var(--paper)',
    size: '9vw',
  },
  {
    name: 'Krishna Dairy',
    categories: ['Branding', 'Designing'],
    year: 2022,
    bg: 'var(--blue)',
    fg: 'var(--paper)',
    size: '7vw',
  },
  {
    name: 'Just Beanify',
    categories: ['Branding', 'Designing', 'Marketing'],
    year: 2022,
    bg: 'var(--sun)',
    fg: 'var(--ink)',
    size: '8.6vw',
  },
  {
    name: 'Muwin',
    categories: ['Designing', 'Marketing', 'Website'],
    year: 2022,
    bg: 'var(--red)',
    fg: 'var(--paper)',
    size: '14vw',
  },
  {
    name: 'Bare Minimum',
    categories: ['Branding', 'Marketing'],
    year: 2021,
    bg: '#E9DDC8',
    fg: 'var(--red)',
    size: '9.4vw',
  },
  {
    name: 'Website Design & Development',
    categories: ['Website'],
    year: 2023,
    bg: '#5B3FC4',
    fg: 'var(--paper)',
    size: '4.6vw',
  },
]

export const findCase = (id: string) => projects.find((p): p is CaseProject => p.caseStudy?.id === id)

export const steps: { title: string; text: string }[] = [
  { title: 'Discovery', text: 'We dig deep into your brand, goals and audience.' },
  { title: 'Strategy', text: 'We build a plan that’s made for you, not borrowed from someone else.' },
  { title: 'Execution', text: 'Our specialists bring the plan to life: design, content, campaigns.' },
  { title: 'Measurement', text: 'We track performance and let the data guide what happens next.' },
]

export const clients = [
  'Hartvan Clothing', 'ELL Diamonds', 'Krishna Dairy', 'Panash Wellness', 'Madhusudan Group',
  'Just Beanify', 'Muwin', 'Nutrition By Yashika', 'Bare Minimum', 'S.P Textworld',
]

export const posts: { date: string; title: string; href: string }[] = [
  {
    date: '2 Feb 2024',
    title: 'Human-Centric Marketing in a Digital Age: Putting People First',
    href: `${LIVE_SITE}/human-centric-marketing-in-a-digital-age-putting-people-first/`,
  },
  {
    date: '2 Jan 2024',
    title: 'The Role of AI in Marketing: When Algorithms Make the Decisions',
    href: `${LIVE_SITE}/the-role-of-ai-in-marketing-when-algorithms-make-the-decisions/`,
  },
  {
    date: '1 Dec 2023',
    title: 'The Power of Social Media Advertising for Brand Awareness',
    href: `${LIVE_SITE}/the-power-of-social-media-advertising-for-brand-awareness/`,
  },
  {
    date: '1 Nov 2023',
    title: 'Digital Marketing vs. Traditional Marketing: Which Is Right for Your Business?',
    href: `${LIVE_SITE}/digital-marketing-vs-traditional-marketing-which-is-right-for-your-business/`,
  },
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
