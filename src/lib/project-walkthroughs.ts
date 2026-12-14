export type Walkthrough = {
  id: string;
  title: string;
  purpose: string;
  path: string;
  steps: string[];
};
type Chapter = { label: string; scenes: Walkthrough[] };
const scene = (id: string, title: string, purpose: string, path: string, ...steps: string[]): Walkthrough =>
  ({ id, title, purpose, path, steps });
const chapter = (label: string, ...scenes: Walkthrough[]): Chapter => ({ label, scenes });

export const projectWalkthroughs: Record<string, Chapter[]> = {
  AU: [
    chapter("Studio", scene("audixo-studio", "Open the audio studio", "Edit and preview a track in one browser workspace.", "/editor",
      "Open Studio and choose a local audio file.", "Use the playback controls to hear the source and review an edit before exporting.")),
    chapter("Record & trim",
      scene("audixo-recorder", "Record audio", "Capture a new recording from your microphone.", "/tools/recorder",
        "Allow microphone access when prompted.", "Start recording, stop when done and preview the take."),
      scene("audixo-trim", "Trim an audio clip", "Isolate the exact part of a recording you need.", "/tools/trim-audio",
        "Open a local audio file.", "Set the start and end points, then preview and save the selected range.")),
    chapter("Separate stems", scene("audixo-stems", "Separate vocals and instruments", "Separate a track into vocals, music, drums, bass and other instruments.", "/tools/vocals",
      "Choose the source track.", "Choose Extract five layers, then preview the outputs individually.")),
    chapter("Effects",
      scene("audixo-echo", "Add echo and delay", "Adjust the timing and level of repeated audio.", "/tools/echo",
        "Import a track.", "Adjust the delay, feedback and mix, then listen to the result."),
      scene("audixo-reverb", "Slow down a track with reverb", "Change the pace and give the track a longer tail.", "/tools/slowed-reverb",
        "Open the audio you want to change.", "Adjust speed and reverb, then preview the result.")),
    chapter("Pitch & space",
      scene("audixo-pitch", "Shift the pitch", "Move a track higher or lower to suit a voice or instrument.", "/tools/pitch",
        "Open a track in the Pitch Editor.", "Choose the shift amount and compare it against the original."),
      scene("audixo-motion", "Create 8D or 16D motion", "Move the perceived sound around the listener in stereo.", "/tools/spatial-motion",
        "Load a track and pick the spatial motion mode.", "Use headphones when you preview the movement.")),
    chapter("Lyrics & video",
      scene("audixo-lyrics", "Make a lyrics video", "Create a video that pairs an audio track with timed words.", "/tools/lyrics-video-maker",
        "Add your audio and lyrics.", "Review the timing and preview the composition before export."),
      scene("audixo-download", "Use the social video downloader", "Save a supported video that you have permission to download.", "/tools/social-video-downloader",
        "Paste a supported video link.", "Review the available formats and choose the output you need.")),
    chapter("Library", scene("audixo-library", "Reopen a saved mix", "The local library keeps recent finished mixes in the current browser.", "/library",
      "Find a saved mix on the local sound shelf.", "Preview, reopen or download it again.")),
  ],
  RB: [
    chapter("Explore", scene("rank-explore", "Search the business directory", "Find businesses by service, keyword or location.", "/explore",
      "Start with a service name or a business.", "Review the matching listings and narrow the results with filters.")),
    chapter("Categories", scene("rank-categories", "Browse by category", "Explore a business sector even when you have no specific name in mind.", "/categories",
      "Choose an industry that fits what you need.", "Open its results and compare relevant listings.")),
    chapter("Countries", scene("rank-countries", "Explore a location", "Start from a country directory to find locally relevant businesses.", "/countries",
      "Select a country from the directory.", "Browse the businesses associated with that location.")),
    chapter("Listings", scene("rank-listing", "Read a business profile", "Check what a business offers and how to reach it.", "/b/aldenrovell",
      "Open a result from Explore.", "Review its details and use the listed website or contact option if available.")),
    chapter("How it works", scene("rank-guidance", "See how listings work", "Learn how people find businesses and what owners need to publish a listing.", "/how-it-works",
      "Open the platform’s guide.", "Review the listing flow before starting your profile.")),
    chapter("Pricing", scene("rank-pricing", "Compare listing options", "Check which features are included in the available plans.", "/pricing",
      "Review the displayed plans and inclusions.", "Choose a plan that suits the listing you want to publish.")),
    chapter("Account", scene("rank-login", "Start a business profile", "The sign-in page is the entry point for creating and managing a listing.", "/login",
      "Sign in using the options provided on the page.", "Open the dashboard to manage your business profile.")),
  ],
  AR: [
    chapter("Shop", scene("alden-shop", "Browse the full shop", "Explore the storefront across collections and product types.", "/shop",
      "Open the catalogue.", "Use the available categories to narrow the items shown.")),
    chapter("Jewellery", scene("alden-jewellery", "Explore jewellery", "Compare rings, earrings, necklaces and other pieces in the jewellery collection.", "/shop?category=Jewellery",
      "Open Jewellery from the category menu.", "Select a piece to see its photos, details and price.")),
    chapter("Footwear", scene("alden-footwear", "Explore footwear", "Browse the footwear catalogue before checking an individual listing.", "/shop?category=Footwear",
      "Open Footwear from the collection grid.", "Choose a design and check its available options.")),
    chapter("Watches", scene("alden-watches", "Explore watches", "Browse watch listings from the storefront’s watch collection.", "/shop?category=Men%27s%20Watches",
      "Choose a watch collection.", "Open an item and review the information shown on its product page.")),
    chapter("Clothing", scene("alden-clothing", "Explore clothing", "See the T-shirt collection and compare styles before selecting one.", "/shop?category=Men%27s%20T-Shirts",
      "Navigate to the T-shirt collection.", "Open an item to check sizing and options when available.")),
    chapter("Product", scene("alden-item", "Review a product page", "See the product gallery, price and purchase options together.", "/product/multi-head-massage-gun",
      "Browse the product images.", "Read the description and choose any applicable product option.")),
    chapter("Cart", scene("alden-cart", "Review the shopping cart", "Check selected items before moving to checkout.", "/cart",
      "Add an item from its product page.", "Open the cart to review your selection and quantities before checkout.")),
  ],
  MI: [
    chapter("Route finder", scene("mirfaq-transport", "Find a transport route", "Browse airport, city-to-city, hotel and Ziyarat transport options.", "/transport",
      "Open Transport and choose a service or route.", "Review the route before moving to the booking form.")),
    chapter("Book transport", scene("mirfaq-booking", "Choose a route and vehicle", "Compare capacity and pricing before submitting a transport booking.", "/book?type=transport&vehicle=Car",
      "Choose a route or Ziyarat trip and review the vehicle options.", "Check the displayed SAR total and provide trip details only when ready to book.")),
    chapter("Packages", scene("mirfaq-packages", "Compare Umrah itineraries", "Review sample or available journey plans, stay lengths and departure options.", "/umrah-packages",
      "Filter by departure, dates or stay length.", "Open an itinerary and confirm availability with Mirfaq.")),
    chapter("Journey designer", scene("mirfaq-designer", "Design a custom journey", "Describe the accommodation and transport that fit your group.", "/umrah-designer",
      "Choose your travel dates, group and preferences.", "Review the plan before requesting a quote.")),
    chapter("Partners", scene("mirfaq-partners", "Explore agency partnerships", "See how agencies work with Mirfaq on transport for their clients.", "/partners",
      "Open the agency partnership path.", "Review the registration process and available partner services.")),
    chapter("Partner portal", scene("mirfaq-portal", "Access the partner portal", "Approved partners can manage trips and vouchers from their accounts.", "/partners/portal",
      "Open Partner Access and sign in with an approved account.", "Use the account to review bookings, trips and available records.")),
    chapter("Travel help", scene("mirfaq-faq", "Check the travel FAQ", "Find information on pricing, vehicle capacities, pickup and vouchers.", "/faq",
      "Open the topic that matches your trip.", "Review the details before submitting your booking.")),
  ],
};
