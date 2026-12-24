const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })

/** `2024-02-02` becomes `2 Feb 2024`. */
export const formatDate = (iso: string) => day.format(new Date(iso))
