import SocialLinks from "@/components/socials/index";
import ContactForm from "./contact-form";
import EmailLink from "./email-link";
import { getSocials } from "@/lib/socials";

const EMAIL = "mdtilley04@gmail.com";

export default function Contact() {
  const socials = getSocials();

  return (
    <div className="mt-6 flex flex-col rounded-xl bg-text-highlight/2 transition-colors duration-300">
      <div className="flex justify-between px-2 py-1">
        <SocialLinks socials={socials} />
        <div className="mr-2 flex items-center">
          <EmailLink email={EMAIL} name="Michael Tilley" avatar="/me.png" />
        </div>
      </div>
      <ContactForm />
    </div>
  );
}
