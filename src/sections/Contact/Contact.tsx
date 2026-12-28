import { NewTabNote } from "../../components/a11y/NewTabNote";
import { Icon } from "../../components/icons/Icon";
import { contactDetails } from "../../data/contact";
import type { Locale } from "../Hero/hero.types";
import { contactCopy } from "./contact.copy";
import styles from "./Contact.module.css";

interface ContactProps {
  locale: Locale;
}

interface ContactLinkProps {
  detail: string;
  download?: boolean;
  external?: boolean;
  href: string;
  label: string;
  locale: Locale;
  variant?: "default" | "download" | "email";
}

function ContactLink({
  detail,
  download,
  external,
  href,
  label,
  locale,
  variant = "default",
}: ContactLinkProps) {
  const className = [
    styles.contactLink,
    variant === "email" ? styles.emailLink : "",
    variant === "download" ? styles.downloadLink : "",
  ].filter(Boolean).join(" ");

  return (
    <a
      className={className}
      href={href}
      download={download || undefined}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
    >
      <span className={styles.linkLabel}>{label}</span>
      <span className={styles.linkDetail}>{detail}{external ? <NewTabNote locale={locale} /> : null}</span>
      {/* Every row here leaves the page: a mail application, another site, or a file. */}
      <Icon className={styles.arrow} name={download ? "download" : "arrow-up-right"} />
    </a>
  );
}

export function Contact({ locale }: ContactProps) {
  const copy = contactCopy[locale];

  return (
    <section className={styles.section} id="contact" aria-labelledby="contact-heading">
      <div className={styles.intro}>
        <p className={styles.question}>{copy.question}</p>
        <h2 className={styles.heading} id="contact-heading">{copy.heading}</h2>
      </div>

      <nav className={styles.links} aria-label={copy.navigationLabel}>
        <ContactLink
          locale={locale}
          label={copy.email}
          detail={contactDetails.email.display}
          href={contactDetails.email.href}
          variant="email"
        />
        <ContactLink
          locale={locale}
          label={copy.linkedIn}
          detail={contactDetails.linkedIn.display}
          href={contactDetails.linkedIn.href}
          external
        />
        <ContactLink
          locale={locale}
          label={copy.github}
          detail={contactDetails.github.display}
          href={contactDetails.github.href}
          external
        />
        <ContactLink
          locale={locale}
          label={copy.downloadCv}
          detail={copy.downloadDetail}
          href={contactDetails.cv.href}
          download
          variant="download"
        />
      </nav>

      <footer className={styles.footer}>
        <span>Amirhossein Donyadidegan</span>
        <span>{copy.footer}</span>
      </footer>
    </section>
  );
}
