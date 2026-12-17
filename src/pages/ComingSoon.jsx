import { Link } from 'react-router-dom';

export default function ComingSoon() {
  return (
    <section className="coming-soon">
      <div className="container">
        <h1>This page is coming soon</h1>
        <p>We are still building it. In the meantime, you can explore the home page.</p>
        <Link to="/" className="btn btn-dark">Back to Home</Link>
      </div>
    </section>
  );
}
