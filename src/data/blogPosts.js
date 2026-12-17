import { optimizeImage } from '../api.js';

export function formatDate(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

// Turns the API post into the shape the blog pages use
export function normalizePost(p) {
  return {
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt,
    category: p.category,
    date: p.publishedAt,
    readTime: `${p.readMinutes || 1} min read`,
    image: p.imageUrl ? optimizeImage(p.imageUrl, 1000) : '/images/no-image.jpg',
    body: p.body || '',
  };
}

// Writing rules for the article text:
//   ## Heading        -> a heading
//   - Item            -> a bullet list item
//   blank line        -> a new paragraph
export function parseBody(text = '') {
  const blocks = [];
  let paragraph = [];
  let list = [];

  const endParagraph = () => {
    if (paragraph.length) blocks.push({ type: 'p', text: paragraph.join(' ') });
    paragraph = [];
  };
  const endList = () => {
    if (list.length) blocks.push({ type: 'ul', items: list });
    list = [];
  };

  for (const raw of text.replace(/\r/g, '').split('\n')) {
    const line = raw.trim();
    if (!line) {
      endParagraph();
      endList();
    } else if (line.startsWith('## ')) {
      endParagraph();
      endList();
      blocks.push({ type: 'h2', text: line.slice(3).trim() });
    } else if (/^[-*] /.test(line)) {
      endParagraph();
      list.push(line.slice(2).trim());
    } else {
      endList();
      paragraph.push(line);
    }
  }
  endParagraph();
  endList();
  return blocks;
}