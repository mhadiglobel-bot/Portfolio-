type ProjectStory = {
  headings: [purpose: string, build: string, workflow: string, value: string];
  purpose: string;
  build: string;
  workflow: string[];
  value: string;
};

export const projectStories: Record<string, ProjectStory> = {
  AU: {
    headings: ["Everyday edits, in the browser", "An audio studio in one workspace", "From recording to export", "A shorter path to a finished clip"],
    purpose: "Put everyday audio edits within reach of anyone with a browser, including creators who only need to clean up a recording or prepare a short clip.",
    build: "The studio brings recording, trimming, vocal and instrumental separation, and effects into one editing interface.",
    workflow: ["Record or import a track", "Trim the clip or isolate vocals and instruments", "Apply effects and export the result"],
    value: "A creator can go from recording to a shareable clip without installing an editor or moving the file between separate tools.",
  },
  RB: {
    headings: ["Help businesses get discovered", "A searchable business directory", "From search to a listing", "Make local services easier to find"],
    purpose: "Give local businesses and online brands a place to be found by people who already know what kind of service they need.",
    build: "A searchable business directory with filters and listing pages, designed to move visitors from broad discovery to a specific business.",
    workflow: ["Search for a service or business", "Narrow the results with filters", "Open a listing to review the business"],
    value: "Visitors can compare relevant businesses more quickly. Businesses get a listing they can point prospective customers to.",
  },
  AR: {
    headings: ["Bring a varied catalogue together", "A mobile-first storefront", "From collection to product", "Make the catalogue easier to browse"],
    purpose: "Organize a varied retail catalogue so shoppers can move from a featured collection to a specific product, especially on a phone.",
    build: "A mobile-first storefront with category-led navigation for jewellery, footwear, watches and lifestyle essentials.",
    workflow: ["Browse a collection", "Open a product to review the details", "Continue shopping from the storefront"],
    value: "Clear category entry points make it easier to find a specific item while leaving room for shoppers to discover new collections.",
  },
  MI: {
    headings: ["Make Umrah transport easier to plan", "One place to review travel services", "From travel plans to an enquiry", "Give travellers a clear starting point"],
    purpose: "Help Umrah travellers and agencies understand the available ground transport and know where to ask for a quote or package.",
    build: "A travel services website that brings airport transfers, intercity transport and Umrah package enquiries into a single journey.",
    workflow: ["Choose a transport service", "Review the travel options", "Submit a transport or package enquiry"],
    value: "Travellers can describe the service they need before contacting the operator, giving both sides a clearer starting point.",
  },
  GZ: {
    headings: ["Keep track of outreach", "One workspace for leads and inboxes", "From contact to follow-up", "See where every lead stands"],
    purpose: "Give teams a way to see their outreach from first contact to follow-up when leads and conversations are spread across inboxes.",
    build: "An AI outreach workspace that organizes inboxes, leads and sequences in one workflow.",
    workflow: ["Organize inboxes and leads", "Set up a sequence", "Manage follow-ups from the same workspace"],
    value: "Teams can see where a lead is in the sequence and decide what to do next without switching between separate views of the work.",
  },
};
