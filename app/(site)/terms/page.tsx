import { Legal } from "@/components/site/legal";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Terms of Service — Call a Chef", description: "The terms for using Call a Chef: how requests become bookings, quotations and pricing, ingredients, changes and cancellations, safety and liability.", path: "/terms" });

export default function Page() {
  return (
    <Legal
      crumb="Terms"
      path="/terms"
      title="Terms of service"
      updated="8 December 2026"
      sections={[
        {
          id: "service",
          h: "The service",
          body: [
            "Call a Chef arranges for a professional chef to cook the meal you ask for in your own kitchen. We help you plan the menu, organise the ingredients and mobilise the right culinary specialist.",
            "These terms apply when you use this website or ask us for a chef, including by phone or WhatsApp. By submitting a request you agree to them.",
          ],
        },
        {
          id: "booking",
          h: "Requests and confirmation",
          body: [
            "Sending a request through the website or WhatsApp is not a confirmed booking. A booking is confirmed once we have agreed the menu, the number of people, the date and time, and the price with you, and we have told you so.",
            "We will tell you promptly if we cannot cover your date or location, or cannot cook a particular dish.",
          ],
        },
        {
          id: "menu",
          h: "Menu and special requests",
          body: ["Our speciality is Coastal and Swahili cuisine. We also cook traditional African, Indian, Asian and continental dishes. If you have something particular in mind, tell us and we will do our best to make it happen. We agree the menu with you before anything is bought or cooked."],
        },
        {
          id: "ingredients",
          h: "Ingredients",
          body: [
            "You choose how ingredients are sourced:",
            <ul key="l">
              <li><strong className="text-ink">Customer-supplied ingredients.</strong> You purchase and provide the ingredients required for your selected menu. Our chef arrives ready to prepare your meals.</li>
              <li><strong className="text-ink">Call a Chef shopping service.</strong> We organise the purchase of the required ingredients on your behalf. Once the menu and shopping list are agreed, the cost of ingredients and any applicable shopping or delivery charges are communicated to you for approval.</li>
            </ul>,
            "You can also ask to discuss the arrangement with our team before deciding.",
          ],
        },
        {
          id: "charges",
          h: "Charges and payment",
          body: [
            "Every booking is different. The cost depends on the type of service, number of guests, menu selection, duration, location and any additional requirements. Our quotation distinguishes between the chef's professional service fee, ingredients and shopping costs where applicable, transport and delivery charges where applicable, additional service staff where required, and any additional services agreed.",
            "You receive a quotation for approval before your booking is confirmed. Payment arrangements are communicated when your booking is quoted and confirmed, and prices are in Kenya shillings unless we say otherwise.",
          ],
        },
        {
          id: "changes",
          h: "Changes and cancellation",
          body: [
            "Plans change. Please tell us as early as you can if you need to change the date, time, menu or number of guests, or to cancel, and we will do our best to accommodate you.",
            "If we have already bought ingredients on your behalf, you remain responsible for the cost of what was bought. Where a chef has been reserved for your date, we may ask you to cover reasonable costs of a late cancellation. We will explain any such cost when your booking is confirmed, before you commit.",
            "If we have to cancel or change something, for example because a chef is unavailable, we will tell you as soon as we can and offer another suitable chef or date, or a refund of anything you have paid us for that booking.",
          ],
        },
        {
          id: "home",
          h: "In your home",
          body: [
            "To cook well, the chef needs access to your kitchen at the agreed time, basic cookware and serving dishes, and the ingredients if you chose to shop yourself. Please let us know about anything that could affect the booking, such as limited kitchen equipment or building access rules.",
            "Please tell us about food allergies, intolerances and dietary requirements when you request your chef, and again on the day. We take them seriously, but we cannot guarantee that a home kitchen is free of allergens, so tell us about severe allergies so we can plan around them.",
            "Please treat our chefs with courtesy and provide a safe working environment. We may end a booking if a chef is put at risk or treated unacceptably.",
          ],
        },
        {
          id: "liability",
          h: "Responsibility",
          body: [
            "We take care in who we send and how we run each booking, and we will put right anything that falls short of what we agreed. We do not exclude liability that cannot be excluded by law, including for death or personal injury caused by negligence or for fraud.",
            "Beyond that, and as far as the law allows, our liability for any one booking is limited to the amount you paid us for that booking. We are not liable for indirect or consequential losses, or for events outside our reasonable control.",
          ],
        },
        {
          id: "website",
          h: "Using this website",
          body: ["Please give accurate details and do not misuse the site, for example by sending spam or automated requests, or trying to access areas that are not public. The content, name and design of this website belong to Call a Chef and may not be copied without our permission."],
        },
        {
          id: "privacy",
          h: "Your information",
          body: ["How we handle your personal data is explained in our privacy policy."],
        },
        {
          id: "law",
          h: "Governing law and changes",
          body: [
            "These terms are governed by the laws of Kenya, and the courts of Kenya have jurisdiction over any dispute. We would always prefer to resolve a problem with you directly first, so please talk to us.",
            "We may update these terms from time to time. The date at the top shows the latest version. A booking is governed by the terms in force when it was confirmed.",
          ],
        },
      ]}
    />
  );
}
