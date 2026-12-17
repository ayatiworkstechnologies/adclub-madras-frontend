/** Cache tag of a CMS page. `/api/revalidate` expires it when the page is published or unpublished. */
export const contentTag = (page: string) => `cms-page:${page}`;
