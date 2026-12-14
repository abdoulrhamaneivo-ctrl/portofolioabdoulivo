import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';

type JourneyNextProps = {
  step: string;
  title: string;
  text: string;
  href: string;
  label: string;
  secondaryHref?: string;
  secondaryLabel?: string;
};

/**
 * Fil conducteur du portfolio : chaque page principale se termine par
 * l'étape suivante logique du parcours recruteur
 * (accueil → projets → compétences → certifications → profil → CV → contact).
 */
export default function JourneyNext({ step, title, text, href, label, secondaryHref, secondaryLabel }: JourneyNextProps) {
  return (
    <section className="zip-journey-next zip-reveal" aria-label="Suite du parcours">
      <div className="zip-journey-next-copy">
        <p className="zip-kicker">SUITE DU PARCOURS <span>/</span> {step}</p>
        <h2>{title}</h2>
        <p>{text}</p>
      </div>
      <div className="zip-journey-next-actions">
        <Link className="zip-button zip-button-accent" href={href}>{label} <ArrowRight size={16} /></Link>
        {secondaryHref && secondaryLabel && (
          <Link className="zip-button zip-button-outline zip-journey-next-secondary" href={secondaryHref}>{secondaryLabel} <ArrowUpRight size={15} /></Link>
        )}
      </div>
    </section>
  );
}
