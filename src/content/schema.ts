// Everything an editor can change. Add a field here and it appears in the CMS, in the types and in the server check.
import {
  choice, choices, color, date, group, link, list, markdown, number, para, picture, refs, slug, text, title, toggle, video,
  type Value,
} from './fields.ts'

export const DISCIPLINES = ['Branding', 'Designing', 'Marketing'] as const
export const CATEGORIES = [...DISCIPLINES, 'Website'] as const
export const POST_TAGS = ['Insights', 'News'] as const
export const FAQ_TOPICS = ['Getting started', 'Working together', 'AI and production'] as const
export type Discipline = (typeof DISCIPLINES)[number]
export type Category = (typeof CATEGORIES)[number]

const seo = group('Search and sharing', {
  title: title('Page title', { hint: 'Shown in the browser tab and in Google. About 60 characters.' }),
  description: para('Description', { hint: 'Shown under the title in Google. About 150 characters.' }),
})
const top = { title: title('Heading'), lead: para('Introduction') }
const published = toggle('Published', { hint: 'Off: only visible in a preview.' })
const button = (label: string) => group(label, { label: title('Text'), href: link('Link') })
const heading = (label: string) => title(`${label}: heading`)

export const schema = {
  site: group('Site settings', {
    name: title('Site name'),
    url: link('Site address', { hint: 'https://… without a slash at the end. Used for Google and sharing.' }),
    email: title('Email'),
    location: text('Location'),
    logo: picture('Logo for light backgrounds', { required: true }),
    logoLight: picture('Logo for dark backgrounds', { required: true }),
    shareImage: picture('Sharing image', { hint: 'Shown when a page without its own picture is shared.' }),
    nav: list('Menu', 'link', group('Link', { label: title('Text'), href: link('Link') }), { title: 'label' }),
    cta: button('Menu button'),
    socials: list('Social links', 'link', group('Link', { label: title('Text'), href: link('Link') }), { title: 'label' }),
    footer: group('Footer', {
      heading: title('Heading'),
      intro: text('Introduction'),
      button: title('Button text'),
      links: list('Links', 'link', group('Link', { label: title('Text'), href: link('Link') }), { title: 'label' }),
      credit: group('Design credit', { before: text('Text before the name'), name: title('Name'), href: link('Link') }),
    }),
  }),

  home: group('Home', {
    seo,
    hero: group('Opening', {
      opening: title('Text in the clouds', { start: 'Adding colours to your brand’s story' }),
      invite: text('Line under it', { start: 'Sweep across the sky to draw the rainbow', hint: 'Tells visitors that they can draw the rainbow. Goes away once they have.' }),
      first: title('Heading, line 1'),
      second: title('Heading, line 2'),
      last: title('Heading, last word', { hint: 'Gets its own line on phones.' }),
      sub: text('Line under the heading'),
      hint: text('Scroll hint'),
      workButton: title('First button'),
      filmButton: title('Second button (plays the film)'),
      film: video('Film', { hint: 'MP4, 16:9. Keep it under 10 MB.' }),
      poster: picture('Film still', { required: true }),
      filmLabel: title('Film description for screen readers'),
      sceneLabel: title('Picture description for screen readers'),
    }),
    studio: group('Statement', { statement: para('Statement'), small: para('Small text'), button: button('Button') }),
    services: group('Services', { heading: heading('Services'), button: title('Button text'), featured: refs('Shown on Home', 'services') }),
    work: group('Work', { heading: heading('Work'), button: title('Button text'), featured: refs('Shown on Home', 'projects') }),
    clientsHeading: heading('Clients'),
    testimonialsHeading: heading('Testimonials'),
    journal: group('Journal', { heading: heading('Journal'), button: title('Button text') }),
  }),

  about: group('About page', {
    seo,
    top: group('Top of page', top),
    why: group('Why us', { heading: heading('Why us'), points: list('Cards', 'card', para('Text')) }),
    believe: para('Statement'),
    mission: group('Mission', { label: title('Label'), text: para('Text') }),
    founder: group('Founder', {
      heading: heading('Founder'),
      name: title('Name'),
      photo: picture('Photo', { required: true }),
      message: list('Message', 'paragraph', para('Paragraph')),
    }),
    testimonialsHeading: heading('Testimonials'),
  }),

  servicesPage: group('Services page', {
    seo,
    top: group('Top of page', top),
    taglines: group('Discipline lines', { Branding: title('Branding'), Designing: title('Designing'), Marketing: title('Marketing') }),
    ask: group('Discovery call card', { panel: title('Large text'), title: title('Heading'), text: para('Text') }),
    detail: group('Text on every service page', {
      back: title('Link back to all services'),
      includes: title('List heading'),
      work: title('Related work heading'),
      more: title('Other services heading'),
    }),
  }),

  process: group('Process', {
    heading: title('Heading'),
    steps: list('Steps', 'step', group('Step', { title: title('Name'), text: para('Text') }), { title: 'title' }),
  }),

  workPage: group('Work page', {
    seo,
    top: group('Top of page', top),
    detail: group('Text on every project page', {
      back: title('Link back to all work'),
      delivered: title('List heading'),
      next: title('Text above the next project'),
    }),
  }),

  clientsPage: group('Clients page', { seo, top: group('Top of page', top), testimonialsHeading: heading('Testimonials') }),

  blogPage: group('Blog page', {
    seo,
    top: group('Top of page', top),
    back: title('Link back to all posts'),
    read: title('Link text in post lists'),
    more: title('Heading under a post'),
  }),

  faqPage: group('FAQ page', { seo, top: group('Top of page', top) }),

  contactPage: group('Contact page', {
    seo,
    top: group('Top of page', top),
    formHeading: title('Form heading'),
    form: group('Form', {
      name: title('Name field'),
      company: title('Company field'),
      email: title('Email field'),
      phone: title('Phone field'),
      message: title('Message field'),
      button: title('Button text'),
      note: text('Text beside the button'),
      sent: text('Text after sending'),
      failed: text('Text if sending fails', { hint: 'Your email address is added at the end.' }),
    }),
    careers: group('Careers', { heading: title('Heading'), button: button('Button') }),
  }),

  notFound: group('Page not found', { ...top, button: title('Button text') }),

  services: list(
    'Services',
    'service',
    group('Service', {
      published,
      name: title('Name'),
      slug: slug({ hint: 'The page is /services/address/. Changing it breaks old links.' }),
      discipline: choice('Discipline', DISCIPLINES),
      text: para('Short text'),
      picture: picture('Photo on the service page', { hint: 'A square photo fits best. Shown next to the card photo below.' }),
      tall: picture('Photo for the card', { hint: 'Shown as a tall card with white text on it. Without it, the photo above is used.' }),
      bg: color('Card colour without a photo'),
      intro: para('Introduction on the service page'),
      includes: list('What it covers', 'point', title('Point')),
      projects: refs('Related work', 'projects'),
    }),
    { title: 'name' },
  ),

  projects: list(
    'Projects',
    'project',
    group('Project', {
      published,
      name: title('Name'),
      slug: slug({ hint: 'The page is /work/address/. Changing it breaks old links.' }),
      categories: choices('Categories', CATEGORIES),
      year: number('Year'),
      lead: para('Introduction'),
      cover: picture('Cover', { required: true }),
      facts: list('Facts', 'fact', group('Fact', { term: title('Label'), detail: title('Text') }), { title: 'term' }),
      parts: list('Story', 'part', group('Part', { heading: title('Heading'), text: para('Text') }), { title: 'heading' }),
      delivered: list('What we delivered', 'item', title('Item')),
      gallery: list('Gallery', 'picture', picture('Picture', { required: true })),
    }),
    { title: 'name', hint: 'The order here is the order on the site.' },
  ),

  posts: list(
    'Blog posts',
    'post',
    group('Post', {
      published,
      title: title('Title'),
      short: text('Short title on the card', { hint: 'Two to five words. Without it, the full title is used.' }),
      tag: choice('Label on the card', POST_TAGS),
      slug: slug({ hint: 'The page is /blog/address/. Changing it breaks old links.' }),
      date: date('Date'),
      excerpt: para('Summary', { hint: 'Shown in lists and in Google.' }),
      cover: picture('Cover', { required: true }),
      body: markdown('Text'),
    }),
    { title: 'title', hint: 'The site sorts posts by date, newest first.' },
  ),

  clients: list('Clients', 'client', group('Client', { name: title('Name'), logo: picture('Logo', { required: true }) }), { title: 'name' }),

  testimonials: list(
    'Testimonials',
    'testimonial',
    group('Testimonial', { quote: para('Quote'), name: title('Name'), company: text('Company') }),
    { title: 'name' },
  ),

  faqs: list(
    'Questions',
    'question',
    group('Question', { topic: choice('Topic', FAQ_TOPICS), q: title('Question'), a: para('Answer') }),
    { title: 'q' },
  ),
}

export type DocId = keyof typeof schema
export type Content = { [K in DocId]: Value<(typeof schema)[K]> }
export type Service = Content['services'][number]
export type Project = Content['projects'][number]
export type Post = Content['posts'][number]
export type Testimonial = Content['testimonials'][number]

export const docIds = Object.keys(schema) as DocId[]
export const isDocId = (id: string): id is DocId => Object.hasOwn(schema, id)
