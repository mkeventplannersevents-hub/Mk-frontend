import { parseBody } from '../data/blogPosts.js';

export default function PostBody({ text }) {
  const blocks = parseBody(text);
  return (
    <>
      {blocks.map((b, i) => {
        if (b.type === 'h2') return <h2 key={i}>{b.text}</h2>;
        if (b.type === 'ul') {
          return (
            <ul className="post-list" key={i}>
              {b.items.map((item, k) => <li key={k}>{item}</li>)}
            </ul>
          );
        }
        return <p key={i}>{b.text}</p>;
      })}
    </>
  );
}