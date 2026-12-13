/** Text of a heading, used for ids and the table of contents. */
export function slug(text: string) {
  return text.toLowerCase().replace(/<[^>]+>/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
}

export function toc(text: string) {
  return [...text.matchAll(/^##\s+(.+)$/gm)].map((m) => {
    const title = m[1].replace(/[*`$\\]/g, "").trim();
    return { id: slug(title), title };
  });
}
