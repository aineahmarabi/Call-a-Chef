/** Client-approved website copy. Edit here and every page that uses it follows. */

export const HERO = {
  kicker: "You crave it. We cook it.",
  intro: [
    "Enjoy exceptional dining without leaving your home. Call a Chef connects you with professional chefs who prepare freshly cooked meals for you, your family, friends, guests or colleagues.",
    "From authentic Swahili delicacies to Indian, Asian and Continental favourites, we bring the culinary experience to your doorstep.",
  ],
  small: "Professional chefs. Freshly prepared meals. Memorable experiences.",
} as const;

export const WELCOME = {
  heading: "Welcome to Call a Chef",
  body: [
    "Call a Chef is a personalised culinary service designed to bring professional cooking directly to you.",
    "Whether you are planning an intimate dinner, hosting family and friends, organising a celebration, entertaining business associates or simply looking for convenient everyday meal preparation, we make it possible to enjoy professionally prepared food in the comfort of your chosen space.",
    "We believe great food should be accessible, personal and memorable.",
    "Our chefs bring their skills, creativity and passion to your home, office or preferred venue, preparing meals that suit your taste, occasion and preferences.",
  ],
  closing: "You choose the experience. We bring the chef. You enjoy the food.",
} as const;

export const STEPS = [
  { title: "Tell us what you crave", text: "Choose your preferred cuisine, meal, occasion, number of guests and preferred date." },
  { title: "Select your chef", text: "Tell us your requirements and we will help match you with a suitable chef for your culinary needs." },
  { title: "Confirm your booking", text: "Agree on the menu, service arrangements, ingredients, pricing and booking details." },
  { title: "Sit back and enjoy", text: "Your chef arrives at the agreed location and prepares your selected meals. Enjoy a personalised culinary experience without the stress of cooking." },
] as const;

export const CUISINES = {
  heading: "A world of flavours, prepared just for you.",
  intro: [
    "Every palate is different. At Call a Chef, we celebrate food diversity by bringing together culinary traditions from different parts of the world.",
    "Start with our signature coastal flavours or explore an exciting selection of international cuisines.",
  ],
  closing: "Have a favourite dish that is not listed? Tell us what you would love to eat. We will do our best to make it happen.",
  list: [
    {
      id: "coastal",
      letter: "A",
      title: "Authentic Coastal & Swahili Cuisine",
      short: "Coastal & Swahili",
      craving: "Swahili / Coastal",
      body: ["Experience the rich culinary heritage of the Kenyan Coast.", "Our Swahili-inspired menus celebrate aromatic spices, coconut-infused dishes, fresh seafood and traditional coastal cooking."],
      dishes: ["Pilau", "Biryani", "Chicken Kuku wa Kupaka", "Beef Mishkaki", "Coconut Rice", "Maharagwe ya Nazi", "Viazi vya Karai", "Bhajia", "Samaki wa Kupaka", "Traditional Swahili accompaniments"],
    },
    {
      id: "african",
      letter: "B",
      title: "Kenyan & African Cuisine",
      short: "Kenyan & African",
      craving: "Kenyan / African",
      body: ["Celebrate the rich diversity of African food."],
      dishes: ["Nyama Choma", "Ugali and Sukuma Wiki", "Mukimo", "Matoke", "Traditional stews", "Grilled meats", "African vegetable dishes", "Regional African specialities"],
    },
    {
      id: "indian",
      letter: "C",
      title: "Indian Cuisine",
      short: "Indian",
      craving: "Indian",
      body: ["Enjoy the distinctive flavours, aromas and spices of Indian cooking."],
      dishes: ["Chicken Tikka Masala", "Butter Chicken", "Chicken Biryani", "Vegetable Curry", "Dal", "Naan", "Chapati", "Samosas", "Tandoori-inspired dishes"],
    },
    {
      id: "asian",
      letter: "D",
      title: "Asian Cuisine",
      short: "Asian",
      craving: "Asian",
      body: ["Explore popular Asian dishes prepared with attention to flavour and presentation."],
      dishes: ["Chinese stir-fried dishes", "Fried Rice", "Noodles", "Sweet and Sour Chicken", "Thai-inspired curries", "Asian vegetable dishes", "Sushi, subject to chef availability"],
    },
    {
      id: "continental",
      letter: "E",
      title: "Continental & International Cuisine",
      short: "Continental & International",
      craving: "Continental",
      body: ["Enjoy familiar international favourites and contemporary dining options."],
      dishes: ["Grilled Chicken", "Steak", "Roast Beef", "Pasta", "Lasagne", "Grilled Fish", "Gourmet Salads", "Roasted Vegetables", "Soups", "International breakfast selections"],
    },
  ],
} as const;

export const SERVICES_INTRO = {
  heading: "More than just a meal. An entire culinary experience.",
  intro: "Whether you need a chef for a single meal, an intimate gathering or an extended engagement, Call a Chef has a service designed around your needs.",
} as const;

export const EXPERIENCE = {
  heading: "Your table. Your taste. Your experience.",
  intro: "We understand that every occasion is different. That is why we offer personalised culinary experiences designed around your needs.",
  note: "All packages are customised according to the number of guests, menu selection, location and service requirements.",
  packages: [
    { title: "The Romantic Table", text: ["A personalised dining experience for couples.", "Ideal for anniversaries, proposals, romantic evenings and intimate celebrations."], occasion: "romantic-dining", craving: "", photo: "22.jpg", alt: "A candlelit dinner table for two" },
    { title: "The Family Table", text: ["A home dining experience designed for families who appreciate good food and quality time together."], occasion: "family-gatherings", craving: "", photo: "23.jpg", alt: "A family table with dishes to share" },
    { title: "The Swahili Experience", text: ["Discover the authentic flavours of the Kenyan Coast through a carefully selected Swahili menu."], occasion: "", craving: "Swahili / Coastal", photo: "12.jpg", alt: "Chicken biryani in a brass dish with fried onions and lemon" },
    { title: "The Celebration Table", text: ["Professional culinary services for birthdays, graduations, family celebrations and private gatherings."], occasion: "celebrations", craving: "", photo: "25.jpg", alt: "A celebration buffet on a garden table" },
    { title: "The Executive Table", text: ["A premium dining experience for corporate executives, business meetings, visiting guests and professional entertaining."], occasion: "corporate-dining", craving: "", photo: "24.jpg", alt: "A catered executive lunch on a boardroom table" },
  ],
} as const;

export const BUILD_MENU = {
  heading: "Your menu. Your way.",
  intro: ["Why settle for a fixed menu when you can create your own?", "At Call a Chef, you have the freedom to select the dishes you love and create a menu that reflects your personal taste, occasion and budget."],
  choose: ["Starter", "Main course", "Side dishes", "Vegetables", "Desserts", "Beverages, where available"],
  closing: ["Have a special family recipe or a favourite dish?", "Share it with us. We will explore how best to incorporate it into your dining experience."],
} as const;

export const INGREDIENTS = {
  heading: "You choose how the ingredients are sourced.",
  intro: "We understand that customers have different preferences when it comes to purchasing ingredients.",
  lead: "Call a Chef offers two convenient arrangements:",
  options: [
    { label: "Option A", title: "Customer-supplied ingredients", text: "You purchase and provide the ingredients required for your selected menu. Our chef arrives ready to prepare your meals." },
    { label: "Option B", title: "Call a Chef shopping service", text: "Allow us to organise the purchase of the required ingredients on your behalf.", more: "Once the menu and shopping list are agreed upon, the cost of ingredients and any applicable shopping or delivery charges will be communicated for approval." },
  ],
  closing: "Whichever option you choose, we want you to have control over your menu, ingredients and overall experience.",
} as const;

export const CHEFS = {
  heading: "Talented chefs. Exceptional food. Memorable experiences.",
  body: [
    "Behind every memorable meal is a passionate chef.",
    "Call a Chef works with culinary professionals who bring different skills, experiences and specialities to the table.",
    "Whether you prefer authentic Swahili cooking, African cuisine, Indian specialities, Asian dishes or Continental dining, we aim to connect you with a chef whose culinary skills match your requirements.",
  ],
  commitment: "Every chef is screened. Every booking is managed. Every experience matters.",
} as const;

export const WHY = {
  heading: "Why customers choose Call a Chef",
  closing: "At Call a Chef, we do not simply prepare meals. We create experiences worth remembering.",
  list: [
    { title: "Convenience", text: "Enjoy professional cooking without travelling to a restaurant or spending hours in the kitchen." },
    { title: "Personalisation", text: "Your menu, your preferences, your occasion and your chosen location." },
    { title: "Culinary diversity", text: "Access different cuisines and cooking styles through one service." },
    { title: "Flexibility", text: "Book a chef for an intimate meal, a family gathering or a corporate occasion." },
    { title: "Professionalism", text: "We aim to provide a reliable, well-managed and professional culinary experience." },
    { title: "Quality & care", text: "We value food preparation, presentation, hygiene and customer satisfaction." },
  ],
} as const;

export const COST = {
  heading: "A dining experience that fits your needs.",
  intro: ["Every booking is different.", "The cost of your Call a Chef experience depends on the type of service, number of guests, menu selection, duration, location and additional requirements."],
  lead: "Our quotation will clearly distinguish between applicable costs, including:",
  items: ["Chef's professional service fee.", "Ingredients and shopping costs, where applicable.", "Transport and delivery charges, where applicable.", "Additional service staff, where required.", "Additional services agreed upon."],
  closing: "You will receive a quotation for approval before your booking is confirmed.",
} as const;

export const TESTIMONIALS = {
  heading: "Good food. Great experiences. Happy customers.",
  intro: "We believe the best way to tell our story is through the experiences of the people we serve.",
  placeholder: "We look forward to creating your next memorable dining experience.",
} as const;

export const WHATSAPP = {
  heading: "Prefer to chat with us?",
  body: ["Have questions or need assistance choosing your menu?", "Our team is available to help you plan your Call a Chef experience."],
  button: "Chat with us on WhatsApp",
  message: "Hello CALL A CHEF. I would like to enquire about booking a chef. Kindly assist me with your services, availability and pricing.",
} as const;

export const CORPORATE = {
  heading: "Professional culinary services for business & beyond.",
  body: ["Call a Chef extends its personalised culinary services beyond the home.", "We work towards serving organisations and institutions that require professional food preparation and dining experiences."],
  lead: "Our services can be tailored for:",
  list: ["Corporate offices.", "Executive meetings.", "Boardroom dining.", "Corporate hospitality.", "Diplomatic residences and missions.", "Private institutional events.", "Workshops and conferences.", "Visiting delegations."],
  closing: "Whether you require a chef for a single occasion or an ongoing arrangement, we welcome the opportunity to discuss your requirements.",
  button: "Make a corporate enquiry",
  message: "Hello CALL A CHEF. I would like to make a corporate enquiry.",
} as const;

export const GIFT = {
  heading: "Give someone the gift of great food.",
  body: ["Looking for a thoughtful and memorable gift?", "Give someone the opportunity to enjoy a personalised dining experience prepared by a professional chef."],
  lead: "Call a Chef gift vouchers can be designed for:",
  list: ["Birthdays.", "Anniversaries.", "Weddings.", "Valentine's Day.", "Mother's Day and Father's Day.", "Housewarming celebrations.", "Corporate appreciation gifts."],
  button: "Enquire about gift vouchers",
  message: "Hello CALL A CHEF. I would like to enquire about gift vouchers.",
} as const;

export const FAQS = [
  { q: "What is Call a Chef?", a: "Call a Chef is a personalised culinary service that connects customers with professional chefs who prepare meals at homes, offices and other agreed venues." },
  { q: "Can I choose my own menu?", a: "Yes. You can select from our suggested menus or request a customised menu based on your preferences." },
  { q: "Do I have to provide the ingredients?", a: "No. You can provide your own ingredients or request our shopping service at an agreed additional cost." },
  { q: "Can I book a chef for a party or large gathering?", a: "Yes. We cater for private gatherings, celebrations and corporate events, subject to availability and the scope of the booking." },
  { q: "Do you offer different cuisines?", a: "Yes. Our culinary offering includes Swahili, Kenyan, African, Indian, Asian, Continental and other international cuisines, subject to chef availability." },
  { q: "Can I book a chef for regular household cooking?", a: "Yes. We can discuss recurring household meal preparation arrangements based on your needs and schedule." },
  { q: "How far in advance should I book?", a: "We recommend booking in advance to allow sufficient time for menu planning, chef allocation and ingredient arrangements. Urgent requests may be considered subject to availability." },
  { q: "How do I pay?", a: "Payment arrangements will be communicated when your booking is quoted and confirmed." },
  { q: "Can I request special dietary requirements?", a: "Yes. Please communicate your dietary preferences, restrictions and food allergies when making your booking so that we can assess the requirements before confirmation." },
  { q: "Do you provide cooking equipment and utensils?", a: "This depends on the agreed service arrangement and facilities available at your location. Please discuss this with our team before confirming your booking." },
] as const;

export const CONTACT = {
  heading: "Let's talk food!",
  body: ["Have a question, need a quotation or ready to book a chef?", "We would love to hear from you."],
  button: "Get in touch",
} as const;

export const FOOTER = {
  tagline: "Your Cravings. Our Chefs. Your Home.",
  hook: "You crave it. We cook it.",
  line: "Professional chefs. Personalised menus. Memorable dining experiences.",
} as const;
