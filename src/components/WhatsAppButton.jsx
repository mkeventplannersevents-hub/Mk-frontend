import { MessageCircle } from 'lucide-react';
import { SITE } from '../data/siteData.js';

export default function WhatsAppButton() {
  const text = encodeURIComponent('Hello MK Event Planners, I would like to know more about your services.');
  return (
    <a
      className="whatsapp-fab"
      href={`https://wa.me/${SITE.whatsapp}?text=${text}`}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat on WhatsApp"
    >
      <MessageCircle size={26} aria-hidden="true" />
    </a>
  );
}
