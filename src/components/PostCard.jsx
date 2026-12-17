import { Link } from 'react-router-dom';
import SmartImage from './SmartImage.jsx';
import { formatDate } from '../data/blogPosts.js';

export default function PostCard({ post, featured = false }) {
  return (
    <article className={`post-card ${featured ? 'post-featured' : ''}`}>
      <Link to={`/blog/${post.slug}`} className="post-card-img" tabIndex={-1} aria-hidden="true">
        <SmartImage src={post.image} alt="" />
      </Link>
      <div className="post-card-body">
        <span className="post-tag">{post.category}</span>
        <h3><Link to={`/blog/${post.slug}`}>{post.title}</Link></h3>
        <p>{post.excerpt}</p>
        <div className="post-meta">
          <time dateTime={post.date}>{formatDate(post.date)}</time>
          <span aria-hidden="true">•</span>
          <span>{post.readTime}</span>
        </div>
      </div>
    </article>
  );
}