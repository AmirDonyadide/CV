import { NewTabNote } from "../../components/a11y/NewTabNote";
import { Icon } from "../../components/icons/Icon";
import { contactDetails } from "../../data/contact";
import type { Locale } from "../Hero/hero.types";
import { contactCopy } from "./contact.copy";
import styles from "./Contact.module.css";

interface ContactProps {
  locale: Locale;
}

/** The address itself is the largest thing here: it is what a visitor came down for, to press or to copy. */
export function Contact({ locale }: ContactProps) {
  const copy = contactCopy[locale];

  return (
    <section className={styles.section} id="contact" aria-labelledby="contact-heading">
      <h2 className={styles.heading} id="contact-heading">{copy.heading}</h2>
      <p className={styles.invitation}>{copy.invitation}</p>

      <nav aria-label={copy.navigationLabel}>
        <a className={styles.email} href={contactDetails.email.href}>{contactDetails.email.display}</a>
        <ul className={styles.links}>
          <li>
            <a href={contactDetails.linkedIn.href} target="_blank" rel="noreferrer">
              <span>{copy.linkedIn}<NewTabNote locale={locale} /></span>
              <Icon name="arrow-up-right" />
            </a>
          </li>
          <li>
            <a href={contactDetails.github.href} target="_blank" rel="noreferrer">
              <span>{copy.github}<NewTabNote locale={locale} /></span>
              <Icon name="arrow-up-right" />
            </a>
          </li>
          <li>
            <a href={contactDetails.cv.href} download>
              <span>{copy.downloadCv} <small>{copy.downloadDetail}</small></span>
              <Icon name="download" />
            </a>
          </li>
        </ul>
      </nav>

      <footer className={styles.footer}>
        <span>Amirhossein Donyadidegan</span>
        <span>{copy.footer}</span>
      </footer>
    </section>
  );
}
