/** Attributes for a link that comes from the CMS: other sites open in a new tab. */
export const external = (href: string) => (href.startsWith('http') ? { target: '_blank', rel: 'noopener' } : undefined)
