import { personName } from "./person.ts";

export const contactDetails = {
  email: {
    href: "mailto:donyadideganamir@gmail.com",
    display: "donyadideganamir@gmail.com",
  },
  linkedIn: {
    href: "https://www.linkedin.com/in/amirhossein-donyadidegan/",
    // The address keeps the account's own name; the page shows the name used in public.
    display: personName,
  },
  github: {
    href: "https://github.com/AmirDonyadide",
    display: "AmirDonyadide",
  },
  phone: {
    href: "tel:+4917624770243",
    display: "+49 176 2477 0243",
  },
} as const;
