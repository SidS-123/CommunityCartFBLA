
/**
 * This file stores the app's main business data.
 * It defines the types for categories, reviews, products, services, and businesses,
 * and it exports the starter list of local businesses the app shows on the page.
 * In simple terms, this is the app's built-in data source before any user-added
 * reviews or browser-saved data get layered on top.
 */


/**
 * The category taxonomy used across the marketplace.
 *
 * Keeping this as a string union gives us strict type safety anywhere a
 * business category is displayed, filtered, grouped, or styled.
 */
export type Category =
  | "Food"
  | "Retail"
  | "Services"
  | "Entertainment"
  | "Home Services"
  | "Apparel and Care"
  | "Professional Services"
  | "Healthcare"
  | "Travel and Hospitality"
  | "Specialty Services"

/**
 * A single customer-facing review shown in the business UI.
 *
 * This is intentionally lightweight because the browser-persisted review layer
 * adds storage metadata separately when needed.
 */
export interface Review {
  /** The display name shown as the author of the review. */
  user: string
  /** The written feedback that appears in cards, modals, and reports. */
  comment: string
  /** The star rating associated with the review, typically on a 1-5 scale. */
  stars: number
}

/**
 * Shared structure for both products and services offered by a business.
 *
 * The app treats products and services similarly in the UI, so one reusable
 * interface keeps the dataset consistent and easier to maintain.
 */
export interface ProductOrService {
  /** The user-facing name of the product or service. */
  name: string
  /** Image paths used for cards, galleries, and spotlight views. */
  images: string[]
  /**
   * Optional promotion metadata that lets the UI show discounts, sales, or
   * special callouts without requiring a separate pricing model.
   */
  discount?: {
    /** The presentation style for the promotional badge or label. */
    type: "percentage" | "sale" | "special"
    /** Percentage value when the discount type is numeric, such as `20` for 20% off. */
    value?: number
    /** Optional custom wording shown to users, such as "Limited Time" or "Hot Deal". */
    label?: string
  }
  /** The current display price, stored as formatted text for direct UI rendering. */
  price?: string
  /** The previous or comparison price shown alongside a discount. */
  originalPrice?: string
}

/**
 * The primary business record used throughout the marketplace.
 *
 * Every card, modal, report, filter, and bookmark action starts from this
 * shape, so this interface effectively defines the core local data model.
 */
export interface Business {
  /** Stable identifier used for bookmarks, reviews, lookups, and selection state. */
  id: string
  /** Public business name shown in lists, headers, and report output. */
  name: string
  /** Classification used for filtering, color coding, and analytics. */
  category: Category
  /** Aggregate rating displayed in the marketplace UI. */
  rating: number
  /** Marketing-style summary describing the business to users. */
  description: string
  /** Physical address used for discovery and location context. */
  address: string
  /** Purchasable items or featured offerings associated with the business. */
  products: ProductOrService[]
  /** Service-based offerings associated with the business. */
  services: ProductOrService[]
  /** Seed reviews included with the initial dataset before user-generated reviews are merged in. */
  reviews: Review[]
  /** Website, booking URL, or contact destination for the business. */
  website: string
  /** Optional business-level image gallery or hero imagery. */
  images?: string[]
}

/**
 * The application's seed marketplace data.
 *
 * This dataset acts as the local source of truth for the demo experience. User
 * activity such as submitted reviews is later merged with these records in the
 * UI, which makes the app feel dynamic without requiring a backend database.
 *
 * Record structure:
 * - top-level business metadata powers listing, filtering, and business detail views
 * - `products` and `services` populate merchandise and offering sections
 * - `reviews` provide initial social proof before browser-stored reviews are added
 * - `images` point to local assets in `public/images`
 */


// This isa  helper function to safely parse the browser-stored bookmarks, which are saved as JSON strings. It ensures that the data is in the expected format (an array of strings) and returns a Set of business IDs for efficient lookup in the UI.
export const businesses: Business[] = [
  {
    id: "001",
    name: "Sugarfire Smokehouse",
    category: "Food",
    description: "Award-winning St. Louis barbecue known for its unconventional specials and artisanal smoking techniques. Featured on the Food Network, it offers a world-class experience with a neighborhood feel.",
    address: "605 Washington Ave, St. Louis, MO 63101",
    rating: 4.6,
    products: [
      { name: "The Big Muddy Sandwich", images: ["/images/products/001-big-muddy-1.jpg", "/images/products/001-big-muddy-2.jpg", "/images/products/001-big-muddy-3.jpg"], discount: { type: "percentage", value: 15, label: "Weekend Special" }, price: "$12.99", originalPrice: "$15.29" },
      { name: "Meat Medleys", images: ["/images/products/001-meat-medley-1.jpg", "/images/products/001-meat-medley-2.jpg", "/images/products/001-meat-medley-3.jpg"] },
      { name: "Custom BBQ Sauces", images: ["/images/products/001-bbq-sauce-1.jpg", "/images/products/001-bbq-sauce-2.jpg", "/images/products/001-bbq-sauce-3.jpg"], discount: { type: "sale", label: "Buy 2 Get 1 Free" } }
    ],
    services: [
      { name: "BBQ Catering", images: ["/images/services/001-catering-1.jpg", "/images/services/001-catering-2.jpg", "/images/services/001-catering-3.jpg"], discount: { type: "percentage", value: 10, label: "Book Early & Save" } },
      { name: "Group Events", images: ["/images/services/001-events-1.jpg", "/images/services/001-events-2.jpg", "/images/services/001-events-3.jpg"] },
      { name: "Custom Sauce Orders", images: ["/images/services/001-custom-sauce-1.jpg", "/images/services/001-custom-sauce-2.jpg", "/images/services/001-custom-sauce-3.jpg"] }
    ],
    reviews: [
      {
        user: "Mike T.",
        comment: "The brisket is out of this world, and their daily specials are always so creative. Definitely lives up to the hype!",
        stars: 5
      },
      {
        user: "Sarah L.",
        comment: "Amazing BBQ right in downtown STL. The line can get long, but it moves fast and the food is totally worth it.",
        stars: 4
      }
    ],
    website: "https://sugarfiresmokehouse.com/",
    images: ["/images/businesses/001-sugarfire.jpg"]
  },
  {
    id: "002",
    name: "Golden Gems",
    category: "Retail",
    description: "A cheeky home goods and lifestyle boutique founded by sisters in St. Louis. They specialize in bold apparel, unique gifts, and home decor that celebrates self-expression.",
    address: "3108 Locust St, St. Louis, MO 63103",
    rating: 4.8,
    products: [
      { name: "Meet Me In STL Apparel", images: ["/images/products/002-apparel-1.jpg", "/images/products/002-apparel-2.jpg", "/images/products/002-apparel-3.jpg"], discount: { type: "percentage", value: 20, label: "Summer Sale" }, price: "$24.99", originalPrice: "$31.24" },
      { name: "Stationery & Gifts", images: ["/images/products/002-stationery-1.jpg", "/images/products/002-stationery-2.jpg", "/images/products/002-stationery-3.jpg"] },
      { name: "Home Decor", images: ["/images/products/002-decor-1.jpg", "/images/products/002-decor-2.jpg", "/images/products/002-decor-3.jpg"], discount: { type: "sale", label: "Clearance" } }
    ],
    services: [
      { name: "Custom Gift Curation", images: ["/images/services/002-curation-1.jpg", "/images/services/002-curation-2.jpg", "/images/services/002-curation-3.jpg"] },
      { name: "Retail Experience & Styling", images: ["/images/services/002-styling-1.jpg", "/images/services/002-styling-2.jpg", "/images/services/002-styling-3.jpg"], discount: { type: "special", label: "Free Consultation" } }
    ],
    reviews: [
      {
        user: "Emily R.",
        comment: "Love this cheeky shop! So many unique gifts, and the vibe is always so welcoming and inclusive.",
        stars: 5
      },
      {
        user: "Jessica M.",
        comment: "The absolute best place in St. Louis for fun apparel and home goods. I always find something I love here.",
        stars: 5
      }
    ],
    website: "https://shopgoldengems.com/",
    images: ["/images/businesses/002-golden-gems.jpg"]
  },
  {
    id: "003",
    name: "City Foundry STL",
    category: "Entertainment",
    description: "A historic industrial site transformed into a premier destination for local food, live events, and shopping. It serves as a vibrant community hub in the heart of Midtown St. Louis.",
    address: "3730 Foundry Way, St. Louis, MO 63110",
    rating: 4.7,
    products: [
      { name: "Food Hall Tokens", images: ["/images/products/003-tokens-1.jpg", "/images/products/003-tokens-2.jpg", "/images/products/003-tokens-3.jpg"], discount: { type: "percentage", value: 10, label: "Bulk Discount" } },
      { name: "Retail Goods", images: ["/images/products/003-retail-1.jpg", "/images/products/003-retail-2.jpg", "/images/products/003-retail-3.jpg"] },
      { name: "Local Merchandise", images: ["/images/products/003-merch-1.jpg", "/images/products/003-merch-2.jpg", "/images/products/003-merch-3.jpg"], discount: { type: "sale", label: "New Arrival" } }
    ],
    services: [
      { name: "Event Spaces", images: ["/images/services/003-events-1.jpg", "/images/services/003-events-2.jpg", "/images/services/003-events-3.jpg"], discount: { type: "percentage", value: 15, label: "Weekday Rate" } },
      { name: "Workspace Leasing", images: ["/images/services/003-workspace-1.jpg", "/images/services/003-workspace-2.jpg", "/images/services/003-workspace-3.jpg"] },
      { name: "Guided Tours", images: ["/images/services/003-tours-1.jpg", "/images/services/003-tours-2.jpg", "/images/services/003-tours-3.jpg"], discount: { type: "special", label: "Free for Kids" } }
    ],
    reviews: [
      {
        user: "David C.",
        comment: "Awesome place to grab a bite with a group since everyone can get what they want from the food hall.",
        stars: 5
      },
      {
        user: "Amanda W.",
        comment: "Great atmosphere and a fantastic addition to Midtown St. Louis. Love the variety of local vendors.",
        stars: 4
      }
    ],
    website: "https://www.cityfoundrystl.com/",
    images: ["/images/businesses/003-city-foundry.jpg"]
  },
  {
    id: "004",
    name: "Spa Saint Louis",
    category: "Services",
    description: "Located inside the historic Hotel Saint Louis, this luxury spa offers signature massages and rejuvenating pampering packages. It is the ultimate retreat for relaxation in the city center.",
    address: "705 Olive St, St. Louis, MO 63101",
    rating: 4.8,
    products: [
      { name: "Missouri Red Granite Massage Oil", images: ["/images/products/004-oil-1.jpg", "/images/products/004-oil-2.jpg", "/images/products/004-oil-3.jpg"], discount: { type: "percentage", value: 25, label: "Gift Set Deal" }, price: "$34.99", originalPrice: "$46.65" },
      { name: "Spa Packages", images: ["/images/products/004-packages-1.jpg", "/images/products/004-packages-2.jpg", "/images/products/004-packages-3.jpg"], discount: { type: "sale", label: "Couples Special" } }
    ],
    services: [
      { name: "Body Wraps", images: ["/images/services/004-wraps-1.jpg", "/images/services/004-wraps-2.jpg", "/images/services/004-wraps-3.jpg"], discount: { type: "percentage", value: 20, label: "First Visit" } },
      { name: "Custom Facials", images: ["/images/services/004-facials-1.jpg", "/images/services/004-facials-2.jpg", "/images/services/004-facials-3.jpg"] },
      { name: "Hydrotherapy", images: ["/images/services/004-hydro-1.jpg", "/images/services/004-hydro-2.jpg", "/images/services/004-hydro-3.jpg"], discount: { type: "special", label: "Members Only" } }
    ],
    reviews: [
      {
        user: "Rachel H.",
        comment: "Beautiful spa inside the Hotel Saint Louis. The massage was incredibly relaxing and the staff was wonderful.",
        stars: 5
      },
      {
        user: "Mark D.",
        comment: "A true hidden gem in downtown STL. Excellent pampering packages that leave you feeling completely rejuvenated.",
        stars: 5
      }
    ],
    website: "https://www.hotelsaintlouis.com/spa",
    images: ["/images/businesses/004-spa-saint-louis.jpg"]
  },
  {
    id: "005",
    name: "Broadway Oyster Bar",
    category: "Entertainment",
    description: "A St. Louis staple for over 30 years, offering New Orleans-style seafood and live music nightly. Known for its award-winning Cajun-Creole menu and historic atmosphere.",
    address: "736 S Broadway, St. Louis, MO 63102",
    rating: 4.6,
    products: [
      { name: "Blue Crab Cakes", images: ["/images/products/005-crab-1.jpg", "/images/products/005-crab-2.jpg", "/images/products/005-crab-3.jpg"], discount: { type: "percentage", value: 15, label: "Happy Hour" }, price: "$16.99", originalPrice: "$19.99" },
      { name: "Gulf Oysters", images: ["/images/products/005-oysters-1.jpg", "/images/products/005-oysters-2.jpg", "/images/products/005-oysters-3.jpg"], discount: { type: "sale", label: "Dollar Oyster Night" } },
      { name: "Alligator Sausage", images: ["/images/products/005-gator-1.jpg", "/images/products/005-gator-2.jpg", "/images/products/005-gator-3.jpg"] }
    ],
    services: [
      { name: "Live Music", images: ["/images/services/005-music-1.jpg", "/images/services/005-music-2.jpg", "/images/services/005-music-3.jpg"], discount: { type: "special", label: "No Cover" } },
      { name: "Catering", images: ["/images/services/005-catering-1.jpg", "/images/services/005-catering-2.jpg", "/images/services/005-catering-3.jpg"], discount: { type: "percentage", value: 10, label: "Large Groups" } },
      { name: "Private Events", images: ["/images/services/005-events-1.jpg", "/images/services/005-events-2.jpg", "/images/services/005-events-3.jpg"] }
    ],
    reviews: [
      {
        user: "Christy S.",
        comment: "Honestly the best meal I've had in quite some time. Great music and ambiance.",
        stars: 5
      },
      {
        user: "Laq B.",
        comment: "Amazing Charbroiled Oysters.... Wow! - Great Fried Oysters....still resting in their shells. YUM.",
        stars: 5
      }
    ],
    website: "https://www.broadwayoysterbar.com/",
    images: ["/images/businesses/005-broadway-oyster.jpg"]
  },
  {
    id: "006",
    name: "Maypop Coffee and Garden Shop",
    category: "Retail",
    description: "A unique gathering point in Webster Groves where you can enjoy artisanal coffee while browsing a curated selection of plants and home decor. They focus on cultivating an abundant lifestyle.",
    address: "803 Marshall Ave, Webster Groves, MO 63119",
    rating: 4.9,
    products: [
      { name: "House-made Syrups", images: ["/images/products/006-syrups-1.jpg", "/images/products/006-syrups-2.jpg", "/images/products/006-syrups-3.jpg"], discount: { type: "sale", label: "Seasonal Flavors" } },
      { name: "Local Roasted Beans", images: ["/images/products/006-beans-1.jpg", "/images/products/006-beans-2.jpg", "/images/products/006-beans-3.jpg"], discount: { type: "percentage", value: 15, label: "Subscription Save" }, price: "$14.99", originalPrice: "$17.64" },
      { name: "Plants & Seeds", images: ["/images/products/006-plants-1.jpg", "/images/products/006-plants-2.jpg", "/images/products/006-plants-3.jpg"] }
    ],
    services: [
      { name: "Garden Workshops", images: ["/images/services/006-workshop-1.jpg", "/images/services/006-workshop-2.jpg", "/images/services/006-workshop-3.jpg"], discount: { type: "percentage", value: 20, label: "Early Bird" } },
      { name: "Plant Consultation", images: ["/images/services/006-consult-1.jpg", "/images/services/006-consult-2.jpg", "/images/services/006-consult-3.jpg"], discount: { type: "special", label: "Free w/ Purchase" } },
      { name: "Coffee Services", images: ["/images/services/006-coffee-1.jpg", "/images/services/006-coffee-2.jpg", "/images/services/006-coffee-3.jpg"] }
    ],
    reviews: [
      {
        user: "Abigail R.",
        comment: "Maypop in Webster Groves is the definition of a hidden gem. It's part coffee shop, part plant haven, and part neighborhood hangout.",
        stars: 5
      },
      {
        user: "Claudine L.",
        comment: "This place is delightful. A cute house nestled in the neighborhood perfect for coffee dates... Highly recommend you check it out!",
        stars: 5
      }
    ],
    website: "https://www.maypopshop.com/",
    images: ["/images/businesses/006-maypop-coffee.jpg"]
  },
  {
    id: "007",
    name: "Grant's Farm",
    category: "Entertainment",
    description: "An iconic St. Louis landmark featuring over 900 animals, historic tram rides, and the famous Budweiser Clydesdales. It has been providing family-friendly entertainment for decades.",
    address: "10501 Gravois Rd, St. Louis, MO 63123",
    rating: 4.7,
    products: [
      { name: "Clydesdale Merchandise", images: ["/images/products/007-clydesdale-1.jpg", "/images/products/007-clydesdale-2.jpg", "/images/products/007-clydesdale-3.jpg"], discount: { type: "percentage", value: 25, label: "Gift Shop Sale" }, price: "$19.99", originalPrice: "$26.65" },
      { name: "Feed Buckets", images: ["/images/products/007-feed-1.jpg", "/images/products/007-feed-2.jpg", "/images/products/007-feed-3.jpg"] },
      { name: "Souvenir Gear", images: ["/images/products/007-souvenirs-1.jpg", "/images/products/007-souvenirs-2.jpg", "/images/products/007-souvenirs-3.jpg"], discount: { type: "sale", label: "Kids Special" } }
    ],
    services: [
      { name: "Animal Tours", images: ["/images/services/007-tours-1.jpg", "/images/services/007-tours-2.jpg", "/images/services/007-tours-3.jpg"], discount: { type: "special", label: "Free Admission" } },
      { name: "Deer Park Safaris", images: ["/images/services/007-safari-1.jpg", "/images/services/007-safari-2.jpg", "/images/services/007-safari-3.jpg"] },
      { name: "Beer Tasting", images: ["/images/services/007-tasting-1.jpg", "/images/services/007-tasting-2.jpg", "/images/services/007-tasting-3.jpg"], discount: { type: "percentage", value: 10, label: "Weekday Special" } }
    ],
    reviews: [
      {
        user: "Brian I.",
        comment: "The whole place had a relaxed, welcoming vibe that instantly made us feel at home.",
        stars: 5
      },
      {
        user: "Jessica T.",
        comment: "I like the educational aspects and the kiddos liked petting and feeding the animals. There's lots of space and things to do.",
        stars: 4
      }
    ],
    website: "https://grantsfarm.com/",
    images: ["/images/businesses/007-grants-farm.jpg"]
  },
  {
    id: "008",
    name: "Digital Radium",
    category: "Services",
    description: "A full-service digital consulting agency specializing in web development and SEO for small to medium-sized businesses. They focus on turning visitors into loyal customers through mindful innovation.",
    address: "701 Market St, St. Louis, MO 63101",
    rating: 5.0,
    products: [
      { name: "Custom eCommerce Sites", images: ["/images/products/008-ecommerce-1.jpg", "/images/products/008-ecommerce-2.jpg", "/images/products/008-ecommerce-3.jpg"], discount: { type: "percentage", value: 20, label: "Launch Package" } },
      { name: "Mobile Apps", images: ["/images/products/008-mobile-1.jpg", "/images/products/008-mobile-2.jpg", "/images/products/008-mobile-3.jpg"] },
      { name: "Web Development", images: ["/images/products/008-web-1.jpg", "/images/products/008-web-2.jpg", "/images/products/008-web-3.jpg"], discount: { type: "sale", label: "Starter Bundle" } }
    ],
    services: [
      { name: "SEO Audits", images: ["/images/services/008-seo-1.jpg", "/images/services/008-seo-2.jpg", "/images/services/008-seo-3.jpg"], discount: { type: "special", label: "Free Initial Audit" } },
      { name: "UI/UX Design", images: ["/images/services/008-uiux-1.jpg", "/images/services/008-uiux-2.jpg", "/images/services/008-uiux-3.jpg"], discount: { type: "percentage", value: 15, label: "New Client" } },
      { name: "CRM Integration", images: ["/images/services/008-crm-1.jpg", "/images/services/008-crm-2.jpg", "/images/services/008-crm-3.jpg"] }
    ],
    reviews: [
      {
        user: "Anonymous Client",
        comment: "Digital Radium did an awesome job from start to finish to design and develop a professional website that meets our requirements.",
        stars: 5
      },
      {
        user: "Business Owner",
        comment: "Their skillset, knowledge, communication with us, managing our project, cost of service - everything was super impressive!",
        stars: 5
      }
    ],
    website: "https://digitalradium.com/",
    images: ["/images/businesses/008-digital-radium.jpg"]
  },
  {
    id: "009",
    name: "St. Louis Aquarium at Union Station",
    category: "Entertainment",
    description: "An immersive experience featuring aquatic animals from around the world, located in the historic Union Station. It offers interactive exhibits and unique encounters for all ages.",
    address: "201 S 18th St, St. Louis, MO 63103",
    rating: 4.6,
    products: [
      { name: "Shark Plushies", images: ["/images/products/009-shark-1.jpg", "/images/products/009-shark-2.jpg", "/images/products/009-shark-3.jpg"], discount: { type: "percentage", value: 30, label: "Shark Week Sale" }, price: "$14.99", originalPrice: "$21.42" },
      { name: "Conservation Gear", images: ["/images/products/009-conservation-1.jpg", "/images/products/009-conservation-2.jpg", "/images/products/009-conservation-3.jpg"] },
      { name: "Merchandise", images: ["/images/products/009-merch-1.jpg", "/images/products/009-merch-2.jpg", "/images/products/009-merch-3.jpg"], discount: { type: "sale", label: "Member Exclusive" } }
    ],
    services: [
      { name: "Animal Encounters", images: ["/images/services/009-encounters-1.jpg", "/images/services/009-encounters-2.jpg", "/images/services/009-encounters-3.jpg"], discount: { type: "percentage", value: 15, label: "Book Online" } },
      { name: "Scuba Experiences", images: ["/images/services/009-scuba-1.jpg", "/images/services/009-scuba-2.jpg", "/images/services/009-scuba-3.jpg"], discount: { type: "special", label: "Gift Certificate" } },
      { name: "Educational Tours", images: ["/images/services/009-tours-1.jpg", "/images/services/009-tours-2.jpg", "/images/services/009-tours-3.jpg"] }
    ],
    reviews: [
      {
        user: "Jennifer K.",
        comment: "I think the coolest room was the room where we were waiting for the train. I loved Lord Stanley, my son was really hyped about that.",
        stars: 4
      },
      {
        user: "Marcus T.",
        comment: "The aquarium has been such a great experience and I totally recommend it. Great strides in accommodating people.",
        stars: 5
      }
    ],
    website: "https://www.stlouisaquarium.com/",
    images: ["/images/businesses/009-stl-aquarium.jpg"]
  },
  {
    id: "010",
    name: "Schnucks Markets",
    category: "Retail",
    description: "A family-owned grocery staple in St. Louis since 1939, offering high-quality food, variety, and community value across nearly 100 locations in the Midwest.",
    address: "12332 Manchester Rd, St. Louis, MO 63131",
    rating: 4.5,
    products: [
      { name: "Fresh Produce", images: ["/images/products/010-produce-1.jpg", "/images/products/010-produce-2.jpg", "/images/products/010-produce-3.jpg"], discount: { type: "percentage", value: 20, label: "Weekly Ad" } },
      { name: "Curbie Gear", images: ["/images/products/010-curbie-1.jpg", "/images/products/010-curbie-2.jpg", "/images/products/010-curbie-3.jpg"] },
      { name: "Bakery Items", images: ["/images/products/010-bakery-1.jpg", "/images/products/010-bakery-2.jpg", "/images/products/010-bakery-3.jpg"], discount: { type: "sale", label: "Fresh Daily" } }
    ],
    services: [
      { name: "Floral Design", images: ["/images/services/010-floral-1.jpg", "/images/services/010-floral-2.jpg", "/images/services/010-floral-3.jpg"], discount: { type: "percentage", value: 15, label: "Special Occasion" } },
      { name: "CVS Pharmacy", images: ["/images/services/010-pharmacy-1.jpg", "/images/services/010-pharmacy-2.jpg", "/images/services/010-pharmacy-3.jpg"] },
      { name: "Grocery Delivery", images: ["/images/services/010-delivery-1.jpg", "/images/services/010-delivery-2.jpg", "/images/services/010-delivery-3.jpg"], discount: { type: "special", label: "Free First Delivery" } }
    ],
    reviews: [
      {
        user: "Tom S.",
        comment: "Always a solid grocery shopping experience. The produce section is well-maintained and the staff is friendly.",
        stars: 4
      },
      {
        user: "Linda G.",
        comment: "Great local grocery store. Love the variety and the bakery items are surprisingly good!",
        stars: 4
      }
    ],
    website: "https://nourish.schnucks.com/",
    images: ["/images/businesses/010-schnucks.jpg"]
  },
  {
    id: "011",
    name: "Union Loafers",
    category: "Food",
    description: "A neighborhood cafe and bakery famous for hearth-breads and specialty pizzas.",
    address: "1629 Tower Grove Ave, St. Louis, MO 63110",
    rating: 4.8,
    products: [
      { name: "Light and Airy Sourdough", images: ["/images/products/011-sourdough-1.jpg", "/images/products/011-sourdough-2.jpg", "/images/products/011-sourdough-3.jpg"], discount: { type: "sale", label: "Fresh Baked" } },
      { name: "Roasted Pork Sandwiches", images: ["/images/products/011-pork-1.jpg", "/images/products/011-pork-2.jpg", "/images/products/011-pork-3.jpg"], discount: { type: "percentage", value: 10, label: "Lunch Special" }, price: "$12.99", originalPrice: "$14.43" },
      { name: "Pizza Rosso", images: ["/images/products/011-pizza-1.jpg", "/images/products/011-pizza-2.jpg", "/images/products/011-pizza-3.jpg"] }
    ],
    services: [
      { name: "Catering", images: ["/images/services/011-catering-1.jpg", "/images/services/011-catering-2.jpg", "/images/services/011-catering-3.jpg"], discount: { type: "percentage", value: 15, label: "Large Orders" } }
    ],
    reviews: [
      {
        user: "Local Baker",
        comment: "Best bread in the city, hands down. The sourdough is a religious experience.",
        stars: 5
      },
      {
        user: "Quick Lunch Visitor",
        comment: "The sandwiches are simple but high-quality. Perfect for a quick local lunch.",
        stars: 5
      }
    ],
    website: "https://www.unionloafers.com/",
    images: ["/images/businesses/011-union-loafers.jpg"]
  },
  {
    id: "012",
    name: "Left Bank Books",
    category: "Retail",
    description: "The oldest independent bookstore in St. Louis, featuring a curated local selection.",
    address: "3906 W Pine Blvd, St. Louis, MO 63108",
    rating: 4.9,
    products: [
      { name: "Rare First Editions", images: ["/images/products/012-rare-1.jpg", "/images/products/012-rare-2.jpg", "/images/products/012-rare-3.jpg"], discount: { type: "special", label: "Collector's Find" } },
      { name: "Local Author Spotlights", images: ["/images/products/012-local-1.jpg", "/images/products/012-local-2.jpg", "/images/products/012-local-3.jpg"], discount: { type: "percentage", value: 15, label: "Signed Copies" } },
      { name: "Book Subscription Boxes", images: ["/images/products/012-subscription-1.jpg", "/images/products/012-subscription-2.jpg", "/images/products/012-subscription-3.jpg"], discount: { type: "percentage", value: 20, label: "First Box" }, price: "$29.99", originalPrice: "$37.49" }
    ],
    services: [
      { name: "Community Events", images: ["/images/services/012-events-1.jpg", "/images/services/012-events-2.jpg", "/images/services/012-events-3.jpg"], discount: { type: "special", label: "Free Entry" } },
      { name: "Book Recommendations", images: ["/images/services/012-recommend-1.jpg", "/images/services/012-recommend-2.jpg", "/images/services/012-recommend-3.jpg"] }
    ],
    reviews: [
      {
        user: "Book Enthusiast",
        comment: "An STL staple. The staff actually knows their books and gives the best recommendations.",
        stars: 5
      },
      {
        user: "Community Member",
        comment: "Love the community events here. It's more than just a store.",
        stars: 5
      }
    ],
    website: "https://www.left-bank.com/",
    images: ["/images/businesses/012-left-bank-books.jpg"]
  },
  {
    id: "013",
    name: "The Silver Ballroom",
    category: "Entertainment",
    description: "A classic punk-rock pinball lounge featuring local art and meat pies.",
    address: "4701 Morgan Ford Rd, St. Louis, MO 63116",
    rating: 4.7,
    products: [
      { name: "Australian Meat Pies", images: ["/images/products/013-pies-1.jpg", "/images/products/013-pies-2.jpg", "/images/products/013-pies-3.jpg"], discount: { type: "percentage", value: 10, label: "Pie & Pint Deal" }, price: "$8.99", originalPrice: "$9.99" },
      { name: "Craft beer selection", images: ["/images/products/013-beer-1.jpg", "/images/products/013-beer-2.jpg", "/images/products/013-beer-3.jpg"], discount: { type: "sale", label: "Happy Hour" } },
      { name: "Local art gallery", images: ["/images/products/013-art-1.jpg", "/images/products/013-art-2.jpg", "/images/products/013-art-3.jpg"] }
    ],
    services: [
      { name: "Pinball tournaments", images: ["/images/services/013-pinball-1.jpg", "/images/services/013-pinball-2.jpg", "/images/services/013-pinball-3.jpg"], discount: { type: "special", label: "Free Entry Night" } },
      { name: "Live Music Events", images: ["/images/services/013-music-1.jpg", "/images/services/013-music-2.jpg", "/images/services/013-music-3.jpg"] }
    ],
    reviews: [
      {
        user: "Combo Lover",
        comment: "Pinball and meat pies? A combination I didn't know I needed. Such a cool vibe.",
        stars: 5
      },
      {
        user: "Casual Night Out",
        comment: "Best place for a casual night out. The machines are well-maintained and the music is great.",
        stars: 5
      }
    ],
    website: "http://thesilverballroom.com/",
    images: ["/images/businesses/013-silver-ballroom.jpg"]
  },
  {
    id: "014",
    name: "Sump Coffee",
    category: "Food",
    description: "A high-end specialty roaster focused on the science of the perfect brew.",
    address: "3700 S Jefferson Ave, St. Louis, MO 63118",
    rating: 4.8,
    products: [
      { name: "Single-origin beans", images: ["/images/products/014-beans-1.jpg", "/images/products/014-beans-2.jpg", "/images/products/014-beans-3.jpg"], discount: { type: "percentage", value: 15, label: "Subscription" }, price: "$18.99", originalPrice: "$22.34" },
      { name: "Chemex brewers", images: ["/images/products/014-chemex-1.jpg", "/images/products/014-chemex-2.jpg", "/images/products/014-chemex-3.jpg"] },
      { name: "Espresso tonics", images: ["/images/products/014-tonic-1.jpg", "/images/products/014-tonic-2.jpg", "/images/products/014-tonic-3.jpg"], discount: { type: "sale", label: "Summer Favorite" } },
      { name: "Coffee tasting flights", images: ["/images/products/014-flights-1.jpg", "/images/products/014-flights-2.jpg", "/images/products/014-flights-3.jpg"] }
    ],
    services: [
      { name: "Coffee Tastings", images: ["/images/services/014-tastings-1.jpg", "/images/services/014-tastings-2.jpg", "/images/services/014-tastings-3.jpg"], discount: { type: "percentage", value: 20, label: "Group Rate" } },
      { name: "Brewing Workshops", images: ["/images/services/014-workshops-1.jpg", "/images/services/014-workshops-2.jpg", "/images/services/014-workshops-3.jpg"], discount: { type: "special", label: "Beginner Friendly" } }
    ],
    reviews: [
      {
        user: "Coffee Purist",
        comment: "The most technical and delicious coffee in STL. A must for purists.",
        stars: 5
      },
      {
        user: "Minimalist Drinker",
        comment: "Minimalist vibe and maximum flavor. Their espresso is bright and complex.",
        stars: 5
      }
    ],
    website: "https://www.sumpcoffee.com/",
    images: ["/images/businesses/014-sump-coffee.jpg"]
  },
  {
    id: "015",
    name: "Intoxicating Beauty",
    category: "Services",
    description: "A local apothecary and spa offering natural, spirit-infused skincare treatments.",
    address: "4207 Manchester Ave, St. Louis, MO 63110",
    rating: 5.0,
    products: [
      { name: "Bourbon-infused body scrubs", images: ["/images/products/015-scrubs-1.jpg", "/images/products/015-scrubs-2.jpg", "/images/products/015-scrubs-3.jpg"], discount: { type: "percentage", value: 25, label: "Best Seller" }, price: "$24.99", originalPrice: "$33.32" },
      { name: "Wine-based facial serums", images: ["/images/products/015-serums-1.jpg", "/images/products/015-serums-2.jpg", "/images/products/015-serums-3.jpg"], discount: { type: "sale", label: "New Formula" } },
      { name: "Botanical oils", images: ["/images/products/015-oils-1.jpg", "/images/products/015-oils-2.jpg", "/images/products/015-oils-3.jpg"] }
    ],
    services: [
      { name: "Spa Treatments", images: ["/images/services/015-spa-1.jpg", "/images/services/015-spa-2.jpg", "/images/services/015-spa-3.jpg"], discount: { type: "percentage", value: 20, label: "First Visit" } },
      { name: "Skin Consultations", images: ["/images/services/015-consult-1.jpg", "/images/services/015-consult-2.jpg", "/images/services/015-consult-3.jpg"], discount: { type: "special", label: "Free Analysis" } },
      { name: "Custom Formulations", images: ["/images/services/015-custom-1.jpg", "/images/services/015-custom-2.jpg", "/images/services/015-custom-3.jpg"] }
    ],
    reviews: [
      {
        user: "Divine Scent Lover",
        comment: "Truly unique products that smell divine. The service is incredibly personal.",
        stars: 5
      },
      {
        user: "Hidden Gem Finder",
        comment: "A hidden gem in the city. The spirit-infused skincare actually works wonders.",
        stars: 5
      }
    ],
    website: "Tel: (314) 555-0192",
    images: ["/images/businesses/015-intoxicating-beauty.jpg"]
  },
  {
    id: "016",
    name: "The Record Exchange",
    category: "Retail",
    description: "A massive, legendary library of vinyl records, CDs, and music memorabilia.",
    address: "5320 Hampton Ave, St. Louis, MO 63139",
    rating: 4.6,
    products: [
      { name: "Rare vinyl", images: ["/images/products/016-vinyl-1.jpg", "/images/products/016-vinyl-2.jpg", "/images/products/016-vinyl-3.jpg"], discount: { type: "sale", label: "Collector's Pick" } },
      { name: "Vintage stereo equipment", images: ["/images/products/016-stereo-1.jpg", "/images/products/016-stereo-2.jpg", "/images/products/016-stereo-3.jpg"], discount: { type: "percentage", value: 15, label: "Restored" } },
      { name: "Cassette tapes", images: ["/images/products/016-cassette-1.jpg", "/images/products/016-cassette-2.jpg", "/images/products/016-cassette-3.jpg"] },
      { name: "Music memorabilia", images: ["/images/products/016-memorabilia-1.jpg", "/images/products/016-memorabilia-2.jpg", "/images/products/016-memorabilia-3.jpg"], discount: { type: "special", label: "Rare Find" } }
    ],
    services: [
      { name: "Record Grading", images: ["/images/services/016-grading-1.jpg", "/images/services/016-grading-2.jpg", "/images/services/016-grading-3.jpg"], discount: { type: "special", label: "Expert Service" } },
      { name: "Collection Buying", images: ["/images/services/016-buying-1.jpg", "/images/services/016-buying-2.jpg", "/images/services/016-buying-3.jpg"], discount: { type: "percentage", value: 10, label: "Fair Prices" } },
      { name: "Custom Orders", images: ["/images/services/016-custom-1.jpg", "/images/services/016-custom-2.jpg", "/images/services/016-custom-3.jpg"] }
    ],
    reviews: [
      {
        user: "Music Paradise Seeker",
        comment: "You could spend hours here and still not see everything. A music lover's paradise.",
        stars: 5
      },
      {
        user: "Local Culture Supporter",
        comment: "Incredible selection of used vinyl at fair prices. Support local music culture!",
        stars: 5
      }
    ],
    website: "https://www.recordexchangestl.com/",
    images: ["/images/businesses/016-record-exchange.jpg"]
  },
  {
    id: "017",
    name: "Balkan Treat Box",
    category: "Food",
    description: "Award-winning wood-fired Balkan street food like Pide and Cevapi.",
    address: "8103 Big Bend Blvd, St. Louis, MO 63119",
    rating: 4.9,
    products: [
      { name: "Wood-fired Pide", images: ["/images/products/017-pide-1.jpg", "/images/products/017-pide-2.jpg", "/images/products/017-pide-3.jpg"], discount: { type: "percentage", value: 10, label: "Chef's Special" }, price: "$13.99", originalPrice: "$15.54" },
      { name: "Cevapi (Beef Sausages)", images: ["/images/products/017-cevapi-1.jpg", "/images/products/017-cevapi-2.jpg", "/images/products/017-cevapi-3.jpg"], discount: { type: "sale", label: "Most Popular" } },
      { name: "Doner Sandwiches", images: ["/images/products/017-doner-1.jpg", "/images/products/017-doner-2.jpg", "/images/products/017-doner-3.jpg"] }
    ],
    services: [
      { name: "Catering", images: ["/images/services/017-catering-1.jpg", "/images/services/017-catering-2.jpg", "/images/services/017-catering-3.jpg"], discount: { type: "percentage", value: 15, label: "Large Events" } },
      { name: "Custom Orders", images: ["/images/services/017-custom-1.jpg", "/images/services/017-custom-2.jpg", "/images/services/017-custom-3.jpg"], discount: { type: "special", label: "Family Packs" } }
    ],
    reviews: [
      {
        user: "Food Explorer",
        comment: "Unique flavors you can't find anywhere else in Missouri. That bread is incredible.",
        stars: 5
      },
      {
        user: "Quick Bite Fan",
        comment: "Fast, friendly, and the wood-fired smell is heavenly. Worth the wait.",
        stars: 5
      }
    ],
    website: "https://www.balkantreatbox.com/",
    images: [
      "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/2025-12-15-fz0E2Eiqm3sIlnM2cwcdzo30sY4HVI.jpg",
      "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/download.jfif-yf2DmGGSonDwgg00gb9LMFcS8Axtjh.jpeg"
    ]
  },
  {
    id: "018",
    name: "The Fabick House",
    category: "Entertainment",
    description: "A historic local venue offering intimate garden tours and community events.",
    address: "1 Fabick Ln, St. Louis, MO 63131",
    rating: 4.8,
    products: [
      { name: "Garden Merchandise", images: ["/images/products/018-garden-1.jpg", "/images/products/018-garden-2.jpg", "/images/products/018-garden-3.jpg"], discount: { type: "percentage", value: 20, label: "Spring Sale" } },
      { name: "Event Tickets", images: ["/images/products/018-tickets-1.jpg", "/images/products/018-tickets-2.jpg", "/images/products/018-tickets-3.jpg"], discount: { type: "sale", label: "Early Bird" } },
      { name: "Art Prints", images: ["/images/products/018-prints-1.jpg", "/images/products/018-prints-2.jpg", "/images/products/018-prints-3.jpg"] }
    ],
    services: [
      { name: "Garden event rentals", images: ["/images/services/018-rentals-1.jpg", "/images/services/018-rentals-2.jpg", "/images/services/018-rentals-3.jpg"], discount: { type: "percentage", value: 15, label: "Weekday Rate" } },
      { name: "Historic architecture tours", images: ["/images/services/018-tours-1.jpg", "/images/services/018-tours-2.jpg", "/images/services/018-tours-3.jpg"], discount: { type: "special", label: "Guided Experience" } },
      { name: "Community workshops", images: ["/images/services/018-workshops-1.jpg", "/images/services/018-workshops-2.jpg", "/images/services/018-workshops-3.jpg"] }
    ],
    reviews: [
      {
        user: "STL History Lover",
        comment: "A stunning piece of St. Louis history. The gardens are perfect for local events.",
        stars: 5
      },
      {
        user: "Workshop Attendee",
        comment: "Attended a community workshop here; the atmosphere is peaceful and inspiring.",
        stars: 5
      }
    ],
    website: "Tel: (314) 555-0145",
    images: ["/images/businesses/018-fabick-house.jpg"]
  },
  {
    id: "019",
    name: "Indigo Massage",
    category: "Services",
    description: "Community-focused wellness center providing therapeutic massage and yoga.",
    address: "1802 S 9th St, St. Louis, MO 63104",
    rating: 4.9,
    products: [
      { name: "Therapeutic Oils", images: ["/images/products/019-oils-1.jpg", "/images/products/019-oils-2.jpg", "/images/products/019-oils-3.jpg"], discount: { type: "percentage", value: 15, label: "Bundle Deal" }, price: "$19.99", originalPrice: "$23.52" },
      { name: "Wellness Products", images: ["/images/products/019-wellness-1.jpg", "/images/products/019-wellness-2.jpg", "/images/products/019-wellness-3.jpg"], discount: { type: "sale", label: "Self-Care Kit" } }
    ],
    services: [
      { name: "Deep tissue therapy", images: ["/images/services/019-deep-1.jpg", "/images/services/019-deep-2.jpg", "/images/services/019-deep-3.jpg"], discount: { type: "percentage", value: 20, label: "New Client" } },
      { name: "Prenatal massage", images: ["/images/services/019-prenatal-1.jpg", "/images/services/019-prenatal-2.jpg", "/images/services/019-prenatal-3.jpg"] },
      { name: "Yoga classes", images: ["/images/services/019-yoga-1.jpg", "/images/services/019-yoga-2.jpg", "/images/services/019-yoga-3.jpg"], discount: { type: "special", label: "First Class Free" } },
      { name: "Aromatherapy sessions", images: ["/images/services/019-aroma-1.jpg", "/images/services/019-aroma-2.jpg", "/images/services/019-aroma-3.jpg"] }
    ],
    reviews: [
      {
        user: "Massage Enthusiast",
        comment: "The best massage I've had in years. They really listen to your specific needs.",
        stars: 5
      },
      {
        user: "City Sanctuary Seeker",
        comment: "A sanctuary in the middle of the city. Highly recommend the hot stone treatment.",
        stars: 5
      }
    ],
    website: "https://www.indigomassagetherapy.com/",
    images: ["/images/businesses/019-indigo-massage.jpg"]
  },
  {
    id: "020",
    name: "Urban Chestnut",
    category: "Entertainment",
    description: "A local craft brewery and Bierhall known for sustainability and European styles.",
    address: "3229 Washington Ave, St. Louis, MO 63103",
    rating: 4.7,
    products: [
      { name: "Zwickel Lager pots", images: ["/images/products/020-zwickel-1.jpg", "/images/products/020-zwickel-2.jpg", "/images/products/020-zwickel-3.jpg"], discount: { type: "percentage", value: 10, label: "Happy Hour" }, price: "$5.99", originalPrice: "$6.65" },
      { name: "Schnitzel sandwiches", images: ["/images/products/020-schnitzel-1.jpg", "/images/products/020-schnitzel-2.jpg", "/images/products/020-schnitzel-3.jpg"], discount: { type: "sale", label: "Lunch Special" } },
      { name: "Tasting room flights", images: ["/images/products/020-flights-1.jpg", "/images/products/020-flights-2.jpg", "/images/products/020-flights-3.jpg"] }
    ],
    services: [
      { name: "Brewery Tours", images: ["/images/services/020-tours-1.jpg", "/images/services/020-tours-2.jpg", "/images/services/020-tours-3.jpg"], discount: { type: "percentage", value: 15, label: "Weekend Special" } },
      { name: "Tastings", images: ["/images/services/020-tastings-1.jpg", "/images/services/020-tastings-2.jpg", "/images/services/020-tastings-3.jpg"] },
      { name: "Sustainability tours", images: ["/images/services/020-sustain-1.jpg", "/images/services/020-sustain-2.jpg", "/images/services/020-sustain-3.jpg"], discount: { type: "special", label: "Eco-Friendly" } }
    ],
    reviews: [
      {
        user: "Group Goer",
        comment: "The Bierhall is massive and great for groups. The European-style beers are authentic.",
        stars: 5
      },
      {
        user: "Sustainability Fan",
        comment: "Love their focus on sustainability. Great food, great beer, and a great mission.",
        stars: 5
      }
    ],
    website: "https://www.urbanchestnut.com/",
    images: ["/images/businesses/020-urban-chestnut.jpg"]
  },
  {
    id: "021",
    name: "Crown Candy Kitchen",
    category: "Food",
    description: "Historic 1913 soda fountain and diner famous for massive BLTs.",
    address: "1401 St Louis Ave, St. Louis, MO 63106",
    rating: 4.9,
    products: [
      { name: "BLT Sandwich", images: ["/images/products/021-blt-1.jpg", "/images/products/021-blt-2.jpg", "/images/products/021-blt-3.jpg"], discount: { type: "sale", label: "Legendary" } },
      { name: "Malts", images: ["/images/products/021-malts-1.jpg", "/images/products/021-malts-2.jpg", "/images/products/021-malts-3.jpg"], discount: { type: "percentage", value: 10, label: "Classic Treat" }, price: "$6.99", originalPrice: "$7.77" },
      { name: "Handcrafted Chocolates", images: ["/images/products/021-chocolates-1.jpg", "/images/products/021-chocolates-2.jpg", "/images/products/021-chocolates-3.jpg"] }
    ],
    services: [
      { name: "Diner Service", images: ["/images/services/021-diner-1.jpg", "/images/services/021-diner-2.jpg", "/images/services/021-diner-3.jpg"], discount: { type: "special", label: "Historic Experience" } },
      { name: "Soda Fountain", images: ["/images/services/021-soda-1.jpg", "/images/services/021-soda-2.jpg", "/images/services/021-soda-3.jpg"] }
    ],
    reviews: [
      {
        user: "Time Capsule Visitor",
        comment: "A St. Louis time capsule. The BLT is legendary!",
        stars: 5
      },
      {
        user: "Malt Lover",
        comment: "Best chocolate malts in the state.",
        stars: 5
      }
    ],
    website: "https://crowncandykitchen.net/",
    images: ["/images/businesses/021-crown-candy.jpg"]
  },
  {
    id: "022",
    name: "Bowood Farms",
    category: "Retail",
    description: "Restored warehouse turned lush garden center and gift shop.",
    address: "4605 Olive St, St. Louis, MO 63108",
    rating: 4.8,
    products: [
      { name: "Houseplants", images: ["/images/products/022-plants-1.jpg", "/images/products/022-plants-2.jpg", "/images/products/022-plants-3.jpg"], discount: { type: "percentage", value: 20, label: "Spring Sale" } },
      { name: "Gardening Tools", images: ["/images/products/022-tools-1.jpg", "/images/products/022-tools-2.jpg", "/images/products/022-tools-3.jpg"], discount: { type: "sale", label: "Pro Quality" } },
      { name: "Local Artisan Gifts", images: ["/images/products/022-gifts-1.jpg", "/images/products/022-gifts-2.jpg", "/images/products/022-gifts-3.jpg"] }
    ],
    services: [
      { name: "Garden Consultations", images: ["/images/services/022-consult-1.jpg", "/images/services/022-consult-2.jpg", "/images/services/022-consult-3.jpg"], discount: { type: "special", label: "Expert Advice" } },
      { name: "Plant Care Workshops", images: ["/images/services/022-workshop-1.jpg", "/images/services/022-workshop-2.jpg", "/images/services/022-workshop-3.jpg"], discount: { type: "percentage", value: 15, label: "Group Rate" } }
    ],
    reviews: [
      {
        user: "Urban Gardener",
        comment: "An urban oasis. The plant selection is incredibly healthy.",
        stars: 5
      },
      {
        user: "Cafe Goer",
        comment: "Beautiful store with a great cafe attached.",
        stars: 5
      }
    ],
    website: "https://bowoodfarms.com/",
    images: [
      "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/images.jfif-HOWuphB9EAP4gqBg6g6mWeBym67r4X.jpeg",
      "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Bowood_Farms_Nursery_Shade_Area_1eee89d5-893c-4ccf-9096-ea5873ece34f_480x480-xuNNfbs8pHDl1nA7mxo0GU6Vn21CjO.webp"
    ]
  },
  {
    id: "023",
    name: "City Museum",
    category: "Entertainment",
    description: "A surreal, massive architectural playground made of repurposed industrial objects.",
    address: "750 N 16th St, St. Louis, MO 63103",
    rating: 5.0,
    products: [
      { name: "General Admission", images: ["/images/products/023-admission-1.jpg", "/images/products/023-admission-2.jpg", "/images/products/023-admission-3.jpg"], discount: { type: "percentage", value: 15, label: "Online Booking" }, price: "$18.00", originalPrice: "$21.18" },
      { name: "Cave Tours", images: ["/images/products/023-cave-1.jpg", "/images/products/023-cave-2.jpg", "/images/products/023-cave-3.jpg"], discount: { type: "sale", label: "Adventure Add-on" } },
      { name: "Rooftop Access", images: ["/images/products/023-rooftop-1.jpg", "/images/products/023-rooftop-2.jpg", "/images/products/023-rooftop-3.jpg"] }
    ],
    services: [
      { name: "Educational Tours", images: ["/images/services/023-edu-1.jpg", "/images/services/023-edu-2.jpg", "/images/services/023-edu-3.jpg"], discount: { type: "percentage", value: 20, label: "School Groups" } },
      { name: "Private Events", images: ["/images/services/023-events-1.jpg", "/images/services/023-events-2.jpg", "/images/services/023-events-3.jpg"], discount: { type: "special", label: "Unique Venue" } }
    ],
    reviews: [
      {
        user: "Wonder Seeker",
        comment: "There is nowhere else like this on Earth. Utterly magical.",
        stars: 5
      },
      {
        user: "Adventure Lover",
        comment: "Wear kneepads and get ready to climb!",
        stars: 5
      }
    ],
    website: "https://www.citymuseum.org/",
    images: ["/images/businesses/023-city-museum.jpg"]
  },
  {
    id: "024",
    name: "STL Style House",
    category: "Retail",
    description: "Quirky apparel and accessories celebrating St. Louis city pride.",
    address: "3159 Cherokee St, St. Louis, MO 63118",
    rating: 4.9,
    products: [
      { name: "STL T-Shirts", images: ["/images/products/024-tshirts-1.jpg", "/images/products/024-tshirts-2.jpg", "/images/products/024-tshirts-3.jpg"], discount: { type: "percentage", value: 20, label: "Local Pride" }, price: "$24.99", originalPrice: "$31.24" },
      { name: "Neighborhood Maps", images: ["/images/products/024-maps-1.jpg", "/images/products/024-maps-2.jpg", "/images/products/024-maps-3.jpg"], discount: { type: "sale", label: "Collectible" } },
      { name: "Stickers", images: ["/images/products/024-stickers-1.jpg", "/images/products/024-stickers-2.jpg", "/images/products/024-stickers-3.jpg"] }
    ],
    services: [
      { name: "Custom Design Orders", images: ["/images/services/024-custom-1.jpg", "/images/services/024-custom-2.jpg", "/images/services/024-custom-3.jpg"], discount: { type: "special", label: "Made to Order" } }
    ],
    reviews: [
      {
        user: "Local Pride Advocate",
        comment: "The best place to buy local pride gear.",
        stars: 5
      },
      {
        user: "Funny Person",
        comment: "Designs are clever and the staff is hilarious.",
        stars: 5
      }
    ],
    website: "https://stl-style.com/",
    images: ["/images/businesses/024-stl-style-house.jpg"]
  },
  {
    id: "025",
    name: "Pappy's Smokehouse",
    category: "Food",
    description: "Nationally recognized Memphis-style BBQ joint famous for dry-rubbed ribs.",
    address: "3106 Olive St, St. Louis, MO 63103",
    rating: 4.8,
    products: [
      { name: "Full Slab Ribs", images: ["/images/products/025-ribs-1.jpg", "/images/products/025-ribs-2.jpg", "/images/products/025-ribs-3.jpg"], discount: { type: "sale", label: "Award Winner" } },
      { name: "Pulled Pork", images: ["/images/products/025-pork-1.jpg", "/images/products/025-pork-2.jpg", "/images/products/025-pork-3.jpg"], discount: { type: "percentage", value: 10, label: "Combo Deal" }, price: "$12.99", originalPrice: "$14.43" },
      { name: "Sweet Potato Fries", images: ["/images/products/025-fries-1.jpg", "/images/products/025-fries-2.jpg", "/images/products/025-fries-3.jpg"] }
    ],
    services: [
      { name: "Catering", images: ["/images/services/025-catering-1.jpg", "/images/services/025-catering-2.jpg", "/images/services/025-catering-3.jpg"], discount: { type: "percentage", value: 15, label: "Large Orders" } },
      { name: "Takeout", images: ["/images/services/025-takeout-1.jpg", "/images/services/025-takeout-2.jpg", "/images/services/025-takeout-3.jpg"], discount: { type: "special", label: "Call Ahead" } }
    ],
    reviews: [
      {
        user: "Rib Enthusiast",
        comment: "The line is long but moves fast. Best ribs I've ever had.",
        stars: 5
      },
      {
        user: "Early Bird",
        comment: "Get there early before they sell out!",
        stars: 5
      }
    ],
    website: "https://www.pappyssmokehouse.com/",
    images: ["/images/businesses/025-pappys-smokehouse.jpg"]
  },
  {
    id: "026",
    name: "Venice Cafe",
    category: "Entertainment",
    description: "Vibrant, mosaic-covered bar featuring live music and eclectic art.",
    address: "1903 Pestalozzi St, St. Louis, MO 63118",
    rating: 4.7,
    products: [
      { name: "Live Bands", images: ["/images/products/026-bands-1.jpg", "/images/products/026-bands-2.jpg", "/images/products/026-bands-3.jpg"], discount: { type: "special", label: "Nightly Shows" } },
      { name: "Cash Bar", images: ["/images/products/026-bar-1.jpg", "/images/products/026-bar-2.jpg", "/images/products/026-bar-3.jpg"], discount: { type: "percentage", value: 10, label: "Happy Hour" } },
      { name: "Outdoor Patio", images: ["/images/products/026-patio-1.jpg", "/images/products/026-patio-2.jpg", "/images/products/026-patio-3.jpg"] }
    ],
    services: [
      { name: "Live Music Events", images: ["/images/services/026-music-1.jpg", "/images/services/026-music-2.jpg", "/images/services/026-music-3.jpg"], discount: { type: "sale", label: "Weekly Lineup" } },
      { name: "Private Rentals", images: ["/images/services/026-rentals-1.jpg", "/images/services/026-rentals-2.jpg", "/images/services/026-rentals-3.jpg"], discount: { type: "percentage", value: 15, label: "Event Special" } }
    ],
    reviews: [
      {
        user: "Art Lover",
        comment: "Visually overwhelming in the best way possible.",
        stars: 5
      },
      {
        user: "Music Fan",
        comment: "Great reggae night and a truly unique STL staple.",
        stars: 5
      }
    ],
    website: "http://www.thevenicecafe.com/",
    images: ["/images/businesses/026-venice-cafe.jpg"]
  },
  {
    id: "027",
    name: "Gooey Louie",
    category: "Food",
    description: "Bakery dedicated exclusively to St. Louis' signature Gooey Butter Cake.",
    address: "6483 Chippewa St, St. Louis, MO 63109",
    rating: 4.9,
    products: [
      { name: "Classic Gooey Butter Cake", images: ["/images/products/027-classic-1.jpg", "/images/products/027-classic-2.jpg", "/images/products/027-classic-3.jpg"], discount: { type: "sale", label: "STL Signature" } },
      { name: "Chocolate Butter Cake", images: ["/images/products/027-chocolate-1.jpg", "/images/products/027-chocolate-2.jpg", "/images/products/027-chocolate-3.jpg"], discount: { type: "percentage", value: 15, label: "Bundle Deal" }, price: "$18.99", originalPrice: "$22.34" }
    ],
    services: [
      { name: "Custom Cake Orders", images: ["/images/services/027-custom-1.jpg", "/images/services/027-custom-2.jpg", "/images/services/027-custom-3.jpg"], discount: { type: "special", label: "Personalized" } },
      { name: "Dessert Delivery", images: ["/images/services/027-delivery-1.jpg", "/images/services/027-delivery-2.jpg", "/images/services/027-delivery-3.jpg"], discount: { type: "percentage", value: 10, label: "Free Delivery" } }
    ],
    reviews: [
      {
        user: "STL Cake Purist",
        comment: "If you want the authentic STL cake, this is the only place.",
        stars: 5
      },
      {
        user: "Dessert Lover",
        comment: "So rich, so perfect.",
        stars: 5
      }
    ],
    website: "https://www.gooeylouiecake.com/",
    images: ["/images/businesses/027-gooey-louie.jpg"]
  },
  {
    id: "028",
    name: "Tower Grove Barber Shop",
    category: "Services",
    description: "Classic, community-focused barbershop offering traditional cuts and shaves.",
    address: "3163 Morgan Ford Rd, St. Louis, MO 63110",
    rating: 4.8,
    products: [
      { name: "Men's Haircuts", images: ["/images/products/028-haircuts-1.jpg", "/images/products/028-haircuts-2.jpg", "/images/products/028-haircuts-3.jpg"], discount: { type: "percentage", value: 10, label: "First Visit" }, price: "$22.50", originalPrice: "$25.00" },
      { name: "Hot Lather Shaves", images: ["/images/products/028-shaves-1.jpg", "/images/products/028-shaves-2.jpg", "/images/products/028-shaves-3.jpg"], discount: { type: "sale", label: "Classic Service" } },
      { name: "Beard Trims", images: ["/images/products/028-beard-1.jpg", "/images/products/028-beard-2.jpg", "/images/products/028-beard-3.jpg"] }
    ],
    services: [
      { name: "Traditional Cuts", images: ["/images/services/028-cuts-1.jpg", "/images/services/028-cuts-2.jpg", "/images/services/028-cuts-3.jpg"], discount: { type: "special", label: "Skilled Barbers" } },
      { name: "Shaving Services", images: ["/images/services/028-shaving-1.jpg", "/images/services/028-shaving-2.jpg", "/images/services/028-shaving-3.jpg"], discount: { type: "percentage", value: 15, label: "Combo Deal" } }
    ],
    reviews: [
      {
        user: "Haircut Enthusiast",
        comment: "Old school feel with highly skilled barbers.",
        stars: 5
      },
      {
        user: "Regular Client",
        comment: "Great conversation and a flawless fade.",
        stars: 5
      }
    ],
    website: "Tel: (314) 771-3311",
    images: ["/images/businesses/028-tower-grove-barber.jpg"]
  },
  {
    id: "029",
    name: "Retro 101/Cherry Bomb Vintage",
    category: "Retail",
    description: "Highly curated vintage clothing and mid-century modern furniture store.",
    address: "3206 Cherokee St, St. Louis, MO 63118",
    rating: 4.7,
    products: [
      { name: "Vintage Dresses", images: ["/images/products/029-dresses-1.jpg", "/images/products/029-dresses-2.jpg", "/images/products/029-dresses-3.jpg"], discount: { type: "percentage", value: 25, label: "Rare Find" } },
      { name: "Mid-Century Decor", images: ["/images/products/029-decor-1.jpg", "/images/products/029-decor-2.jpg", "/images/products/029-decor-3.jpg"], discount: { type: "sale", label: "Statement Pieces" } },
      { name: "Retro Jewelry", images: ["/images/products/029-jewelry-1.jpg", "/images/products/029-jewelry-2.jpg", "/images/products/029-jewelry-3.jpg"] }
    ],
    services: [
      { name: "Vintage Appraisals", images: ["/images/services/029-appraisals-1.jpg", "/images/services/029-appraisals-2.jpg", "/images/services/029-appraisals-3.jpg"], discount: { type: "special", label: "Expert Review" } },
      { name: "Consignment", images: ["/images/services/029-consign-1.jpg", "/images/services/029-consign-2.jpg", "/images/services/029-consign-3.jpg"], discount: { type: "percentage", value: 10, label: "Seller Bonus" } }
    ],
    reviews: [
      {
        user: "Vintage Collector",
        comment: "Beautifully organized vintage. Not dusty or cluttered at all.",
        stars: 5
      },
      {
        user: "Fashion Finder",
        comment: "Found my favorite 70s jacket here.",
        stars: 5
      }
    ],
    website: "Tel: (314) 773-6800",
    images: ["/images/businesses/029-retro-101.jpg"]
  },
  {
    id: "030",
    name: "The Magic House",
    category: "Entertainment",
    description: "Highly interactive children's museum in a sprawling Victorian mansion.",
    address: "516 S Kirkwood Rd, St. Louis, MO 63122",
    rating: 4.8,
    products: [
      { name: "Museum Admission", images: ["/images/products/030-admission-1.jpg", "/images/products/030-admission-2.jpg", "/images/products/030-admission-3.jpg"], discount: { type: "percentage", value: 20, label: "Family Pass" }, price: "$12.00", originalPrice: "$15.00" },
      { name: "Educational Camps", images: ["/images/products/030-camps-1.jpg", "/images/products/030-camps-2.jpg", "/images/products/030-camps-3.jpg"], discount: { type: "sale", label: "Early Signup" } },
      { name: "Private Parties", images: ["/images/products/030-parties-1.jpg", "/images/products/030-parties-2.jpg", "/images/products/030-parties-3.jpg"] }
    ],
    services: [
      { name: "Educational Tours", images: ["/images/services/030-tours-1.jpg", "/images/services/030-tours-2.jpg", "/images/services/030-tours-3.jpg"], discount: { type: "percentage", value: 15, label: "School Groups" } },
      { name: "Summer Camps", images: ["/images/services/030-summer-1.jpg", "/images/services/030-summer-2.jpg", "/images/services/030-summer-3.jpg"], discount: { type: "special", label: "Full Day Fun" } }
    ],
    reviews: [
      {
        user: "Parent",
        comment: "Kids can spend all day here and not get bored.",
        stars: 5
      },
      {
        user: "Childhood Memory Holder",
        comment: "The static electricity ball is a classic memory.",
        stars: 5
      }
    ],
    website: "https://www.magichouse.org/",
    images: ["/images/businesses/030-magic-house.jpg"]
  },
  {
    id: "031",
    name: "Cherokee Street Antiques",
    category: "Retail",
    description: "Multi-dealer antique mall specializing in architectural salvage.",
    address: "1952 Cherokee St, St. Louis, MO 63118",
    rating: 4.6,
    products: [
      { name: "Stained Glass", images: ["/images/products/031-glass-1.jpg", "/images/products/031-glass-2.jpg", "/images/products/031-glass-3.jpg"], discount: { type: "sale", label: "Historic Pieces" } },
      { name: "Antique Doorknobs", images: ["/images/products/031-doorknobs-1.jpg", "/images/products/031-doorknobs-2.jpg", "/images/products/031-doorknobs-3.jpg"], discount: { type: "percentage", value: 15, label: "Bulk Buy" } },
      { name: "Vintage Furniture", images: ["/images/products/031-furniture-1.jpg", "/images/products/031-furniture-2.jpg", "/images/products/031-furniture-3.jpg"] }
    ],
    services: [
      { name: "Consignment", images: ["/images/services/031-consign-1.jpg", "/images/services/031-consign-2.jpg", "/images/services/031-consign-3.jpg"], discount: { type: "special", label: "Fair Pricing" } },
      { name: "Estate Sales", images: ["/images/services/031-estate-1.jpg", "/images/services/031-estate-2.jpg", "/images/services/031-estate-3.jpg"], discount: { type: "percentage", value: 10, label: "Full Service" } }
    ],
    reviews: [
      {
        user: "Home Renovator",
        comment: "A treasure hunt for historic home renovators.",
        stars: 5
      },
      {
        user: "Antique Shopper",
        comment: "Prices are fair and inventory changes daily.",
        stars: 5
      }
    ],
    website: "Tel: (314) 772-1436",
    images: ["/images/businesses/031-cherokee-antiques.jpg"]
  },
  {
    id: "032",
    name: "Ted Drewes Frozen Custard",
    category: "Food",
    description: "Historic Route 66 stand serving legendary \"concrete\" custard shakes.",
    address: "6726 Chippewa St, St. Louis, MO 63109",
    rating: 5.0,
    products: [
      { name: "The \"Fox Treat\" Concrete", images: ["/images/products/032-fox-1.jpg", "/images/products/032-fox-2.jpg", "/images/products/032-fox-3.jpg"], discount: { type: "sale", label: "Fan Favorite" } },
      { name: "Terramizzou", images: ["/images/products/032-terra-1.jpg", "/images/products/032-terra-2.jpg", "/images/products/032-terra-3.jpg"], discount: { type: "percentage", value: 10, label: "Classic Choice" }, price: "$5.49", originalPrice: "$6.10" },
      { name: "Sundaes", images: ["/images/products/032-sundaes-1.jpg", "/images/products/032-sundaes-2.jpg", "/images/products/032-sundaes-3.jpg"] }
    ],
    services: [
      { name: "Frozen Custard", images: ["/images/services/032-custard-1.jpg", "/images/services/032-custard-2.jpg", "/images/services/032-custard-3.jpg"], discount: { type: "special", label: "STL Icon" } },
      { name: "Outdoor Seating", images: ["/images/services/032-seating-1.jpg", "/images/services/032-seating-2.jpg", "/images/services/032-seating-3.jpg"] }
    ],
    reviews: [
      {
        user: "STL Icon Visitor",
        comment: "An absolute St. Louis necessity.",
        stars: 5
      },
      {
        user: "Custard Devotee",
        comment: "The line wraps around the block but it's worth every second.",
        stars: 5
      }
    ],
    website: "https://teddrewes.com/",
    images: ["/images/businesses/032-ted-drewes.jpg"]
  },
  {
    id: "033",
    name: "Mane & Tease Salon",
    category: "Services",
    description: "Trendy, inclusive hair salon specializing in vivid colors and modern cuts.",
    address: "3200 S Grand Blvd, St. Louis, MO 63110",
    rating: 4.8,
    products: [
      { name: "Balayage", images: ["/images/products/033-balayage-1.jpg", "/images/products/033-balayage-2.jpg", "/images/products/033-balayage-3.jpg"], discount: { type: "percentage", value: 20, label: "New Client" }, price: "$149.99", originalPrice: "$187.49" },
      { name: "Vivid Color Dye", images: ["/images/products/033-vivid-1.jpg", "/images/products/033-vivid-2.jpg", "/images/products/033-vivid-3.jpg"], discount: { type: "sale", label: "Color Expert" } },
      { name: "Blowouts", images: ["/images/products/033-blowouts-1.jpg", "/images/products/033-blowouts-2.jpg", "/images/products/033-blowouts-3.jpg"] }
    ],
    services: [
      { name: "Hair Coloring", images: ["/images/services/033-coloring-1.jpg", "/images/services/033-coloring-2.jpg", "/images/services/033-coloring-3.jpg"], discount: { type: "percentage", value: 15, label: "Touch-up Deal" } },
      { name: "Styling", images: ["/images/services/033-styling-1.jpg", "/images/services/033-styling-2.jpg", "/images/services/033-styling-3.jpg"], discount: { type: "special", label: "Event Ready" } },
      { name: "Cuts", images: ["/images/services/033-cuts-1.jpg", "/images/services/033-cuts-2.jpg", "/images/services/033-cuts-3.jpg"] }
    ],
    reviews: [
      {
        user: "Color Enthusiast",
        comment: "They made my neon pink hair dreams come true!",
        stars: 5
      },
      {
        user: "Inclusive Salon Lover",
        comment: "Very welcoming environment and incredibly talented stylists.",
        stars: 5
      }
    ],
    website: "Tel: (314) 555-0188",
    images: ["/images/businesses/033-mane-tease.jpg"]
  },
  {
    id: "034",
    name: "STL Rent A Box",
    category: "Services",
    description: "Eco-friendly moving service providing reusable plastic moving crates.",
    address: "2200 Gravois Ave, St. Louis, MO 63104",
    rating: 4.9,
    products: [
      { name: "Box Rentals", images: ["/images/products/034-boxes-1.jpg", "/images/products/034-boxes-2.jpg", "/images/products/034-boxes-3.jpg"], discount: { type: "percentage", value: 15, label: "Weekly Rate" }, price: "$49.99", originalPrice: "$58.82" },
      { name: "Moving Dollies", images: ["/images/products/034-dollies-1.jpg", "/images/products/034-dollies-2.jpg", "/images/products/034-dollies-3.jpg"], discount: { type: "sale", label: "Add-on Deal" } },
      { name: "Wardrobe Boxes", images: ["/images/products/034-wardrobe-1.jpg", "/images/products/034-wardrobe-2.jpg", "/images/products/034-wardrobe-3.jpg"] }
    ],
    services: [
      { name: "Moving Services", images: ["/images/services/034-moving-1.jpg", "/images/services/034-moving-2.jpg", "/images/services/034-moving-3.jpg"], discount: { type: "percentage", value: 10, label: "Full Service" } },
      { name: "Delivery", images: ["/images/services/034-delivery-1.jpg", "/images/services/034-delivery-2.jpg", "/images/services/034-delivery-3.jpg"], discount: { type: "special", label: "Same Day" } },
      { name: "Pickup", images: ["/images/services/034-pickup-1.jpg", "/images/services/034-pickup-2.jpg", "/images/services/034-pickup-3.jpg"] }
    ],
    reviews: [
      {
        user: "Eco-Conscious Mover",
        comment: "Made moving so much easier and greener. No cardboard breakdown!",
        stars: 5
      },
      {
        user: "Fast Shipper",
        comment: "Prompt delivery and pickup.",
        stars: 5
      }
    ],
    website: "https://stlrentabox.com/",
    images: ["/images/businesses/034-stl-rent-box.jpg"]
  },
  {
    id: "035",
    name: "Southside Alchemy",
    category: "Services",
    description: "Local mixology company providing award-winning bloody mary mixes and cocktail classes.",
    address: "2005 S Bingham St, St. Louis, MO 63104",
    rating: 4.9,
    products: [
      { name: "Sweat & Tears Bloody Mary Mix", images: ["/images/products/035-bloody-1.jpg", "/images/products/035-bloody-2.jpg", "/images/products/035-bloody-3.jpg"], discount: { type: "percentage", value: 20, label: "Best Seller" }, price: "$12.99", originalPrice: "$16.24" },
      { name: "Private Mixology Classes", images: ["/images/products/035-class-1.jpg", "/images/products/035-class-2.jpg", "/images/products/035-class-3.jpg"], discount: { type: "sale", label: "Book Now" } }
    ],
    services: [
      { name: "Cocktail Classes", images: ["/images/services/035-cocktail-1.jpg", "/images/services/035-cocktail-2.jpg", "/images/services/035-cocktail-3.jpg"], discount: { type: "percentage", value: 15, label: "Group Rate" } },
      { name: "Custom Mixes", images: ["/images/services/035-custom-1.jpg", "/images/services/035-custom-2.jpg", "/images/services/035-custom-3.jpg"], discount: { type: "special", label: "Personalized" } },
      { name: "Corporate Events", images: ["/images/services/035-corporate-1.jpg", "/images/services/035-corporate-2.jpg", "/images/services/035-corporate-3.jpg"] }
    ],
    reviews: [
      {
        user: "Bloody Mary Connoisseur",
        comment: "The best bloody mary mix I've ever bought.",
        stars: 5
      },
      {
        user: "Corporate Event Planner",
        comment: "Their cocktail class was the highlight of our corporate retreat.",
        stars: 5
      }
    ],
    website: "https://www.southsidealchemy.com/",
    images: ["/images/businesses/035-southside-alchemy.jpg"]
  }
]

/**
 * A smaller category list used by UI surfaces that only need the core discovery
 * groups instead of the full category taxonomy.
 */
export const categories: Category[] = ["Food", "Retail", "Services", "Entertainment"]
