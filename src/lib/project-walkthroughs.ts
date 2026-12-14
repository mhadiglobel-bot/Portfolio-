export type Walkthrough = {
  id: string;
  label: string;
  title: string;
  purpose: string;
  path: string;
  details: readonly [string, string];
};

export const projectWalkthroughs: Record<string, Walkthrough[]> = {
  AU: [
    {
      id: "audixo-studio", label: "Workspace", title: "One workspace for the whole edit", path: "/editor",
      purpose: "The editor keeps the waveform, playback controls and editing tools together, so creators can audition changes without leaving the track.",
      details: ["Import audio from your device", "Preview changes against the source"],
    },
    {
      id: "audixo-recorder", label: "Capture", title: "Record directly in the browser", path: "/tools/recorder",
      purpose: "The recorder turns microphone input into an editable take. It keeps capture controls and playback close together so you can check a recording before the next edit.",
      details: ["Capture with a device microphone", "Play back the take after recording"],
    },
    {
      id: "audixo-stems", label: "Separation", title: "Work with individual stems", path: "/tools/vocals",
      purpose: "The separation tool splits a track into vocals, drums, bass and other layers. Separate previews make it easier to find the part you want to use.",
      details: ["Extract up to five layers from a track", "Preview each output independently"],
    },
    {
      id: "audixo-echo", label: "Effects", title: "Shape the sound by ear", path: "/tools/echo",
      purpose: "The echo editor exposes the timing and intensity of repeated audio. A playback preview lets the creator hear what each adjustment actually changes.",
      details: ["Adjust delay, feedback and mix", "Audition the effect before export"],
    },
    {
      id: "audixo-motion", label: "Spatial audio", title: "Give a track stereo movement", path: "/tools/spatial-motion",
      purpose: "Spatial motion changes where the sound appears to sit in the stereo field. Headphone playback makes the movement easier to check.",
      details: ["Choose an 8D or 16D motion mode", "Preview with headphones"],
    },
    {
      id: "audixo-library", label: "Library", title: "Pick up a finished mix again", path: "/library",
      purpose: "The local library lets creators return to recent mixes in the same browser. It groups playback, reopening and download around the saved result.",
      details: ["Find a recent mix in the local library", "Reopen or download the result"],
    },
  ],
  RB: [
    {
      id: "rank-explore", label: "Discovery", title: "Make the first search count", path: "/explore",
      purpose: "Explore brings search and filters into a single view, letting visitors go from a broad need to a shorter list of businesses.",
      details: ["Search by service or business name", "Refine results with filters"],
    },
    {
      id: "rank-categories", label: "Categories", title: "Find a service without a business name", path: "/categories",
      purpose: "Category-led navigation gives visitors a starting point when they know what they need but have no specific company in mind.",
      details: ["Browse the directory by industry", "Open an industry to compare its listings"],
    },
    {
      id: "rank-countries", label: "Locations", title: "Start with the right location", path: "/countries",
      purpose: "The country directory gives local discovery a geographic entry point before visitors sort through individual business profiles.",
      details: ["Select a market from the directory", "Explore businesses associated with that market"],
    },
    {
      id: "rank-listing", label: "Profiles", title: "Turn search results into useful profiles", path: "/b/aldenrovell",
      purpose: "A listing brings the business description, service information and contact options together so a visitor can decide what to do next.",
      details: ["Review the business and what it offers", "Follow its website or contact option when available"],
    },
    {
      id: "rank-guidance", label: "Publishing", title: "Explain the path to a listing", path: "/how-it-works",
      purpose: "The publishing guide explains how owners create a profile and how visitors find it. Owners can understand the steps before signing in.",
      details: ["Review the listing workflow", "See how business profiles fit into discovery"],
    },
    {
      id: "rank-pricing", label: "Plans", title: "Make listing options comparable", path: "/pricing",
      purpose: "The pricing page places plan inclusions side by side so business owners can compare what each listing option covers.",
      details: ["Review the plan inclusions", "Choose an option before creating a profile"],
    },
  ],
  AR: [
    {
      id: "alden-shop", label: "Catalogue", title: "Make a varied catalogue easy to browse", path: "/shop",
      purpose: "The storefront gives shoppers a clear way into a catalogue that spans jewellery, footwear, watches and other lifestyle products.",
      details: ["View the full catalogue", "Narrow products by collection"],
    },
    {
      id: "alden-jewellery", label: "Jewellery", title: "Let product photography lead", path: "/shop?category=Jewellery",
      purpose: "The jewellery collection groups small, detail-heavy products into a repeatable layout so shoppers can compare pieces before opening a listing.",
      details: ["Browse rings, earrings and necklaces", "Open an item for its photos, price and details"],
    },
    {
      id: "alden-footwear", label: "Footwear", title: "From a collection to a specific design", path: "/shop?category=Footwear",
      purpose: "The footwear view narrows the storefront to a single category while keeping the same browsing pattern as the rest of the shop.",
      details: ["Compare footwear designs in one view", "Review the available options on the item page"],
    },
    {
      id: "alden-watches", label: "Watches", title: "Keep comparisons easy to scan", path: "/shop?category=Men%27s%20Watches",
      purpose: "Watch listings use a consistent product layout so shoppers can move between models and find details in familiar places.",
      details: ["Open the watch collection directly", "Compare items and inspect a product listing"],
    },
    {
      id: "alden-item", label: "Product details", title: "Put purchase details in one view", path: "/product/multi-head-massage-gun",
      purpose: "The product page brings the gallery, description, price and purchase controls together around one decision.",
      details: ["Browse product images and specifications", "Review applicable options before adding an item"],
    },
    {
      id: "alden-cart", label: "Cart", title: "Give shoppers a final review", path: "/cart",
      purpose: "The cart keeps selected items and quantities together so a shopper can review their order before moving to checkout.",
      details: ["Verify the selected products", "Review quantities before checkout"],
    },
  ],
  MI: [
    {
      id: "mirfaq-transport", label: "Transport", title: "Start with the journey you need", path: "/transport",
      purpose: "The transport catalogue groups airport transfers, intercity trips, hotel transfers and Ziyarat by the kind of travel visitors are planning.",
      details: ["Choose a transport service or route", "Review the route before opening booking"],
    },
    {
      id: "mirfaq-booking", label: "Booking", title: "Compare the route, vehicle and price", path: "/book?type=transport&vehicle=Car",
      purpose: "The booking flow brings route selection, vehicle capacity and the displayed SAR total together before travellers share their trip details.",
      details: ["Choose a route and suitable vehicle", "Check pricing before submitting details"],
    },
    {
      id: "mirfaq-packages", label: "Packages", title: "Compare itineraries before enquiring", path: "/umrah-packages",
      purpose: "The package view gives travellers a place to compare departure options and stay lengths before checking availability.",
      details: ["Explore available or sample itineraries", "Review departure and stay information"],
    },
    {
      id: "mirfaq-designer", label: "Journey designer", title: "Plan around your group’s needs", path: "/umrah-designer",
      purpose: "The journey designer turns travel dates, group preferences and service choices into a more specific starting point for a quote.",
      details: ["Set dates, accommodation and transport preferences", "Review the plan before enquiring"],
    },
    {
      id: "mirfaq-partners", label: "Agency partnerships", title: "Give travel agencies a dedicated path", path: "/partners",
      purpose: "The partner area explains where agencies can learn about transport services for their travellers and how to begin registration.",
      details: ["Review services available to agencies", "Find the partner registration path"],
    },
    {
      id: "mirfaq-portal", label: "Partner workspace", title: "Keep agency bookings in one place", path: "/partners/portal",
      purpose: "The protected partner portal gives approved agencies access to their bookings, trips and vouchers.",
      details: ["Enter through Partner Access", "Manage existing trip records after signing in"],
    },
  ],
};
