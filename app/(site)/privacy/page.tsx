import { Legal } from "@/components/site/legal";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Privacy Policy — Call a Chef", description: "What Call a Chef collects when you request a chef, why, who sees it, how long we keep it, and your rights under Kenya's Data Protection Act.", path: "/privacy" });

export default function Page() {
  return (
    <Legal
      crumb="Privacy"
      path="/privacy"
      title="Privacy policy"
      updated="8 December 2026"
      sections={[
        {
          id: "who",
          h: "Who we are",
          body: [
            "Call a Chef arranges for professional chefs to cook in private homes in Nairobi and surrounding areas. We are the data controller for the information described here, and we handle it in line with Kenya's Data Protection Act, 2019.",
            "Questions about this policy can be sent to us on WhatsApp or through the contact page.",
          ],
        },
        {
          id: "collect",
          h: "What we collect",
          body: [
            "We only ask for what we need to plan and deliver your meal.",
            <ul key="l">
              <li><strong className="text-ink">When you request a chef:</strong> your name, phone number, optional email, the date and time, number of guests, the area and any address notes, the occasion, what you want to eat, who will shop for ingredients, and anything else you tell us, such as allergies or dietary needs.</li>
              <li><strong className="text-ink">When you send an enquiry:</strong> your name, phone number, and your message.</li>
              <li><strong className="text-ink">When you message us on WhatsApp or call:</strong> your number and what you share in the conversation.</li>
              <li><strong className="text-ink">Automatically:</strong> your IP address, used briefly and only to stop spam and repeated automated submissions.</li>
            </ul>,
            "We do not ask for card details or passwords on this website.",
          ],
        },
        {
          id: "use",
          h: "How we use it",
          body: [
            <ul key="l">
              <li>To discuss your requirements, confirm your menu and send your quotation.</li>
              <li>To assign a chef and share the details they need to cook your meal.</li>
              <li>To contact you by phone, WhatsApp or email about your request.</li>
              <li>To keep records of past bookings, so repeat requests are quicker and any query can be resolved.</li>
              <li>To meet our legal and accounting obligations.</li>
            </ul>,
            "We do not use your details for advertising and we do not sell them. We will only send you marketing messages if you ask us to.",
          ],
        },
        {
          id: "share",
          h: "Who sees it",
          body: [
            "Our team sees your booking details. The chef assigned to your booking sees what they need to cook for you: the menu, guest count, date, the address and any dietary notes you gave us.",
            "We also rely on a small number of service providers to run the website: hosting, our database, and WhatsApp (Meta) when you choose to message us. They process data only to provide those services. We may disclose information where the law or a court requires it.",
            "Some of these providers store data outside Kenya. Where that happens we take reasonable steps to make sure it is protected to a comparable standard.",
          ],
        },
        {
          id: "cookies",
          h: "Cookies and tracking",
          body: ["This website does not use advertising or tracking cookies. We only use the small amount of browser storage needed for the site to work, for example keeping our team signed in to the admin area."],
        },
        {
          id: "keep",
          h: "How long we keep it",
          body: ["We keep booking and enquiry records for as long as we need them to deliver the service, handle questions about it, and meet legal and accounting requirements. After that we delete or anonymise them. Spam-protection data is kept only for a short time."],
        },
        {
          id: "security",
          h: "How we protect it",
          body: ["Information sent through this website is encrypted in transit. Access to booking records is limited to our team and requires a sign-in. No system is perfectly secure, so if we ever learn of a breach that affects you we will tell you and the Office of the Data Protection Commissioner as the law requires."],
        },
        {
          id: "rights",
          h: "Your rights",
          body: [
            "Under the Data Protection Act you can:",
            <ul key="l">
              <li>ask what personal data we hold about you and get a copy;</li>
              <li>ask us to correct anything that is wrong or out of date;</li>
              <li>ask us to delete your data, or object to how we use it;</li>
              <li>withdraw consent where we rely on it, for example for marketing messages.</li>
            </ul>,
            "Contact us and we will respond within a reasonable time. If you are not happy with our response you can complain to the Office of the Data Protection Commissioner of Kenya.",
          ],
        },
        {
          id: "children",
          h: "Children",
          body: ["Our service is for adults. We do not knowingly collect personal data from children. If you believe a child has sent us their details, tell us and we will delete them."],
        },
        {
          id: "changes",
          h: "Changes to this policy",
          body: ["If we change this policy we will update the date at the top of this page. For significant changes we will let people with an open booking know."],
        },
      ]}
    />
  );
}
