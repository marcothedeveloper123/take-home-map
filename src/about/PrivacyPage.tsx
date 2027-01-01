import { ADDRESS } from "../lib/contact.ts";
import { Words } from "./Words.tsx";
import { AboutPage } from "./AboutPage.tsx";

/** The only page that names the person behind the site. */
export const RESPONSIBLE = "Marco Bottaro";
/** Change this whenever a sentence below changes. */
const CHANGED = "1 January 2027";

const Mail = () => <a href={`mailto:${ADDRESS}`} className="link">{ADDRESS}</a>;

const Part = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section>
    <h2 className="mt-7 text-large">{title}</h2>
    <p className="mt-1">{children}</p>
  </section>
);

/** What happens to a reader's data. Each sentence describes what the code and the host do, so a change to either may change it. */
export function PrivacyPage() {
  return (
    <AboutPage title="Privacy">
      <div className="max-w-[62ch]">
        <p className="mt-1.5">You can use this map without an account. We set no cookies, and we add no analytics or advertising.</p>
        <Part title="Who is responsible">{RESPONSIBLE} runs this site. Write to <Mail /> with any question about your data.</Part>
        <Part title="When you visit">
          <Words text="Cloudflare delivers this site for us. To send you a page, it has to process your IP address and basic details about your browser and the page you asked for. We rely on our legitimate interest in running the site and keeping it secure." />
        </Part>
        <p className="mt-2">
          <Words text="Cloudflare shows us totals, such as the number of visits from each country. If it blocks a request as an attack, it shows us that request and its IP address for up to 31 days. We don’t keep visitor logs of our own. Cloudflare is a US company and may process this data outside the EU, under the EU-US Data Privacy Framework. [How Cloudflare handles data](https://www.cloudflare.com/privacypolicy/)" />
        </p>
        <Part title="When you change a figure">
          Your figure is kept in the address of the page, and your browser tab remembers that you made it until you close the tab. We don’t save it, and it reaches us only if you send it. The address is part of the page request, so Cloudflare handles it like any other address. Anyone you send the link to can see the figure, so don’t use one you want to keep private.
        </Part>
        <Part title="The country that stands out">
          Your browser’s time zone decides which country is raised when the map opens. This happens on your device. The time zone isn’t sent to us or saved.
        </Part>
        <Part title="When you send us the form">
          We store the country, our figure at that moment, your figure if you changed one, a link to your map, what you tell us about it, and your name and email address if you give them. Both are optional, and we use the address only to answer you. We use the rest to check the figure. We rely on our legitimate interest in correcting the map.
        </Part>
        <p className="mt-2">
          Cloudflare keeps it in a database in the EU until we move it to a file on our own computer. Cloudflare can still restore it for up to 30 days after that. To stop floods of messages, Cloudflare counts the messages from your IP address for one minute.
        </p>
        <p className="mt-2">
          We delete your name and email address once we have answered you or decided about the figure. We keep the rest as a record of that decision. To have all of it deleted, write to <Mail /> with the country and the day you sent it.
        </p>
        <Part title="When you write to us">
          <Words text="If you email us, we use your address and message to answer you. We delete them when they are no longer needed for that. Reports made on GitHub are public and follow [GitHub’s privacy statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement)." />
        </Part>
        <Part title="Your rights">
          You can ask for a copy of the data we hold about you, or ask us to correct it, delete it or limit how we use it. You can also object to its use. Write to <Mail />. <Words text="You can complain to the data protection authority in your country: [find yours](https://www.edpb.europa.eu/about-edpb/about-edpb/members_en)." />
        </Part>
        <p className="mt-7 text-small">Last changed: {CHANGED}</p>
      </div>
    </AboutPage>
  );
}
