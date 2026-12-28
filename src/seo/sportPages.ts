import type { AccessoryId, CourtType } from '../types/court';

// Content for the per-sport landing pages (e.g. /pickleball-court-designer).
// They are plain HTML written at build time by src/seo/pageHtml.ts, so search
// engines see real text without running the app. Each page links into the
// builder with ?sport=<type>, which opens it with that sport already chosen.
// The hero pictures in /public/sports are rendered from `hero` by
// scripts/render-showcase.mjs; re-run it after changing a hero design.

export interface SportFaq { q: string; a: string }

export interface SportPage {
  type: CourtType;
  slug: string;
  /** Short name used in links and buttons, e.g. "pickleball court" */
  noun: string;
  title: string;
  description: string;
  h1: string;
  intro: string[];
  /** Planning notes shown under "Planning your court" */
  tips: string[];
  faqs: SportFaq[];
  hero: { length: number; width: number; accessories: AccessoryId[]; time: 'day' | 'sunset' | 'night' };
}

export const HUB_SLUG = 'court-designs';

/**
 * Sports whose search landing page lives on the main site, which owns the
 * "<sport> court designer" keywords. Their pages here are not built; vercel.json
 * redirects the old addresses there, and links in these pages go straight to them.
 * The builder itself (/?sport=<type>) is unchanged.
 */
export const MAIN_SITE_PAGES: Partial<Record<CourtType, string>> = {
  basketball: 'https://mbsportsbuilders.com/court-designer/basketball/',
  pickleball: 'https://mbsportsbuilders.com/court-designer/pickleball/',
  tennis: 'https://mbsportsbuilders.com/court-designer/tennis/',
  'multi-sport': 'https://mbsportsbuilders.com/court-designer/multi-sport/',
};

/** Where a link to a sport's landing page should go. */
export const sportHref = (p: SportPage) => MAIN_SITE_PAGES[p.type] ?? `/${p.slug}`;

/** Landing pages this app builds and lists in its sitemap. */
export const ownSportPages = (): SportPage[] => SPORT_PAGES.filter((p) => !MAIN_SITE_PAGES[p.type]);

export const SPORT_PAGES: SportPage[] = [
  {
    type: 'basketball', slug: 'basketball-court-designer', noun: 'basketball court',
    title: 'Backyard Basketball Court Designer – Design in 3D | MB Sports Builders',
    description: 'Design your backyard or full-size basketball court in 3D. Pick the size, team colors, hoops, lighting and fencing, see it in your yard, and get a free quote.',
    h1: 'Design your basketball court in 3D',
    intro: [
      'Plan a half court for the driveway, a full court for a school or club, or anything in between. Choose a standard size or enter your own, paint the key and border in your colors, add in-ground hoops, lighting and fencing, and walk around it in 3D.',
      'When it looks right, send it to MB Sports Builders for a free quote. Your design, with its size and every option, comes with it.',
    ],
    tips: [
      'A half court (47 × 50 ft) is the most popular backyard size. A smaller 30 × 30 ft pad still fits a key and a hoop.',
      'Leave room behind the hoop and along the sidelines so players are not running into a fence or wall.',
      'Contrasting key and border colors make the lines easier to read and photograph better.',
      'Add lighting if the court will be used after work or school.',
    ],
    faqs: [
      { q: 'How big is a backyard basketball court?', a: 'A half court is usually 47 × 50 ft, and many families build smaller pads around 30 × 30 ft. A full NBA court is 94 × 50 ft. In the designer you can enter the size of your space and see which court sizes fit.' },
      { q: 'Can I use my team or school colors?', a: 'Yes. You can choose the colors of the playing surface, key, lines and border, and add a custom logo at center court.' },
      { q: 'Can I see the court in my own yard?', a: 'Yes. Upload a photo of your yard, tap the four corners where the court should go, and the designer places your court in the picture.' },
      { q: 'How do I get a price?', a: 'Finish your design and send the quote form. MB Sports Builders reviews your design and replies with a quote within 24–48 hours. There is no commitment.' },
    ],
    hero: { length: 47, width: 50, accessories: ['basketball-hoop-single', 'bench-2', 'lighting-2-pole'], time: 'sunset' },
  },
  {
    type: 'pickleball', slug: 'pickleball-court-designer', noun: 'pickleball court',
    title: 'Pickleball Court Designer – Design Your Court in 3D | MB Sports Builders',
    description: 'Design a backyard or club pickleball court in 3D. Choose the size, kitchen and court colors, nets, fencing and lighting, then get a free quote.',
    h1: 'Design your pickleball court in 3D',
    intro: [
      'Lay out a single backyard pickleball court or a court for your club or community. Pick the regulation court or the court with recommended run-off, color the kitchen and playing area, add a permanent net, fencing and lighting, and look at it from every angle in 3D.',
      'Send the finished design to MB Sports Builders for a free quote.',
    ],
    tips: [
      'The playing area is 20 × 44 ft. A total area of about 30 × 60 ft gives comfortable room around it.',
      'The non-volley zone (the kitchen) runs 7 ft from the net on each side. A different kitchen color makes it easy to see.',
      'Fencing keeps balls on the court, which matters more in a backyard than in a park.',
      'Already have a tennis or basketball court? A multi-sport layout can add pickleball lines to it.',
    ],
    faqs: [
      { q: 'What size is a pickleball court?', a: 'The playing area is 20 × 44 ft for both singles and doubles. Most builders recommend about 30 × 60 ft in total to leave room to move around the court.' },
      { q: 'What is the kitchen on a pickleball court?', a: 'The kitchen, or non-volley zone, is the 7 ft area on each side of the net. In the designer you can give it its own color.' },
      { q: 'Can I combine pickleball with basketball or tennis?', a: 'Yes. Choose the multi-sport court to overlay pickleball lines on a basketball court, or pickleball and tennis on a larger court.' },
      { q: 'How do I get a price?', a: 'Finish your design and send the quote form. MB Sports Builders replies with a quote within 24–48 hours.' },
    ],
    hero: { length: 60, width: 30, accessories: ['pickleball-net', 'chain-link-fence', 'bench-2'], time: 'day' },
  },
  {
    type: 'tennis', slug: 'tennis-court-designer', noun: 'tennis court',
    title: 'Tennis Court Designer – Plan Your Court in 3D | MB Sports Builders',
    description: 'Design a residential or club tennis court in 3D. Choose singles, doubles or a full court with run-off, colors, net, windscreen, fencing and lighting.',
    h1: 'Design your tennis court in 3D',
    intro: [
      'Plan a tennis court for your home, club or school. Start from a singles court, a doubles court or a full court with run-off space, then choose the court and border colors, a regulation net, fencing with windscreen, and lighting.',
      'Turn the 3D view at any time of day, then send the design to MB Sports Builders for a free quote.',
    ],
    tips: [
      'A doubles court is 36 × 78 ft. With standard run-off around it, a full court needs about 60 × 120 ft.',
      'Windscreen on the fence cuts wind and gives players a cleaner background to see the ball against.',
      'Cushioned surfaces are easier on the joints. Textured surfaces give more grip.',
      'Four-pole lighting gives even light across a single court.',
    ],
    faqs: [
      { q: 'How much space does a tennis court need?', a: 'The doubles court is 36 × 78 ft, but with run-off space a full court is usually about 60 × 120 ft. Enter the size of your space in the designer to check what fits.' },
      { q: 'What surface options are there?', a: 'The designer offers smooth, textured and cushioned asphalt surfaces. Each changes how the court plays and feels.' },
      { q: 'Can I add pickleball lines to a tennis court?', a: 'Yes. The multi-sport court combines tennis, basketball and pickleball lines on one surface.' },
      { q: 'How do I get a price?', a: 'Finish your design and send the quote form. MB Sports Builders replies within 24–48 hours.' },
    ],
    hero: { length: 78, width: 36, accessories: ['tennis-net', 'chain-link-fence', 'windscreen', 'lighting-4-pole'], time: 'day' },
  },
  {
    type: 'multi-sport', slug: 'multi-sport-court-designer', noun: 'multi-sport court',
    title: 'Multi-Sport Court Designer – Basketball, Pickleball & Tennis | MB Sports Builders',
    description: 'Design a multi-sport game court in 3D: basketball, pickleball and tennis lines on one surface. Choose colors, hoops, nets and fencing, then get a free quote.',
    h1: 'Design your multi-sport court in 3D',
    intro: [
      'One court, several sports. Combine basketball with pickleball, or basketball, tennis and pickleball on a larger court, with each set of lines in its own color so they stay easy to read.',
      'Add hoops, nets, fencing and lighting, look at it in 3D or in a photo of your yard, and send it to MB Sports Builders for a free quote.',
    ],
    tips: [
      'A 50 × 94 ft court fits full-court basketball and two pickleball courts. 60 × 120 ft adds tennis.',
      'Give each sport its own line color, and keep the busiest sport in white.',
            'Fencing matters more on a multi-sport court, because more kinds of balls leave the court.',
    ],
    faqs: [
      { q: 'Which sports can share one court?', a: 'The designer combines basketball and pickleball on a 50 × 94 ft court, or tennis, basketball and pickleball on a 60 × 120 ft court. You can also enter a custom size.' },
      { q: 'Will all the lines be confusing?', a: 'Different line colors for each sport keep them readable. You can try color combinations in the designer and see the result straight away.' },
      { q: 'Can I see it in my backyard?', a: 'Yes. Upload a photo of your yard and tap the four corners where the court goes.' },
      { q: 'How do I get a price?', a: 'Send your design with the quote form. MB Sports Builders replies within 24–48 hours.' },
    ],
    hero: { length: 94, width: 50, accessories: ['basketball-hoop-double', 'pickleball-net', 'vinyl-fence'], time: 'day' },
  },
  {
    type: 'volleyball', slug: 'volleyball-court-designer', noun: 'volleyball court',
    title: 'Volleyball Court Designer – Design in 3D | MB Sports Builders',
    description: 'Design an indoor-style or backyard volleyball court in 3D. Choose the size and colors, add a net and posts, and get a free quote from MB Sports Builders.',
    h1: 'Design your volleyball court in 3D',
    intro: [
      'Plan a hard-court volleyball court for a backyard, school or rec center. Start from the regulation 30 × 60 ft court or a smaller beach-size court, choose colors for the court, lines and border, and add a regulation net with steel posts.',
      'See it in 3D, then send the design to MB Sports Builders for a free quote.',
    ],
    tips: [
      'A regulation court is about 30 × 60 ft (9 × 18 m). The beach size is about 26 × 52 ft.',
      'The attack lines sit about 10 ft (3 m) from the net on each side.',
      'Leave free space around the court so players can chase the ball.',
    ],
    faqs: [
      { q: 'What size is a volleyball court?', a: 'A regulation indoor court is 9 × 18 m, about 30 × 60 ft. A beach volleyball court is 8 × 16 m, about 26 × 52 ft.' },
      { q: 'Can I choose my own colors?', a: 'Yes. Choose the surface, line and border colors, and add a custom logo if you like.' },
      { q: 'How do I get a price?', a: 'Finish your design and send the quote form. MB Sports Builders replies within 24–48 hours.' },
    ],
    hero: { length: 60, width: 30, accessories: ['volleyball-net'], time: 'day' },
  },
  {
    type: 'badminton', slug: 'badminton-court-designer', noun: 'badminton court',
    title: 'Badminton Court Designer – Design in 3D | MB Sports Builders',
    description: 'Design a singles or doubles badminton court in 3D. Choose the colors, add a regulation net, and get a free quote from MB Sports Builders.',
    h1: 'Design your badminton court in 3D',
    intro: [
      'Plan a badminton court for your backyard, gym or club. Choose a singles or doubles court, pick the surface, line and border colors, and add a net and posts.',
      'Look at it in 3D, then send the design to MB Sports Builders for a free quote.',
    ],
    tips: [
      'A doubles court is 20 × 44 ft, the same footprint as a pickleball court, so one surface can be lined for both.',
      'Shuttlecocks drift in wind, so pick a sheltered spot for an outdoor court.',
      'Allow extra space above the court as well as around it.',
    ],
    faqs: [
      { q: 'What size is a badminton court?', a: 'A doubles court is 20 × 44 ft. A singles court is 17 × 44 ft.' },
      { q: 'Can badminton share a court with pickleball?', a: 'They use the same 20 × 44 ft footprint, so a shared surface is common. Ask about multi-use lines when you send your quote request.' },
      { q: 'How do I get a price?', a: 'Finish your design and send the quote form. MB Sports Builders replies within 24–48 hours.' },
    ],
    hero: { length: 44, width: 20, accessories: ['badminton-net'], time: 'day' },
  },
  {
    type: 'futsal', slug: 'futsal-court-designer', noun: 'futsal court',
    title: 'Futsal Court Designer – Design in 3D | MB Sports Builders',
    description: 'Design a futsal or small-sided soccer court in 3D. Choose the size, colors and goals, then get a free quote from MB Sports Builders.',
    h1: 'Design your futsal court in 3D',
    intro: [
      'Plan a futsal court for a school, club or community space, or a smaller recreational court. Choose the size, color the playing surface and lines, add goals, and check it in 3D.',
      'When you are happy with it, send the design to MB Sports Builders for a free quote.',
    ],
    tips: [
      'A recreational court can be as small as about 49 × 82 ft. FIFA competition courts are larger.',
      'Leave run-off space beyond the touchlines and goal lines for safe play.',
      'A dark surface with bright yellow or white lines is easy to read.',
    ],
    faqs: [
      { q: 'How big is a futsal court?', a: 'Sizes vary. The designer offers a small recreational court (about 49 × 82 ft), a standard court (about 66 × 131 ft) and a competition court (about 82 × 164 ft), or you can enter your own size.' },
      { q: 'Can I add goals?', a: 'Yes. Add a pair of futsal goals and see them on the court in 2D and 3D.' },
      { q: 'How do I get a price?', a: 'Finish your design and send the quote form. MB Sports Builders replies within 24–48 hours.' },
    ],
    hero: { length: 82, width: 49, accessories: ['futsal-goals'], time: 'sunset' },
  },
  {
    type: 'inline-hockey', slug: 'inline-hockey-rink-designer', noun: 'inline hockey rink',
    title: 'Inline Hockey Rink Designer – Design in 3D | MB Sports Builders',
    description: 'Design an outdoor inline or roller hockey rink in 3D. Choose the size, colors, goals and dasher boards, then get a free quote from MB Sports Builders.',
    h1: 'Design your inline hockey rink in 3D',
    intro: [
      'Plan an inline or roller hockey rink, from a mid-size backyard rink to a full-size rink for a league. Choose the size and colors, add goals and dasher boards, and look at it in 3D.',
      'Send the finished design to MB Sports Builders for a free quote.',
    ],
    tips: [
      'A mid-size rink of about 60 × 120 ft suits backyard and recreational play.',
      'Dasher boards keep the puck in play and protect the area around the rink.',
      'A smooth surface gives the best roll for wheels and pucks.',
    ],
    faqs: [
      { q: 'How big is an inline hockey rink?', a: 'The designer offers a mid-size rink (about 60 × 120 ft), a standard rink (about 85 × 185 ft) and an NHL-size rink (about 85 × 200 ft), or your own size.' },
      { q: 'Can I add dasher boards?', a: 'Yes. Add dasher boards and goals and see them in 3D.' },
      { q: 'How do I get a price?', a: 'Finish your design and send the quote form. MB Sports Builders replies within 24–48 hours.' },
    ],
    hero: { length: 120, width: 60, accessories: ['hockey-goals', 'dasher-boards'], time: 'day' },
  },
  {
    type: 'handball', slug: 'handball-court-designer', noun: 'handball court',
    title: 'Handball Court Designer – Design in 3D | MB Sports Builders',
    description: 'Design a team handball court in 3D with regulation 6 m and 9 m lines. Choose colors and goals, then get a free quote from MB Sports Builders.',
    h1: 'Design your handball court in 3D',
    intro: [
      'Plan a team handball court for a school, club or sports facility. The designer draws the goal areas and free-throw lines for you. Choose the surface, line and border colors, add goals, and look at it in 3D.',
      'Send the design to MB Sports Builders for a free quote.',
    ],
    tips: [
      'A regulation court is 20 × 40 m, about 66 × 131 ft, the same footprint as a standard futsal court.',
      'The goal area line is 6 m from the goal and the free-throw line is 9 m.',
      'A shared surface can be lined for both handball and futsal.',
    ],
    faqs: [
      { q: 'What size is a handball court?', a: 'A regulation team handball court is 20 × 40 m, about 66 × 131 ft.' },
      { q: 'Can one court work for handball and futsal?', a: 'Yes. Both use the same footprint, so a shared surface is common. Mention it in your quote request.' },
      { q: 'How do I get a price?', a: 'Finish your design and send the quote form. MB Sports Builders replies within 24–48 hours.' },
    ],
    hero: { length: 131, width: 66, accessories: ['handball-goals'], time: 'day' },
  },
  {
    type: 'bocce-ball', slug: 'bocce-ball-court-designer', noun: 'bocce ball court',
    title: 'Bocce Ball Court Designer – Design in 3D | MB Sports Builders',
    description: 'Design a backyard or tournament bocce ball court in 3D. Choose the size, colors and side rails, then get a free quote from MB Sports Builders.',
    h1: 'Design your bocce ball court in 3D',
    intro: [
      'Plan a bocce court for your backyard, patio, restaurant or community. Choose a backyard, standard or tournament size, pick the colors, add side rails, and see it in 3D or in a photo of your yard.',
      'Send the design to MB Sports Builders for a free quote.',
    ],
    tips: [
      'A backyard court is often about 8 × 56 ft. A tournament court is about 13 × 91 ft.',
      'Side rails keep the balls in play and give a clean edge.',
      'A long, narrow court often fits along a fence line or beside a patio.',
    ],
    faqs: [
      { q: 'How big is a bocce ball court?', a: 'Backyard courts are often about 8 × 56 ft. A standard recreational court is about 10 × 76 ft, and a tournament court is about 13 × 91 ft.' },
      { q: 'Can I see it in my backyard?', a: 'Yes. Upload a photo of your yard and tap the four corners where the court goes.' },
      { q: 'How do I get a price?', a: 'Finish your design and send the quote form. MB Sports Builders replies within 24–48 hours.' },
    ],
    hero: { length: 56, width: 8, accessories: ['bocce-side-rails'], time: 'sunset' },
  },
  {
    type: 'shuffleboard', slug: 'shuffleboard-court-designer', noun: 'shuffleboard court',
    title: 'Outdoor Shuffleboard Court Designer – Design in 3D | MB Sports Builders',
    description: 'Design an outdoor shuffleboard court in 3D for a backyard, community or resort. Choose the colors and add a logo, then get a free quote.',
    h1: 'Design your shuffleboard court in 3D',
    intro: [
      'Plan an outdoor shuffleboard court for a backyard, retirement community, resort or club. The designer draws the scoring triangles and lines for you. Choose the colors, add a logo, and look at it in 3D.',
      'Send the design to MB Sports Builders for a free quote.',
    ],
    tips: [
      'A standard court is about 6 × 52 ft, so it fits along a fence, a pool deck or a path.',
      'Two courts side by side are common at communities and resorts.',
      'A smooth surface lets the discs glide evenly.',
    ],
    faqs: [
      { q: 'How big is a shuffleboard court?', a: 'A standard outdoor shuffleboard court is about 6 × 52 ft.' },
      { q: 'Can I add our community logo?', a: 'Yes. Upload your logo and it appears on the court in 2D and 3D.' },
      { q: 'How do I get a price?', a: 'Finish your design and send the quote form. MB Sports Builders replies within 24–48 hours.' },
    ],
    hero: { length: 52, width: 6, accessories: [], time: 'day' },
  },
  {
    type: 'four-square', slug: 'four-square-court-designer', noun: 'four square court',
    title: 'Four Square Court Designer – Design in 3D | MB Sports Builders',
    description: 'Design a four square court for a school playground, park or backyard in 3D. Choose bright colors for each square, then get a free quote.',
    h1: 'Design your four square court in 3D',
    intro: [
      'Plan a four square court for a school playground, park or backyard. Choose the court, line and border colors and look at it in 3D.',
      'Send the design to MB Sports Builders for a free quote. It is a small project that fits almost anywhere.',
    ],
    tips: [
      'A standard court is 16 × 16 ft, four 8 × 8 ft squares.',
      'Bright, contrasting colors make the squares easy for kids to see.',
      'Several courts side by side work well on school playgrounds.',
    ],
    faqs: [
      { q: 'What size is a four square court?', a: 'A standard four square court is 16 × 16 ft, divided into four 8 × 8 ft squares.' },
      { q: 'Can a school order several courts?', a: 'Yes. Design one court and mention how many you need in the quote request.' },
      { q: 'How do I get a price?', a: 'Finish your design and send the quote form. MB Sports Builders replies within 24–48 hours.' },
    ],
    hero: { length: 16, width: 16, accessories: [], time: 'day' },
  },
];
