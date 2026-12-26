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
      accent: title('Word in the logo colours', { start: 'colours', hint: 'One word from the text above. Empty: all white.' }),
      openingLine: text('Line under the text in the clouds', { hint: 'Optional.' }),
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
    services: group('Services', { heading: heading('Services'), button: title('Button text'), featured: refs('Shown on Home', 'services') }),
    work: group('Work', { heading: heading('Work'), button: title('Button text'), featured: refs('Shown on Home', 'projects') }),
    clientsHeading: heading('Clients'),
    testimonialsHeading: heading('Testimonials'),
    journal: group('Journal', { heading: heading('Journal'), button: title('Button text') }),
  }),

  about: group('About page', {
    seo,
    top: group('Top of page', top),
    believe: para('Statement'),
    founder: group('Founder', {
      heading: heading('Founder'),
      name: title('Name'),
      photo: picture('Photo', { required: true }),
      message: list('Message', 'paragraph', para('Paragraph')),
    }),
    clientsHeading: title('Clients: heading', { start: 'Partners in creativity' }),
    testimonialsHeading: heading('Paper wall'),
    screenshots: list('Paper wall: screenshots', 'screenshot', picture('Screenshot', { required: true }), {
      hint: 'LinkedIn or WhatsApp messages, at least 1000 pixels wide. Cover phone numbers first. Describe what it says for people who cannot see it. The quotes from Testimonials follow after these.',
    }),
    team: list('Photos at the top', 'photo', picture('Photo', { required: true }), { hint: 'Team or studio photos, 1800 × 1200 pixels. Eight fill the space. Until there are eight, project covers are shown.' }),
  }),

  servicesPage: group('Services page', {
    seo,
    top: group('Top of page', top),
    taglines: group('Discipline lines', { Branding: title('Branding'), Designing: title('Designing'), Marketing: title('Marketing') }),
    ask: group('Discovery call card', { panel: title('Large text'), title: title('Heading'), text: para('Text') }),
    tools: group('Explore other tools and services', {
      heading: title('Heading', { start: 'Explore other tools and services' }),
      items: list('Cards', 'card', group('Card', { name: title('Name'), text: para('Text') }), { title: 'name', hint: 'The services that are not marked as main are listed below these.' }),
    }),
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
    grid: toggle('Also show the projects in a grid', { hint: 'On: three columns below the string.' }),
    detail: group('Text on every project page', {
      back: title('Link back to all work'),
      overview: title('First heading', { start: 'Project overview' }),
      delivered: title('List heading'),
      next: title('Text above the next project'),
    }),
  }),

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
      main: toggle('Main service', { hint: 'On: a photo card at the top of the Services page. Off: a line under “Explore other tools and services”, and a card when visitors filter by its discipline.' }),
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
      featured: toggle('Featured', { hint: 'On: comes first on the string of the Work page. Five are in view on a computer.' }),
      cover: picture('Cover', { required: true, hint: '1600 × 1100 pixels.' }),
      banner: picture('Picture at the top of the project page', { hint: '2400 × 1400 pixels. Without it, the cover is used.' }),
      facts: list('Facts', 'fact', group('Fact', { term: title('Label'), detail: title('Text') }), { title: 'term' }),
      parts: list('Story', 'part', group('Part', { heading: title('Heading'), text: para('Text') }), { title: 'heading' }),
      delivered: list('What we delivered', 'item', title('Item')),
      wide: list('Wide pictures', 'picture', picture('Picture', { required: true }), { hint: '2400 × 1120 pixels. Each fills the width of the page.' }),
      gallery: list('Pictures in pairs', 'picture', picture('Picture', { required: true }), { hint: 'Square, 1200 × 1200 pixels. Shown two by two.' }),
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
    group('Testimonial', {
      quote: para('Quote'),
      name: title('Name'),
      role: text('Role'),
      company: text('Company'),
      photo: picture('Photo of the person', { hint: 'Square, 400 × 400 pixels.' }),
      logo: picture('Logo of the company'),
      when: text('When', { hint: 'For example: March 2024' }),
      stars: number('Stars', { hint: '1 to 5, only if the client gave this rating. 0 shows no stars.' }),
    }),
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
