import { useState, useEffect, useMemo, useRef, Fragment } from "grok/canvas";
import type { CSSProperties, ChangeEvent, KeyboardEvent as RKE, MouseEvent as RME } from "grok/canvas";

// DAILY DATA: replace DATE, DATE_LABEL, ROWS, RATINGS, TRENDING and CONTEXT.
const DATE = "2026-12-24";
const DATE_LABEL = "Thu Dec 24";
type Row = Record<string, string | null>;
const ROWS: Row[] = [{"Post": "Plugin post: Icon Font CDN (plugin sample)", "Slot": "1", "Type": "Plugin post", "Status": "Drafted", "Feedback": null, "Draft 1": "Add one stylesheet and use 6,000+ free icons in plain HTML.\n\n<link rel=\"stylesheet\" href=\"https://example.com/font/icons.css\" />\n\nNo build step needed.\nTry it: https://example.com/docs/icon-font", "Variant 1": "Before: pasting raw SVGs into a static page and fixing every viewBox by hand\n\nAfter: one CDN stylesheet in <head> and icons load instantly.", "Variant 2": "Your HTML page can have a full icon set with one line.\n\n<link rel=\"stylesheet\" href=\"https://example.com/font/icons.css\" />", "Variant 3": "6,000+ free icons.\nOne stylesheet.\nZero build steps.\n\nhttps://example.com/docs/icon-font", "Variant 4": "Still copying SVG code into every HTML file?\n\nOne icon font stylesheet does it for you."}, {"Post": "Showcase: 4-image UI set (4 products, 4 styles)", "Slot": "2", "Type": "Showcase · 4 images", "Status": "Drafted", "Feedback": null, "Draft 1": "Sample showcase caption", "Variant 1": "Sample variant: four styles", "Variant 2": "Sample variant: fits any interface", "Variant 3": "Sample variant: four moods", "Variant 4": "Sample variant: every app, own tone"}, {"Post": "Category icons (SEO/LLM): Security Icons & Dashboard Icons", "Slot": "3", "Type": "Category icons · SEO/LLM", "Status": "Drafted", "Feedback": null, "Draft 1": "Security Icons.\n\nBrowse 120 security icons: https://example.com/icons/all/security", "Variant 1": "Dashboard Icons.\nClean charts, widgets and stats.\n\nExplore dashboard icons: https://example.com/icons/all/dashboard", "Variant 2": "Security Icons for login, lock and shield screens.\n\nBrowse security icons: https://example.com/icons/all/security", "Variant 3": "Dashboard Icons.\n\nExplore dashboard icons: https://example.com/icons/all/dashboard", "Variant 4": "Lock, shield, key, fingerprint: Security Icons in every style.\n\nhttps://example.com/icons/all/security"}, {"Post": "Hugeicons feature · Did you know: Icon Styles Explorer", "Slot": "4", "Type": "Hugeicons feature · Did you know", "Status": "Drafted", "Feedback": null, "Draft 1": "Did you know you can preview every icon style in one explorer?\n\nhttps://example.com/styles", "Variant 1": "One icon, every style. Switch between stroke, solid, duotone and bulk in one click.\n\nhttps://example.com/styles", "Variant 2": "Picking an icon style used to mean opening 11 tabs. Now it is one page.", "Variant 3": "Did you know: stroke, solid, duotone, twotone and bulk, rounded, sharp and standard, all side by side.", "Variant 4": "Hidden gem: the styles explorer shows the same icon in every style.\n\nhttps://example.com/styles"}, {"Post": "Free resource: Icon Explorer (free SVG/PNG)", "Slot": "5", "Type": "Free resource", "Status": "Drafted", "Feedback": null, "Draft 1": "Free icon explorer: search, preview and download SVG or PNG icons.\n\nhttps://example.com/icons", "Variant 1": "Need an icon right now? Search, pick a style, download SVG. Free.\n\nhttps://example.com/icons", "Variant 2": "Bookmark this: a free icon explorer with SVG and PNG downloads.", "Variant 3": "Free resource for designers: thousands of free icons, no signup.\n\nhttps://example.com/icons", "Variant 4": "Stop redrawing icons. Download them free as SVG or PNG.\n\nhttps://example.com/icons"}, {"Post": "Text post · short save-worthy list (sample)", "Slot": "6", "Type": "Text post · short save-worthy list", "Status": "Drafted", "Feedback": null, "Draft 1": "Sample list post: three quick checks before you ship dark mode icons:\n\n1. First sample check\n2. Second sample check\n3. Third sample check", "Variant 1": "Variant 1 sample for slot 6: a different hook, same idea.", "Variant 2": "Variant 2 sample for slot 6: before/after angle.", "Variant 3": "Variant 3 sample for slot 6: short list angle.", "Variant 4": "Variant 4 sample for slot 6: question hook."}, {"Post": "Text post · one-line joke (sample)", "Slot": "7", "Type": "Text post · one-line joke", "Status": "Drafted", "Feedback": null, "Draft 1": "Spent 20 minutes looking for the bell icon. It was called notification-01.", "Variant 1": "Variant 1 sample for slot 7: a different hook, same idea.", "Variant 2": "Variant 2 sample for slot 7: before/after angle.", "Variant 3": "Variant 3 sample for slot 7: short list angle.", "Variant 4": "Variant 4 sample for slot 7: question hook."}, {"Post": "Text post · bookmarkable mini tip (sample)", "Slot": "8", "Type": "Text post · bookmarkable mini tip", "Status": "Drafted", "Feedback": null, "Draft 1": "Play icons look off-center? Nudge the triangle 1px right so it looks optically centered.", "Variant 1": "Variant 1 sample for slot 8: a different hook, same idea.", "Variant 2": "Variant 2 sample for slot 8: before/after angle.", "Variant 3": "Variant 3 sample for slot 8: short list angle.", "Variant 4": "Variant 4 sample for slot 8: question hook."}, {"Post": "Text post · designers vs devs (sample)", "Slot": "9", "Type": "Text post · designers vs devs", "Status": "Drafted", "Feedback": null, "Draft 1": "Designers: make the icon #111111.\nDevs: use currentColor.\nThe dark mode users: thank the devs.", "Variant 1": "Variant 1 sample for slot 9: a different hook, same idea.", "Variant 2": "Variant 2 sample for slot 9: before/after angle.", "Variant 3": "Variant 3 sample for slot 9: short list angle.", "Variant 4": "Variant 4 sample for slot 9: question hook."}, {"Post": "Text post · founder voice (sample)", "Slot": "10", "Type": "Text post · founder voice", "Status": "Drafted", "Feedback": null, "Draft 1": "Utility icons like search, close and settings carry most of every UI. Get those right first.", "Variant 1": "Variant 1 sample for slot 10: a different hook, same idea.", "Variant 2": "Variant 2 sample for slot 10: before/after angle.", "Variant 3": "Variant 3 sample for slot 10: short list angle.", "Variant 4": "Variant 4 sample for slot 10: question hook."}, {"Post": "Style spotlight · Bulk Standard (sample)", "Slot": "11", "Type": "Style spotlight · Bulk Standard", "Status": "Drafted", "Feedback": null, "Draft 1": "Bulk Standard style: layered fills and balanced shapes for confident, dimensional icons.", "Variant 1": "Variant 1 sample for slot 11: a different hook, same idea.", "Variant 2": "Variant 2 sample for slot 11: before/after angle.", "Variant 3": "Variant 3 sample for slot 11: short list angle.", "Variant 4": "Variant 4 sample for slot 11: question hook."}, {"Post": "SEO · Release (sample)", "Slot": "12", "Type": "SEO · Release", "Status": "Drafted", "Feedback": null, "Draft 1": "Version 4.5.0 is live: new Bulk Standard style and 14 new icons.\n\nSee what is new: https://example.com/releases", "Variant 1": "Variant 1 sample for slot 12: a different hook, same idea.", "Variant 2": "Variant 2 sample for slot 12: before/after angle.", "Variant 3": "Variant 3 sample for slot 12: short list angle.", "Variant 4": "Variant 4 sample for slot 12: question hook."}, {"Post": "SEO · Category (sample)", "Slot": "13", "Type": "SEO · Category", "Status": "Drafted", "Feedback": null, "Draft 1": "AI Icons.\n\nBrowse AI icons: https://example.com/icons/all/ai", "Variant 1": "Variant 1 sample for slot 13: a different hook, same idea.", "Variant 2": "Variant 2 sample for slot 13: before/after angle.", "Variant 3": "Variant 3 sample for slot 13: short list angle.", "Variant 4": "Variant 4 sample for slot 13: question hook."}, {"Post": "SEO · Single icon (sample)", "Slot": "14", "Type": "SEO · Single icon", "Status": "Drafted", "Feedback": null, "Draft 1": "New icon: Car Search.\n\nGet the Car Search icon: https://example.com/icons/car-search", "Variant 1": "Variant 1 sample for slot 14: a different hook, same idea.", "Variant 2": "Variant 2 sample for slot 14: before/after angle.", "Variant 3": "Variant 3 sample for slot 14: short list angle.", "Variant 4": "Variant 4 sample for slot 14: question hook."}, {"Post": "Showcase · 4 styles (sample)", "Slot": "15", "Type": "Showcase · 4 styles", "Status": "Drafted", "Feedback": null, "Draft 1": "Four categories, four icon styles.", "Variant 1": "Variant 1 sample for slot 15: a different hook, same idea.", "Variant 2": "Variant 2 sample for slot 15: before/after angle.", "Variant 3": "Variant 3 sample for slot 15: short list angle.", "Variant 4": "Variant 4 sample for slot 15: question hook."}];
type Rating={score:number;why:string};
const RATINGS:Record<string,Rating>={"1-D": {"score": 7, "why": "Same text as the earlier plugin post; clear bullets and a proven baseline."}, "1-V1": {"score": 9, "why": "Before/after angle makes the time saved obvious."}, "1-V2": {"score": 8, "why": "How-to angle with copy-paste code."}, "1-V3": {"score": 8, "why": "Short number flex, easy to scan."}, "1-V4": {"score": 8, "why": "Question hook aimed at plain-HTML users."}, "2-D": {"score": 9, "why": "Short 2-6 word showcase caption; lets the images do the talking."}, "2-V1": {"score": 9, "why": "Names the four styles, good for search."}, "2-V2": {"score": 8, "why": "Benefit-led caption."}, "2-V3": {"score": 8, "why": "Mood angle."}, "2-V4": {"score": 8, "why": "Personal tone per app."}, "3-D": {"score": 9, "why": "Matches the short category caption style with a live count and link."}, "3-V1": {"score": 9, "why": "Second category with a one-line description."}, "3-V2": {"score": 8, "why": "Adds use cases for search."}, "3-V3": {"score": 9, "why": "Very short caption."}, "3-V4": {"score": 8, "why": "Lists exact icon names."}, "4-D": {"score": 9, "why": "Clear did-you-know hook with link."}, "4-V1": {"score": 9, "why": "Shows the benefit."}, "4-V2": {"score": 8, "why": "Before/after joke."}, "4-V3": {"score": 8, "why": "Number flex."}, "4-V4": {"score": 8, "why": "Hidden gem framing."}, "5-D": {"score": 8, "why": "Direct free resource with link."}, "5-V1": {"score": 9, "why": "How-to angle."}, "5-V2": {"score": 8, "why": "Bookmark prompt."}, "5-V3": {"score": 8, "why": "No signup benefit."}, "5-V4": {"score": 8, "why": "Pain point hook."}, "6-D": {"score": 9, "why": "Sample score reason for 6-D: explains the hook, clarity and fit for the format."}, "6-V1": {"score": 8, "why": "Sample score reason for 6-V1: explains the hook, clarity and fit for the format."}, "6-V2": {"score": 8, "why": "Sample score reason for 6-V2: explains the hook, clarity and fit for the format."}, "6-V3": {"score": 8, "why": "Sample score reason for 6-V3: explains the hook, clarity and fit for the format."}, "6-V4": {"score": 8, "why": "Sample score reason for 6-V4: explains the hook, clarity and fit for the format."}, "7-D": {"score": 9, "why": "Sample score reason for 7-D: explains the hook, clarity and fit for the format."}, "7-V1": {"score": 8, "why": "Sample score reason for 7-V1: explains the hook, clarity and fit for the format."}, "7-V2": {"score": 8, "why": "Sample score reason for 7-V2: explains the hook, clarity and fit for the format."}, "7-V3": {"score": 8, "why": "Sample score reason for 7-V3: explains the hook, clarity and fit for the format."}, "7-V4": {"score": 9, "why": "Sample score reason for 7-V4: explains the hook, clarity and fit for the format."}, "8-D": {"score": 9, "why": "Sample score reason for 8-D: explains the hook, clarity and fit for the format."}, "8-V1": {"score": 8, "why": "Sample score reason for 8-V1: explains the hook, clarity and fit for the format."}, "8-V2": {"score": 8, "why": "Sample score reason for 8-V2: explains the hook, clarity and fit for the format."}, "8-V3": {"score": 8, "why": "Sample score reason for 8-V3: explains the hook, clarity and fit for the format."}, "8-V4": {"score": 8, "why": "Sample score reason for 8-V4: explains the hook, clarity and fit for the format."}, "9-D": {"score": 9, "why": "Sample score reason for 9-D: explains the hook, clarity and fit for the format."}, "9-V1": {"score": 8, "why": "Sample score reason for 9-V1: explains the hook, clarity and fit for the format."}, "9-V2": {"score": 8, "why": "Sample score reason for 9-V2: explains the hook, clarity and fit for the format."}, "9-V3": {"score": 8, "why": "Sample score reason for 9-V3: explains the hook, clarity and fit for the format."}, "9-V4": {"score": 8, "why": "Sample score reason for 9-V4: explains the hook, clarity and fit for the format."}, "10-D": {"score": 9, "why": "Sample score reason for 10-D: explains the hook, clarity and fit for the format."}, "10-V1": {"score": 9, "why": "Sample score reason for 10-V1: explains the hook, clarity and fit for the format."}, "10-V2": {"score": 8, "why": "Sample score reason for 10-V2: explains the hook, clarity and fit for the format."}, "10-V3": {"score": 8, "why": "Sample score reason for 10-V3: explains the hook, clarity and fit for the format."}, "10-V4": {"score": 8, "why": "Sample score reason for 10-V4: explains the hook, clarity and fit for the format."}, "11-D": {"score": 9, "why": "Sample score reason for 11-D: explains the hook, clarity and fit for the format."}, "11-V1": {"score": 8.5, "why": "Sample score reason for 11-V1: explains the hook, clarity and fit for the format."}, "11-V2": {"score": 8.5, "why": "Sample score reason for 11-V2: explains the hook, clarity and fit for the format."}, "11-V3": {"score": 8, "why": "Sample score reason for 11-V3: explains the hook, clarity and fit for the format."}, "11-V4": {"score": 8.5, "why": "Sample score reason for 11-V4: explains the hook, clarity and fit for the format."}, "12-D": {"score": 9, "why": "Sample score reason for 12-D: explains the hook, clarity and fit for the format."}, "12-V1": {"score": 8, "why": "Sample score reason for 12-V1: explains the hook, clarity and fit for the format."}, "12-V2": {"score": 8, "why": "Sample score reason for 12-V2: explains the hook, clarity and fit for the format."}, "12-V3": {"score": 8, "why": "Sample score reason for 12-V3: explains the hook, clarity and fit for the format."}, "12-V4": {"score": 7, "why": "Sample score reason for 12-V4: explains the hook, clarity and fit for the format."}, "13-D": {"score": 8, "why": "Sample score reason for 13-D: explains the hook, clarity and fit for the format."}, "13-V1": {"score": 7, "why": "Sample score reason for 13-V1: explains the hook, clarity and fit for the format."}, "13-V2": {"score": 8, "why": "Sample score reason for 13-V2: explains the hook, clarity and fit for the format."}, "13-V3": {"score": 8, "why": "Sample score reason for 13-V3: explains the hook, clarity and fit for the format."}, "13-V4": {"score": 7, "why": "Sample score reason for 13-V4: explains the hook, clarity and fit for the format."}, "14-D": {"score": 8, "why": "Sample score reason for 14-D: explains the hook, clarity and fit for the format."}, "14-V1": {"score": 7, "why": "Sample score reason for 14-V1: explains the hook, clarity and fit for the format."}, "14-V2": {"score": 8, "why": "Sample score reason for 14-V2: explains the hook, clarity and fit for the format."}, "14-V3": {"score": 8, "why": "Sample score reason for 14-V3: explains the hook, clarity and fit for the format."}, "14-V4": {"score": 7, "why": "Sample score reason for 14-V4: explains the hook, clarity and fit for the format."}, "15-D": {"score": 9, "why": "Sample score reason for 15-D: explains the hook, clarity and fit for the format."}, "15-V1": {"score": 9, "why": "Sample score reason for 15-V1: explains the hook, clarity and fit for the format."}, "15-V2": {"score": 8.5, "why": "Sample score reason for 15-V2: explains the hook, clarity and fit for the format."}, "15-V3": {"score": 8, "why": "Sample score reason for 15-V3: explains the hook, clarity and fit for the format."}, "15-V4": {"score": 8, "why": "Sample score reason for 15-V4: explains the hook, clarity and fit for the format."}};
type Trend={title:string;context:string;url?:string;xUrl?:string;xBy?:string};
const TRENDING:{items:Trend[];takeaways:string}={"items": [], "takeaways": ""};
type Ctx={text:string;url?:string;media?:string;xUrl?:string;xBy?:string;prevUrl?:string;img?:string;imgName?:string;imgs?:{src:string;name:string;figma?:string;url?:string;wide?:boolean}[]};
const CONTEXT:Record<string,Ctx>= {"1": {"text": "Plugin post. Previous post of this plugin (sample X card shown in the (!) popover). Image: plugin-img/font-cdn.jpg.", "prevUrl": "https://x.com/YOUR_X_HANDLE/status/1000000000000000001", "img": "plugin-img/font-cdn.jpg", "imgName": "font-cdn.jpg", "xBy": "@YOUR_X_HANDLE", "post": {"name": "YOUR_BRAND_NAME", "handle": "YOUR_X_HANDLE", "verified": true, "avatar": "https://example.com/avatar.jpg", "text": "Sample earlier post text shown inside the (!) X post card.\n\n- Point one\n- Point two\n\nhttps://example.com", "postedAt": "2026-10-23T04:06:01.000Z", "views": 843, "replies": 1, "reposts": 2, "likes": 12, "bookmarks": 2, "asOf": "2026-12-24T01:08:00.000Z", "photo": "plugin-img/font-cdn.jpg"}}, "2": {"text": "Post 4 distinct UI / icon showcase images, each with DIFFERENT icons and a DIFFERENT style:\n1) Stroke Sharp: developer code editor\n2) Bulk Standard: calendar & scheduling card\n3) Duotone Standard: cloud storage manager\n4) Solid Rounded: podcast player\n\nReminder: Always check and post UI showcases from YOUR_UI_SHOWCASE_URL\n\nPreview images from Designer (4x export, 4096×2560):\n1. Developer & Git · Stroke Sharp: showcase-img/2026-12-24/1-slot2-dev-git-stroke-sharp.png", "prevUrl": "https://x.com/YOUR_X_HANDLE/status/1000000000000000001", "xBy": "@YOUR_X_HANDLE", "imgs": [{"src": "showcase-img/2026-12-24/1-slot2-dev-git-stroke-sharp.png", "name": "Sample preview 1 (slot 2)", "url": "./showcase-img/2026-12-24/1-slot2-dev-git-stroke-sharp.png", "wide": true, "figma": "https://www.figma.com/design/YOUR_FIGMA_FILE_KEY/Previews?node-id=1-2"}, {"src": "showcase-img/2026-12-24/2-slot2-calendar-bulk.png", "name": "Sample preview 2 (slot 2)", "url": "./showcase-img/2026-12-24/2-slot2-calendar-bulk.png", "wide": true, "figma": "https://www.figma.com/design/YOUR_FIGMA_FILE_KEY/Previews?node-id=1-2"}, {"src": "showcase-img/2026-12-24/3-slot2-cloud-duotone.png", "name": "Sample preview 3 (slot 2)", "url": "./showcase-img/2026-12-24/3-slot2-cloud-duotone.png", "wide": true, "figma": "https://www.figma.com/design/YOUR_FIGMA_FILE_KEY/Previews?node-id=1-2"}, {"src": "showcase-img/2026-12-24/4-slot2-podcast-solid-rounded.png", "name": "Sample preview 4 (slot 2)", "url": "./showcase-img/2026-12-24/4-slot2-podcast-solid-rounded.png", "wide": true, "figma": "https://www.figma.com/design/YOUR_FIGMA_FILE_KEY/Previews?node-id=1-2"}]}, "3": {"text": "Category icons SEO/LLM post: 2 categories today (Security, Dashboard). Use exact icon names and simple search keywords. Link straight to the category page.", "prevUrl": "https://x.com/YOUR_X_HANDLE/status/1000000000000000001", "imgs": [{"src": "showcase-img/2026-12-24/5-slot3-security-icons-stroke.png", "name": "Sample preview 1 (slot 3)", "url": "./showcase-img/2026-12-24/5-slot3-security-icons-stroke.png", "wide": true, "figma": "https://www.figma.com/design/YOUR_FIGMA_FILE_KEY/Previews?node-id=1-2"}, {"src": "showcase-img/2026-12-24/6-slot3-dashboard-icons-stroke.png", "name": "Sample preview 2 (slot 3)", "url": "./showcase-img/2026-12-24/6-slot3-dashboard-icons-stroke.png", "wide": true, "figma": "https://www.figma.com/design/YOUR_FIGMA_FILE_KEY/Previews?node-id=1-2"}]}, "4": {"text": "Feature / Hidden Gem spotlight. Verified link: https://example.com/styles", "prevUrl": "https://x.com/YOUR_X_HANDLE/status/1000000000000000001", "imgs": [{"src": "showcase-img/2026-12-24/7-slot4-all-styles-mixed.png", "name": "Sample preview 1 (slot 4)", "url": "./showcase-img/2026-12-24/7-slot4-all-styles-mixed.png", "wide": true, "figma": "https://www.figma.com/design/YOUR_FIGMA_FILE_KEY/Previews?node-id=1-2"}]}, "5": {"text": "Free resource post with a real link: https://example.com/icons", "prevUrl": "https://x.com/YOUR_X_HANDLE/status/1000000000000000001", "imgs": [{"src": "showcase-img/2026-12-24/8-slot5-icon-explorer-stroke.png", "name": "Sample preview 1 (slot 5)", "url": "./showcase-img/2026-12-24/8-slot5-icon-explorer-stroke.png", "wide": true, "figma": "https://www.figma.com/design/YOUR_FIGMA_FILE_KEY/Previews?node-id=1-2"}]}, "6": {"text": "Sample (i) context for slot 6: why this format, what to check before posting, and links."}, "7": {"text": "Sample (i) context for slot 7: why this format, what to check before posting, and links."}, "8": {"text": "Sample (i) context for slot 8: why this format, what to check before posting, and links."}, "9": {"text": "Sample (i) context for slot 9: why this format, what to check before posting, and links."}, "10": {"text": "Sample (i) context for slot 10: why this format, what to check before posting, and links."}, "11": {"text": "Sample (i) context for slot 11: why this format, what to check before posting, and links.", "prevUrl": "https://x.com/YOUR_X_HANDLE/status/1000000000000000001", "imgs": [{"src": "showcase-img/2026-12-24/bulk-standard-1.png", "name": "Sample preview 1 (slot 11)", "url": "./showcase-img/2026-12-24/bulk-standard-1.png", "wide": true, "figma": "https://www.figma.com/design/YOUR_FIGMA_FILE_KEY/Previews?node-id=1-2"}, {"src": "showcase-img/2026-12-24/bulk-standard-2.png", "name": "Sample preview 2 (slot 11)", "url": "./showcase-img/2026-12-24/bulk-standard-2.png", "wide": true, "figma": "https://www.figma.com/design/YOUR_FIGMA_FILE_KEY/Previews?node-id=1-2"}, {"src": "showcase-img/2026-12-24/bulk-standard-3.png", "name": "Sample preview 3 (slot 11)", "url": "./showcase-img/2026-12-24/bulk-standard-3.png", "wide": true, "figma": "https://www.figma.com/design/YOUR_FIGMA_FILE_KEY/Previews?node-id=1-2"}, {"src": "showcase-img/2026-12-24/bulk-standard-4.png", "name": "Sample preview 4 (slot 11)", "url": "./showcase-img/2026-12-24/bulk-standard-4.png", "wide": true, "figma": "https://www.figma.com/design/YOUR_FIGMA_FILE_KEY/Previews?node-id=1-2"}]}, "12": {"text": "Sample (i) context for slot 12: why this format, what to check before posting, and links."}, "13": {"text": "Sample (i) context for slot 13: why this format, what to check before posting, and links."}, "14": {"text": "Sample (i) context for slot 14: why this format, what to check before posting, and links."}, "15": {"text": "Sample (i) context for slot 15: why this format, what to check before posting, and links.\n\nReminder: Always check and post UI showcases from YOUR_UI_SHOWCASE_URL", "imgs": [{"src": "showcase-img/2026-12-24/extra-1-real-estate-stroke-sharp.png", "name": "Sample preview 1 (slot 15)", "url": "./showcase-img/2026-12-24/extra-1-real-estate-stroke-sharp.png", "wide": true, "figma": "https://www.figma.com/design/YOUR_FIGMA_FILE_KEY/Previews?node-id=1-2"}, {"src": "showcase-img/2026-12-24/extra-2-design-bulk-standard.png", "name": "Sample preview 2 (slot 15)", "url": "./showcase-img/2026-12-24/extra-2-design-bulk-standard.png", "wide": true, "figma": "https://www.figma.com/design/YOUR_FIGMA_FILE_KEY/Previews?node-id=1-2"}, {"src": "showcase-img/2026-12-24/extra-3-crypto-duotone-standard.png", "name": "Sample preview 3 (slot 15)", "url": "./showcase-img/2026-12-24/extra-3-crypto-duotone-standard.png", "wide": true, "figma": "https://www.figma.com/design/YOUR_FIGMA_FILE_KEY/Previews?node-id=1-2"}, {"src": "showcase-img/2026-12-24/extra-4-logistics-solid-rounded.png", "name": "Sample preview 4 (slot 15)", "url": "./showcase-img/2026-12-24/extra-4-logistics-solid-rounded.png", "wide": true, "figma": "https://www.figma.com/design/YOUR_FIGMA_FILE_KEY/Previews?node-id=1-2"}]}};
// TIPS — keep across daily builds (tip bar, Dec 11, 2026). Daily runs replace only DATE, DATE_LABEL, ROWS, RATINGS, TRENDING, CONTEXT.
type TipItem={n:number;cat:string;text:string;url?:string};
const TIPS:TipItem[]=[{"n": 120, "cat": "Hugeicons feature ideas", "text": "Sample tip 120 (Hugeicons feature ideas): short practical posting tip for the Tip of the day drawer. https://hugeicons.com/use-cases", "url": "https://hugeicons.com/use-cases"}, {"n": 121, "cat": "Hugeicons feature ideas", "text": "Sample tip 121 (Hugeicons feature ideas): short practical posting tip for the Tip of the day drawer. https://hugeicons.com/packages", "url": "https://hugeicons.com/packages"}, {"n": 118, "cat": "Hugeicons feature ideas", "text": "Sample tip 118 (Hugeicons feature ideas): short practical posting tip for the Tip of the day drawer. https://hugeicons.com/styles", "url": "https://hugeicons.com/styles"}, {"n": 119, "cat": "Hugeicons feature ideas", "text": "Sample tip 119 (Hugeicons feature ideas): short practical posting tip for the Tip of the day drawer. https://hugeicons.com/figma-icon-library", "url": "https://hugeicons.com/figma-icon-library"}, {"n": 116, "cat": "Hugeicons feature ideas", "text": "Sample tip 116 (Hugeicons feature ideas): short practical posting tip for the Tip of the day drawer. https://hugeicons.com/compare", "url": "https://hugeicons.com/compare"}, {"n": 117, "cat": "Hugeicons feature ideas", "text": "Sample tip 117 (Hugeicons feature ideas): short practical posting tip for the Tip of the day drawer. https://hugeicons.com/icon-font", "url": "https://hugeicons.com/icon-font"}, {"n": 1, "cat": "Visual showcases", "text": "Sample tip 1 (Visual showcases): short practical posting tip for the Tip of the day drawer."}, {"n": 5, "cat": "Visual showcases", "text": "Sample tip 5 (Visual showcases): short practical posting tip for the Tip of the day drawer."}, {"n": 6, "cat": "Visual showcases", "text": "Sample tip 6 (Visual showcases): short practical posting tip for the Tip of the day drawer."}, {"n": 8, "cat": "Visual showcases", "text": "Sample tip 8 (Visual showcases): short practical posting tip for the Tip of the day drawer. https://x.com/YOUR_X_HANDLE/status/2116100018767859979", "url": "https://x.com/YOUR_X_HANDLE/status/2116100018767859979"}, {"n": 9, "cat": "Visual showcases", "text": "Sample tip 9 (Visual showcases): short practical posting tip for the Tip of the day drawer. https://x.com/YOUR_X_HANDLE/status/2087149027867402578", "url": "https://x.com/YOUR_X_HANDLE/status/2087149027867402578"}, {"n": 10, "cat": "Visual showcases", "text": "Sample tip 10 (Visual showcases): short practical posting tip for the Tip of the day drawer."}, {"n": 11, "cat": "Visual showcases", "text": "Sample tip 11 (Visual showcases): short practical posting tip for the Tip of the day drawer."}, {"n": 12, "cat": "Visual showcases", "text": "Sample tip 12 (Visual showcases): short practical posting tip for the Tip of the day drawer."}, {"n": 14, "cat": "Captions and hooks", "text": "Sample tip 14 (Captions and hooks): short practical posting tip for the Tip of the day drawer."}, {"n": 15, "cat": "Captions and hooks", "text": "Sample tip 15 (Captions and hooks): short practical posting tip for the Tip of the day drawer."}, {"n": 20, "cat": "Captions and hooks", "text": "Sample tip 20 (Captions and hooks): short practical posting tip for the Tip of the day drawer."}, {"n": 25, "cat": "Captions and hooks", "text": "Sample tip 25 (Captions and hooks): short practical posting tip for the Tip of the day drawer. https://x.com/YOUR_X_HANDLE/status/2127624850923774241", "url": "https://x.com/YOUR_X_HANDLE/status/2127624850923774241"}, {"n": 26, "cat": "Community asks", "text": "Sample tip 26 (Community asks): short practical posting tip for the Tip of the day drawer. https://x.com/YOUR_X_HANDLE/status/2120702108811055609", "url": "https://x.com/YOUR_X_HANDLE/status/2120702108811055609"}, {"n": 27, "cat": "Community asks", "text": "Sample tip 27 (Community asks): short practical posting tip for the Tip of the day drawer."}, {"n": 28, "cat": "Community asks", "text": "Sample tip 28 (Community asks): short practical posting tip for the Tip of the day drawer."}, {"n": 29, "cat": "Community asks", "text": "Sample tip 29 (Community asks): short practical posting tip for the Tip of the day drawer."}, {"n": 30, "cat": "Community asks", "text": "Sample tip 30 (Community asks): short practical posting tip for the Tip of the day drawer."}, {"n": 31, "cat": "Community asks", "text": "Sample tip 31 (Community asks): short practical posting tip for the Tip of the day drawer. https://x.com/YOUR_X_HANDLE/status/2109175387884585318", "url": "https://x.com/YOUR_X_HANDLE/status/2109175387884585318"}, {"n": 32, "cat": "Community asks", "text": "Sample tip 32 (Community asks): short practical posting tip for the Tip of the day drawer. https://x.com/YOUR_X_HANDLE/status/2101585981833134120", "url": "https://x.com/YOUR_X_HANDLE/status/2101585981833134120"}, {"n": 34, "cat": "Community asks", "text": "Sample tip 34 (Community asks): short practical posting tip for the Tip of the day drawer."}, {"n": 36, "cat": "Free resources", "text": "Sample tip 36 (Free resources): short practical posting tip for the Tip of the day drawer. https://x.com/YOUR_X_HANDLE/status/2117478137336574043", "url": "https://x.com/YOUR_X_HANDLE/status/2117478137336574043"}, {"n": 37, "cat": "Free resources", "text": "Sample tip 37 (Free resources): short practical posting tip for the Tip of the day drawer."}, {"n": 38, "cat": "Free resources", "text": "Sample tip 38 (Free resources): short practical posting tip for the Tip of the day drawer."}, {"n": 39, "cat": "Free resources", "text": "Sample tip 39 (Free resources): short practical posting tip for the Tip of the day drawer. https://x.com/YOUR_X_HANDLE/status/2087357617576571010", "url": "https://x.com/YOUR_X_HANDLE/status/2087357617576571010"}, {"n": 40, "cat": "Free resources", "text": "Sample tip 40 (Free resources): short practical posting tip for the Tip of the day drawer."}, {"n": 43, "cat": "Free resources", "text": "Sample tip 43 (Free resources): short practical posting tip for the Tip of the day drawer."}, {"n": 45, "cat": "Free resources", "text": "Sample tip 45 (Free resources): short practical posting tip for the Tip of the day drawer."}, {"n": 46, "cat": "Debate questions", "text": "Sample tip 46 (Debate questions): short practical posting tip for the Tip of the day drawer. https://x.com/YOUR_X_HANDLE/status/2129061026008359236", "url": "https://x.com/YOUR_X_HANDLE/status/2129061026008359236"}, {"n": 47, "cat": "Debate questions", "text": "Sample tip 47 (Debate questions): short practical posting tip for the Tip of the day drawer. https://x.com/YOUR_X_HANDLE/status/2092852079090094387", "url": "https://x.com/YOUR_X_HANDLE/status/2092852079090094387"}, {"n": 48, "cat": "Debate questions", "text": "Sample tip 48 (Debate questions): short practical posting tip for the Tip of the day drawer. https://x.com/YOUR_X_HANDLE/status/2092852079090094387", "url": "https://x.com/YOUR_X_HANDLE/status/2092852079090094387"}, {"n": 51, "cat": "Debate questions", "text": "Sample tip 51 (Debate questions): short practical posting tip for the Tip of the day drawer."}, {"n": 52, "cat": "Debate questions", "text": "Sample tip 52 (Debate questions): short practical posting tip for the Tip of the day drawer."}, {"n": 54, "cat": "Debate questions", "text": "Sample tip 54 (Debate questions): short practical posting tip for the Tip of the day drawer."}, {"n": 55, "cat": "Debate questions", "text": "Sample tip 55 (Debate questions): short practical posting tip for the Tip of the day drawer. https://x.com/YOUR_X_HANDLE/status/2128765125868015949", "url": "https://x.com/YOUR_X_HANDLE/status/2128765125868015949"}, {"n": 58, "cat": "Replies and quotes", "text": "Sample tip 58 (Replies and quotes): short practical posting tip for the Tip of the day drawer."}, {"n": 59, "cat": "Replies and quotes", "text": "Sample tip 59 (Replies and quotes): short practical posting tip for the Tip of the day drawer."}, {"n": 61, "cat": "Replies and quotes", "text": "Sample tip 61 (Replies and quotes): short practical posting tip for the Tip of the day drawer. https://x.com/YOUR_X_HANDLE/status/2102592971296342163", "url": "https://x.com/YOUR_X_HANDLE/status/2102592971296342163"}, {"n": 67, "cat": "Giveaways", "text": "Sample tip 67 (Giveaways): short practical posting tip for the Tip of the day drawer."}, {"n": 68, "cat": "Giveaways", "text": "Sample tip 68 (Giveaways): short practical posting tip for the Tip of the day drawer. https://x.com/YOUR_X_HANDLE/status/2114930415500689836", "url": "https://x.com/YOUR_X_HANDLE/status/2114930415500689836"}, {"n": 71, "cat": "Giveaways", "text": "Sample tip 71 (Giveaways): short practical posting tip for the Tip of the day drawer. https://x.com/YOUR_X_HANDLE/status/2115655335444971757", "url": "https://x.com/YOUR_X_HANDLE/status/2115655335444971757"}, {"n": 72, "cat": "Giveaways", "text": "Sample tip 72 (Giveaways): short practical posting tip for the Tip of the day drawer."}, {"n": 73, "cat": "Giveaways", "text": "Sample tip 73 (Giveaways): short practical posting tip for the Tip of the day drawer."}, {"n": 74, "cat": "Timing and cadence", "text": "Sample tip 74 (Timing and cadence): short practical posting tip for the Tip of the day drawer. https://x.com/YOUR_X_HANDLE/status/2120702108811055609", "url": "https://x.com/YOUR_X_HANDLE/status/2120702108811055609"}, {"n": 75, "cat": "Timing and cadence", "text": "Sample tip 75 (Timing and cadence): short practical posting tip for the Tip of the day drawer."}, {"n": 76, "cat": "Timing and cadence", "text": "Sample tip 76 (Timing and cadence): short practical posting tip for the Tip of the day drawer."}, {"n": 78, "cat": "Timing and cadence", "text": "Sample tip 78 (Timing and cadence): short practical posting tip for the Tip of the day drawer."}, {"n": 79, "cat": "Timing and cadence", "text": "Sample tip 79 (Timing and cadence): short practical posting tip for the Tip of the day drawer."}, {"n": 80, "cat": "Timing and cadence", "text": "Sample tip 80 (Timing and cadence): short practical posting tip for the Tip of the day drawer."}, {"n": 81, "cat": "Timing and cadence", "text": "Sample tip 81 (Timing and cadence): short practical posting tip for the Tip of the day drawer."}, {"n": 82, "cat": "Profile and pinned post", "text": "Sample tip 82 (Profile and pinned post): short practical posting tip for the Tip of the day drawer."}, {"n": 89, "cat": "Analytics and iteration", "text": "Sample tip 89 (Analytics and iteration): short practical posting tip for the Tip of the day drawer."}, {"n": 90, "cat": "Analytics and iteration", "text": "Sample tip 90 (Analytics and iteration): short practical posting tip for the Tip of the day drawer."}, {"n": 93, "cat": "Analytics and iteration", "text": "Sample tip 93 (Analytics and iteration): short practical posting tip for the Tip of the day drawer. https://x.com/YOUR_X_HANDLE/status/2088846993536033050", "url": "https://x.com/YOUR_X_HANDLE/status/2088846993536033050"}, {"n": 101, "cat": "From @stanleybystan's growth article", "text": "Sample tip 101 (From @stanleybystan's growth article): short practical posting tip for the Tip of the day drawer. https://x.com/stanleybystan/status/2131056630884360556", "url": "https://x.com/stanleybystan/status/2131056630884360556"}, {"n": 103, "cat": "From @stanleybystan's growth article", "text": "Sample tip 103 (From @stanleybystan's growth article): short practical posting tip for the Tip of the day drawer. https://x.com/stanleybystan/status/2131056630884360556", "url": "https://x.com/stanleybystan/status/2131056630884360556"}, {"n": 104, "cat": "From @stanleybystan's growth article", "text": "Sample tip 104 (From @stanleybystan's growth article): short practical posting tip for the Tip of the day drawer. https://x.com/stanleybystan/status/2131056630884360556", "url": "https://x.com/stanleybystan/status/2131056630884360556"}, {"n": 105, "cat": "From @stanleybystan's growth article", "text": "Sample tip 105 (From @stanleybystan's growth article): short practical posting tip for the Tip of the day drawer. https://x.com/stanleybystan/status/2131056630884360556", "url": "https://x.com/stanleybystan/status/2131056630884360556"}, {"n": 106, "cat": "From @stanleybystan's growth article", "text": "Sample tip 106 (From @stanleybystan's growth article): short practical posting tip for the Tip of the day drawer. https://x.com/stanleybystan/status/2131056630884360556", "url": "https://x.com/stanleybystan/status/2131056630884360556"}, {"n": 107, "cat": "From @stanleybystan's growth article", "text": "Sample tip 107 (From @stanleybystan's growth article): short practical posting tip for the Tip of the day drawer. https://x.com/stanleybystan/status/2131056630884360556", "url": "https://x.com/stanleybystan/status/2131056630884360556"}, {"n": 108, "cat": "From @stanleybystan's growth article", "text": "Sample tip 108 (From @stanleybystan's growth article): short practical posting tip for the Tip of the day drawer. https://x.com/stanleybystan/status/2131056630884360556", "url": "https://x.com/stanleybystan/status/2131056630884360556"}, {"n": 109, "cat": "From this week's research", "text": "Sample tip 109 (From this week's research): short practical posting tip for the Tip of the day drawer."}, {"n": 110, "cat": "From this week's research", "text": "Sample tip 110 (From this week's research): short practical posting tip for the Tip of the day drawer. https://x.com/YOUR_X_HANDLE/status/2101872392901652575", "url": "https://x.com/YOUR_X_HANDLE/status/2101872392901652575"}, {"n": 111, "cat": "From this week's research", "text": "Sample tip 111 (From this week's research): short practical posting tip for the Tip of the day drawer."}, {"n": 112, "cat": "From this week's research", "text": "Sample tip 112 (From this week's research): short practical posting tip for the Tip of the day drawer. https://x.com/emilkowalski/status/2129604970014183800", "url": "https://x.com/emilkowalski/status/2129604970014183800"}, {"n": 113, "cat": "From this week's research", "text": "Sample tip 113 (From this week's research): short practical posting tip for the Tip of the day drawer. https://x.com/YOUR_X_HANDLE/status/2129441938168545405", "url": "https://x.com/YOUR_X_HANDLE/status/2129441938168545405"}];

const GEM_C="#22D3EE",PICK_C="#4ADE80",DIS_C="#F87171";
const ACCENT:Record<string,string>={"1":"#F57F34","2":"#FF4D4D","3":"#AB62EA","4":"#4D4DFF","5":"#57C4A8","6":"#E85D9F","7":"#F2C94C","8":"#2DB6F5","9":"#9BCB3C","10":"#C98A5B","11":"#E0A458","12":"#8E7CF0","13":"#3FB8AF","14":"#D46BB3","15":"#6C8EF5"};
const STAR_MEANING:Record<number,string>={1:"Don't show this type again",2:"Needs heavy improvement",3:"Needs improvement",4:"Good enough, can improve",5:"Good"};
const KEY="tanzim_drafts_hidden-"+DATE,DONE_KEY="tanzim_drafts_done-"+DATE,FB_KEY="tanzim_drafts_feedback-"+DATE,COPIED_KEY="tanzim_drafts_feedback-copied-"+DATE,HIST_KEY="tanzim_drafts_history-"+DATE,CAP=50;
type Fb={needsWork?:boolean;copied?:boolean;posted?:boolean;hidden?:boolean;gem?:boolean;stars?:number;note:string};
type Flag="copied"|"posted"|"hidden"|"gem"|"needsWork";
type Card={id:string;label:string;text:string;url:string};
type Snap={fb:Record<string,Fb>;hidden:string[];done:boolean};type Step={label:string;ts:number;snap:Snap};type SH={u:Step[];r:Step[]};
const fpOf=(o:Record<string,Fb>)=>JSON.stringify(Object.keys(o).sort().map(k=>[k,!!o[k].copied,!!o[k].posted,!!o[k].hidden,!!o[k].gem,!!o[k].needsWork,o[k].stars,o[k].note]));
const slotOf=(id:string)=>id.indexOf("slot-")===0?id.slice(5):id.split("-")[0];
const labelOf=(id:string)=>{const p=id.split("-")[1]||"";return p==="D"?"Draft":p};
const markN=(base:Record<string,Fb>,id:string,f:Flag,v:boolean)=>{const n={...base};const e:Fb={...(n[id]||{note:""})};if(v)e[f]=true;else delete e[f];if(!e.copied&&!e.posted&&!e.hidden&&!e.gem&&!e.needsWork)delete n[id];else n[id]=e;return n};
function cardsFor(r:Row):Card[]{const out:Card[]=[];const dft=r.Draft||r["Draft 1"];if(dft)out.push({id:r.Slot+"-D",label:"Draft",text:dft||"",url:"https://x.com/intent/post?text="+encodeURIComponent(dft)});for(let i=1;i<=10;i++){const t=r["Variant "+i];if(t)out.push({id:r.Slot+"-V"+i,label:"V"+i,text:t,url:"https://x.com/intent/post?text="+encodeURIComponent(t)})}return out}
// Plugin-post image helpers (Slot 1): same-origin image, lossless PNG for the clipboard, original file for mobile share.
type PImg={orig:Blob;png:Blob;name:string};
const IMG_CACHE:Record<string,Promise<PImg>>={},IMG_READY:Record<string,PImg>={};
const toPngBlob=(orig:Blob)=>new Promise<Blob>((res,rej)=>{if(orig.type==="image/png"){res(orig);return}const u=URL.createObjectURL(orig),im=new Image();im.onload=()=>{try{const cv=document.createElement("canvas");cv.width=im.naturalWidth;cv.height=im.naturalHeight;const g=cv.getContext("2d");if(!g)throw new Error("no canvas");g.drawImage(im,0,0);cv.toBlob(b=>{URL.revokeObjectURL(u);if(b)res(b);else rej(new Error("png"))},"image/png")}catch(e){URL.revokeObjectURL(u);rej(e)}};im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error("decode"))};im.src=u});
const loadPluginImg=(url:string):Promise<PImg>=>{if(!IMG_CACHE[url]){IMG_CACHE[url]=fetch(url,{cache:"force-cache"}).then(r=>{if(!r.ok)throw new Error("img "+r.status);return r.blob()}).then(orig=>toPngBlob(orig).then(png=>{const x:PImg={orig,png,name:url.split("/").pop()||"image.jpg"};IMG_READY[url]=x;return x}));IMG_CACHE[url].catch(()=>{delete IMG_CACHE[url]})}return IMG_CACHE[url]};
const pngForClip=(url:string)=>IMG_READY[url]?Promise.resolve(IMG_READY[url].png):loadPluginImg(url).then(x=>x.png);
const copyPluginImg=(url:string):Promise<void>=>{const CI=(window as any).ClipboardItem,nav:any=navigator;if(!nav.clipboard||!nav.clipboard.write||!CI)return Promise.reject(new Error("unsupported"));return nav.clipboard.write([new CI({"image/png":pngForClip(url)})])};
const openImageTab=(url:string)=>{try{const w=window.open(url,"_blank");if(w){try{w.opener=null}catch{}hgToast("Long-press the image to copy or save it");return true}}catch{}try{const a=document.createElement("a");a.href=url;a.target="_blank";a.rel="noopener noreferrer";document.body.appendChild(a);a.click();a.remove();hgToast("Long-press the image to copy or save it");return true}catch{}hgToast("Could not copy the image, long-press it in the (i) panel",true);return false};
const sharePluginImg=(url:string,name?:string):Promise<void>=>{const nav:any=navigator;const run=(rd:PImg)=>{const f=new File([rd.orig],name||rd.name||"image.jpg",{type:rd.orig.type||"image/jpeg"});if(!(nav.canShare&&nav.share&&nav.canShare({files:[f]})))return Promise.reject(new Error("no share"));return nav.share({files:[f]}).then(()=>{hgToast("Use Share, Save, or Copy image")})};try{if(IMG_READY[url])return run(IMG_READY[url]);return loadPluginImg(url).then(run)}catch(e){return Promise.reject(e)}};
const hgToast=(msg:string,bad?:boolean)=>{const old=document.getElementById("hg-toast");if(old)old.remove();const d=document.createElement("div");d.id="hg-toast";d.setAttribute("role","status");d.textContent=msg;d.style.cssText="position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:2000;padding:10px 16px;border-radius:12px;background:#11151cf2;color:#fff;border:1px solid "+(bad?"#F87171":"#22D3EE")+";font:600 13px/1.4 Inter,system-ui,sans-serif;box-shadow:0 8px 28px #0006;max-width:90vw;text-align:center";document.body.appendChild(d);setTimeout(()=>{d.remove()},3500)};
const isMobileUA=()=>/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&(navigator as any).maxTouchPoints>1);
const pluginPost=(text:string,url:string,img:string,name?:string)=>{try{copyPluginImg(img).then(()=>hgToast("Image copied, press Ctrl+V in X"),()=>{})}catch{}};
const tierColor=(s:number)=>s>=8?"#7CDA6A":s>=6?"#F0B429":"#F87171";
const tierName=(s:number)=>s>=8?"High":s>=6?"Medium":"Low";
const CSS=`@import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap");
/* Premium liquid glass (Nov 22).
   THEME: every themed colour is a variable computed from --hgb (0 = dark, 1 = light), which sync-layer animates
   once over ~200ms on tap. No colour rule depends on .hg-light, so the canvas class flip sync-layer makes ~400ms
   later changes nothing on screen (no second jump). Text uses --hgf/--hgk/--hgx so mid-slider values stay readable.
   Blur is static (one backdrop-filter value for both modes, only on top-level glass); the bokeh is two
   pre-rendered layers crossfaded by opacity. No CSS transitions on colour, filter, backdrop-filter or shadow. */
@property --hgb{syntax:"<number>";inherits:true;initial-value:0}
@property --hgf{syntax:"<number>";inherits:true;initial-value:0}
@property --hgm{syntax:"<number>";inherits:true;initial-value:0}
*{box-sizing:border-box}
html{--hgb:0;--hgf:0;--hgk:0;--hgx:#fff}
html:not(.hg-bright-on) .hg-app.hg-light{--hgb:1;--hgf:1;--hgx:#000}
html:not(.hg-bright-on) .hg-app{transition:--hgb .22s ease,--hgf .22s ease,--hgm .24s ease}
html.hg-bright-on .hg-app{transition:--hgm .24s ease}
.hg-app.hg-metal{--hgm:1}
@media(prefers-reduced-motion:reduce){html .hg-app{transition:none!important}}
body{margin:0;background:#13221a;color:#f3f6f1;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","SF Pro Display","Helvetica Neue",Inter,"Segoe UI",Roboto,system-ui,sans-serif}
html.hg-bright-on body:has(.hg-app){background:color-mix(in srgb,#e3ebe1 calc(var(--hgb)*100%),#13221a)!important;color:color-mix(in srgb,color-mix(in srgb,#132019 calc(var(--hgf)*100%),#f3f6f1) calc((1 - var(--hgk))*100%),var(--hgx))}
button,input,select,textarea{font:inherit}
button,a,input,select{-webkit-tap-highlight-color:transparent}
.hg-app{--bg:color-mix(in srgb,#f2f2f4 calc(var(--hgm)*100%),color-mix(in srgb,#e3ebe1 calc(var(--hgb)*100%),#13221a));--glass:color-mix(in srgb,rgba(238,238,241,.53) calc(var(--hgm)*100%),color-mix(in srgb,rgba(255,255,255,.52) calc(var(--hgb)*100%),rgba(255,255,255,.075)));--glass-h:color-mix(in srgb,rgba(244,244,246,.70) calc(var(--hgm)*100%),color-mix(in srgb,rgba(255,255,255,.66) calc(var(--hgb)*100%),rgba(255,255,255,.11)));--glass-strong:color-mix(in srgb,rgba(246,246,248,.93) calc(var(--hgm)*100%),color-mix(in srgb,rgba(250,252,249,.86) calc(var(--hgb)*100%),rgba(30,46,36,.88)));--chip:color-mix(in srgb,rgba(240,240,240,.94) calc(var(--hgm)*100%),color-mix(in srgb,rgba(255,255,255,.66) calc(var(--hgb)*100%),rgba(255,255,255,.10)));--chip-h:color-mix(in srgb,rgba(250,250,250,.98) calc(var(--hgm)*100%),color-mix(in srgb,rgba(255,255,255,.92) calc(var(--hgb)*100%),rgba(255,255,255,.17)));--inset:color-mix(in srgb,rgba(255,255,255,.62) calc(var(--hgm)*100%),color-mix(in srgb,rgba(255,255,255,.45) calc(var(--hgb)*100%),rgba(0,0,0,.16)));--edge:color-mix(in srgb,rgba(255,255,255,.90) calc(var(--hgm)*100%),color-mix(in srgb,rgba(255,255,255,.88) calc(var(--hgb)*100%),rgba(255,255,255,.17)));--edge-soft:color-mix(in srgb,rgba(0,0,0,.13) calc(var(--hgm)*100%),color-mix(in srgb,rgba(255,255,255,.62) calc(var(--hgb)*100%),rgba(255,255,255,.11)));--hair:color-mix(in srgb,rgba(0,0,0,.10) calc(var(--hgm)*100%),color-mix(in srgb,rgba(22,40,28,.13) calc(var(--hgb)*100%),rgba(255,255,255,.11)));--label:color-mix(in srgb,#151517 calc(var(--hgm)*100%),color-mix(in srgb,color-mix(in srgb,#132019 calc(var(--hgf)*100%),#f3f6f1) calc((1 - var(--hgk))*100%),var(--hgx)));--label2:color-mix(in srgb,#56565c calc(var(--hgm)*100%),color-mix(in srgb,color-mix(in srgb,#3f4d44 calc(var(--hgf)*100%),#c3cec6) calc((1 - var(--hgk))*100%),var(--hgx)));--label3:color-mix(in srgb,#5d5d63 calc(var(--hgm)*100%),color-mix(in srgb,color-mix(in srgb,#56645a calc(var(--hgf)*100%),#a2ada5) calc((1 - var(--hgk))*100%),var(--hgx)));--star-off:color-mix(in srgb,rgba(21,21,23,.34) calc(var(--hgm)*100%),color-mix(in srgb,rgba(20,34,26,.30) calc(var(--hgb)*100%),rgba(255,255,255,.34)));--primary:color-mix(in srgb,#48484a calc(var(--hgm)*100%),color-mix(in srgb,#2d6a44 calc(var(--hgb)*100%),#3d7a54));--primary-h:color-mix(in srgb,#38383a calc(var(--hgm)*100%),color-mix(in srgb,#265d3b calc(var(--hgb)*100%),#468660));--green:color-mix(in srgb,#17703a calc(var(--hgm)*100%),color-mix(in srgb,color-mix(in srgb,#17703a calc(var(--hgf)*100%),#7fe39a) calc((1 - var(--hgk))*100%),var(--hgx)));--red:color-mix(in srgb,#b3203a calc(var(--hgm)*100%),color-mix(in srgb,color-mix(in srgb,#b3203a calc(var(--hgf)*100%),#ff8a8a) calc((1 - var(--hgk))*100%),var(--hgx)));--red-fill:color-mix(in srgb,rgba(253,232,235,.85) calc(var(--hgm)*100%),color-mix(in srgb,rgba(253,232,235,.85) calc(var(--hgb)*100%),rgba(255,107,107,.16)));--blue:color-mix(in srgb,#0b5bb5 calc(var(--hgm)*100%),color-mix(in srgb,color-mix(in srgb,#0b5bb5 calc(var(--hgf)*100%),#8cc4ff) calc((1 - var(--hgk))*100%),var(--hgx)));--orange:color-mix(in srgb,#984300 calc(var(--hgm)*100%),color-mix(in srgb,color-mix(in srgb,#984300 calc(var(--hgf)*100%),#ffb366) calc((1 - var(--hgk))*100%),var(--hgx)));--orange-fill:color-mix(in srgb,rgba(255,243,224,.78) calc(var(--hgm)*100%),color-mix(in srgb,rgba(255,243,224,.78) calc(var(--hgb)*100%),rgba(255,170,80,.13)));--yellow:color-mix(in srgb,#6f5300 calc(var(--hgm)*100%),color-mix(in srgb,color-mix(in srgb,#6f5300 calc(var(--hgf)*100%),#ffd84d) calc((1 - var(--hgk))*100%),var(--hgx)));--cyan:color-mix(in srgb,#00657a calc(var(--hgm)*100%),color-mix(in srgb,color-mix(in srgb,#00657a calc(var(--hgf)*100%),#7fd9f5) calc((1 - var(--hgk))*100%),var(--hgx)));--cyan-fill:color-mix(in srgb,rgba(222,246,251,.85) calc(var(--hgm)*100%),color-mix(in srgb,rgba(222,246,251,.85) calc(var(--hgb)*100%),rgba(90,200,250,.16)));--teal:color-mix(in srgb,#0a6b5b calc(var(--hgm)*100%),color-mix(in srgb,color-mix(in srgb,#0a6b5b calc(var(--hgf)*100%),#7fe0c6) calc((1 - var(--hgk))*100%),var(--hgx)));--focus:color-mix(in srgb,rgba(72,72,74,.50) calc(var(--hgm)*100%),color-mix(in srgb,rgba(45,106,68,.45) calc(var(--hgb)*100%),rgba(170,225,185,.55)));--label-card:color-mix(in srgb,#454548 calc(var(--hgm)*100%),color-mix(in srgb,#151517 calc(var(--hgm)*100%),color-mix(in srgb,color-mix(in srgb,#132019 calc(var(--hgf)*100%),#f3f6f1) calc((1 - var(--hgk))*100%),var(--hgx))));--card-bg:color-mix(in srgb,rgba(227,228,230,.72) calc(var(--hgm)*100%),var(--glass));--card-bg-h:color-mix(in srgb,rgba(233,234,236,.80) calc(var(--hgm)*100%),var(--glass-h));--card-edge:color-mix(in srgb,rgba(255,255,255,.55) calc(var(--hgm)*100%),var(--edge));--card-m:inset 0 2px 2px color-mix(in srgb,rgba(255,255,255,.87) calc(var(--hgm)*100%),transparent),inset 0 -2px 3px color-mix(in srgb,rgba(0,0,0,.067) calc(var(--hgm)*100%),transparent),0 2px 4px color-mix(in srgb,rgba(0,0,0,.067) calc(var(--hgm)*100%),transparent),0 12px 29px -10px color-mix(in srgb,rgba(0,0,0,.2) calc(var(--hgm)*100%),transparent);--sheen:linear-gradient(180deg,color-mix(in srgb,rgba(255,255,255,.10) calc((1 - var(--hgm))*100%),transparent),rgba(255,255,255,0) 42%),linear-gradient(155deg,color-mix(in srgb,rgba(255,255,255,.20) calc(var(--hgm)*100%),transparent),transparent 48%);--card-sheen:linear-gradient(180deg,color-mix(in srgb,rgba(255,255,255,.10) calc((1 - var(--hgm))*100%),transparent),rgba(255,255,255,0) 42%),linear-gradient(135deg,color-mix(in srgb,rgba(255,255,255,.34) calc(var(--hgm)*100%),transparent),transparent 49%,color-mix(in srgb,rgba(255,255,255,.125) calc(var(--hgm)*100%),transparent))
  --hg-ink:var(--label);--hg-muted:var(--label2);--hg-r-card:20px;--hg-r-pill:980px;--spec:inset 0 1px 0 color-mix(in srgb,rgba(255,255,255,.55) calc((1 - var(--hgm))*100%),transparent),inset 0 0 0 1px color-mix(in srgb,rgba(255,255,255,.06) calc((1 - var(--hgm))*100%),transparent),inset 0 1px 1px color-mix(in srgb,rgba(255,255,255,.62) calc(var(--hgm)*100%),transparent),inset 0 -1px 1px color-mix(in srgb,rgba(255,255,255,.22) calc(var(--hgm)*100%),transparent);--depth:0 1px 1px color-mix(in srgb,rgba(8,24,14,.06) calc((1 - var(--hgm))*100%),transparent),0 6px 16px -6px color-mix(in srgb,rgba(8,24,14,.22) calc((1 - var(--hgm))*100%),transparent),0 22px 44px -22px color-mix(in srgb,rgba(8,24,14,.32) calc((1 - var(--hgm))*100%),transparent),0 14px 30px -12px color-mix(in srgb,rgba(29,29,35,.14) calc(var(--hgm)*100%),transparent);--blur:blur(18px) saturate(1.35);
  position:relative;isolation:isolate;min-height:100vh;background:var(--bg);color:var(--label2);
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","SF Pro Display","Helvetica Neue",Inter,"Segoe UI",Roboto,system-ui,sans-serif;font-size:14px;line-height:1.47;letter-spacing:-.01em;
  padding:28px 32px 96px;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;color-scheme:dark}
.hg-app.hg-light{color-scheme:light}
/* Bokeh: static, pre-rendered, crossfaded by opacity only */
.hg-app::before,.hg-app::after{content:"";position:fixed;inset:0;pointer-events:none;z-index:-1;will-change:opacity;transform:translateZ(0)}
.hg-app::before{opacity:calc((1 - var(--hgb,0))*(1 - var(--hgm,0)));background:
    radial-gradient(ellipse 1320px 480px at 50.0% 35.7%,#324c3c 0%,transparent 80%),
    radial-gradient(ellipse 624px 552px at 9.7% 21.4%,#34553e 0%,transparent 74%),
    radial-gradient(ellipse 456px 408px at 41.0% 10.0%,#264548 0%,transparent 74%),
    radial-gradient(ellipse 576px 480px at 79.2% 34.3%,#2e4b34 0%,transparent 74%),
    radial-gradient(ellipse 360px 336px at 24.3% 60.0%,#3c6746 0%,transparent 74%),
    radial-gradient(ellipse 504px 384px at 91.0% 65.7%,#21403a 0%,transparent 74%),
    radial-gradient(ellipse 216px 216px at 54.9% 41.4%,#5c9256 0%,transparent 74%),
    radial-gradient(ellipse 168px 168px at 10.4% 27.1%,#46764d 0%,transparent 74%),
    radial-gradient(ellipse 264px 240px at 49.3% 8.6%,#326e5e 0%,transparent 74%),
    radial-gradient(ellipse 336px 288px at 96.5% 8.6%,#426248 0%,transparent 74%),
    radial-gradient(ellipse 240px 216px at 10.4% 64.3%,#193326 0%,transparent 74%),
    radial-gradient(ellipse 312px 264px at 63.2% 67.1%,#36553e 0%,transparent 74%),
    radial-gradient(ellipse 132px 132px at 38.5% 27.9%,#5b8e5a 0%,transparent 74%),
    radial-gradient(ellipse 288px 264px at 5.6% 44.3%,#274638 0%,transparent 74%)}
.hg-app::after{opacity:calc(var(--hgb,0)*(1 - var(--hgm,0)));background:
    radial-gradient(ellipse 624px 552px at 9.7% 21.4%,#9ec9a4 0%,transparent 74%),
    radial-gradient(ellipse 456px 408px at 41.0% 10.0%,#b7d8d0 0%,transparent 74%),
    radial-gradient(ellipse 576px 480px at 79.2% 34.3%,#c5dbc8 0%,transparent 74%),
    radial-gradient(ellipse 360px 336px at 24.3% 60.0%,#b4d4b6 0%,transparent 74%),
    radial-gradient(ellipse 504px 384px at 91.0% 65.7%,#cfe3d8 0%,transparent 74%),
    radial-gradient(ellipse 216px 216px at 54.9% 41.4%,#d5ebc4 0%,transparent 74%),
    radial-gradient(ellipse 168px 168px at 10.4% 27.1%,#c8e3b8 0%,transparent 74%),
    radial-gradient(ellipse 264px 240px at 49.3% 8.6%,#b9e0d2 0%,transparent 74%),
    radial-gradient(ellipse 336px 288px at 96.5% 8.6%,#d2e4c8 0%,transparent 74%),
    radial-gradient(ellipse 240px 216px at 10.4% 64.3%,#d5e6d6 0%,transparent 74%),
    radial-gradient(ellipse 312px 264px at 63.2% 67.1%,#c3dcc6 0%,transparent 74%),
    radial-gradient(ellipse 132px 132px at 38.5% 27.9%,#c6e6c4 0%,transparent 74%),
    radial-gradient(ellipse 288px 264px at 5.6% 44.3%,#cfe0d4 0%,transparent 74%)}
.hg-app ::selection{background:rgba(120,190,140,.35);color:var(--label)}
.hg-app :focus-visible{outline:2px solid var(--focus)!important;outline-offset:2px}
.hg-app svg{display:block}
.hg-container{max-width:1376px;margin:0 auto}

/* Header */
.hg-title{font-family:"SF Pro Display",-apple-system,BlinkMacSystemFont,"SF Pro Text","SF Pro Display","Helvetica Neue",Inter,"Segoe UI",Roboto,system-ui,sans-serif;font-size:30px;line-height:1.15;letter-spacing:-.026em;font-weight:700;color:var(--label);margin:0}
.hg-subtitle{font-size:13px;line-height:1.5;color:var(--label2);margin-top:6px}

/* Glass surfaces (top level): frost + crisp edge + specular top + layered depth */
.hg-toolbar-primary,.hg-trending,.hg-card,#root .hg-forlater{
  position:relative;background-color:var(--glass);background-image:var(--sheen);
  border:1px solid var(--edge);box-shadow:var(--spec),var(--depth);
  backdrop-filter:var(--blur);-webkit-backdrop-filter:var(--blur)}

/* Toolbar */
.hg-toolbar-primary{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin-top:22px;padding:8px;border-radius:18px}
.hg-toolbar-secondary{display:flex;align-items:center;flex-wrap:wrap;gap:10px 14px;padding:14px 2px 18px;border-bottom:1px solid var(--hair)}
.hg-counters{font-size:12.5px;color:var(--label2);font-variant-numeric:tabular-nums}

/* Buttons + chips: glossy glass pills, no nested blur */
.hg-button,.hg-history-button,.hg-copy-button,.hg-post-link,.hg-notes-save{
  display:inline-flex;align-items:center;justify-content:center;gap:6px;position:relative;
  min-height:34px;padding:6px 14px;border-radius:var(--hg-r-pill);
  background-color:var(--chip);background-image:linear-gradient(180deg,rgba(255,255,255,.16),rgba(255,255,255,0) 55%);
  border:1px solid var(--edge-soft);box-shadow:inset 0 1px 0 rgba(255,255,255,.45),0 1px 2px rgba(8,24,14,.10);
  color:var(--label);font-size:13px;font-weight:500;line-height:1.3;white-space:nowrap;cursor:pointer;text-decoration:none;
  transition:transform .12s ease,opacity .15s ease}
.hg-button:not(:disabled):hover,.hg-history-button:not(:disabled):hover,.hg-copy-button:hover{background-color:var(--chip-h);color:var(--label)}
.hg-button:not(:disabled):active,.hg-history-button:not(:disabled):active,.hg-copy-button:active,.hg-post-link:active{transform:scale(.97)}
.hg-button:disabled,.hg-history-button:disabled{cursor:default;opacity:.42}
.hg-ico{display:inline-flex;align-items:center;justify-content:center;margin-right:0;line-height:1;font-style:normal}
.hg-ico svg{width:15px;height:15px}
.hg-theme-btn{min-width:92px;justify-content:flex-start}
.hg-theme-swap{display:inline-grid;align-items:center;justify-items:start}
.hg-theme-swap>.hg-theme-face{grid-area:1/1;display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.hg-theme-face-dark{opacity:calc(1 - var(--hgb,0))}
.hg-theme-face-light{opacity:var(--hgb,0)}

.hg-search,.hg-select{min-height:34px;padding:6px 12px;border-radius:12px;border:1px solid var(--edge-soft);background:var(--inset);box-shadow:inset 0 1px 2px rgba(8,24,14,.10);color:var(--label);font-size:13px;outline:0}
.hg-search{flex:1 1 230px;min-width:200px}
.hg-select{flex:0 0 auto;max-width:100%;cursor:pointer}
.hg-select option{background:#f3f6f1;color:#132019}
.hg-search::placeholder,.hg-note-input::placeholder{color:var(--label3);opacity:1}
.hg-search:focus,.hg-select:focus,.hg-note-input:focus{border-color:var(--focus)!important;box-shadow:0 0 0 3px var(--focus)!important;outline:0}
.hg-feedback-button{color:var(--green)!important}
.hg-danger-button,.hg-danger-button:not(:disabled):hover{background:var(--red-fill)!important;color:var(--red)!important}
.hg-confirm-text{color:var(--red);font-weight:600}

.hg-banner{position:sticky;top:8px;z-index:50;display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;
  max-width:1376px;margin:-8px auto 16px;padding:10px 14px;border-radius:16px;font-size:13px;color:var(--label);
  background:var(--glass-strong);border:1px solid var(--edge);box-shadow:var(--spec),var(--depth);backdrop-filter:var(--blur);-webkit-backdrop-filter:var(--blur)}

/* Trending + UI notes panels */
.hg-trending{margin:44px 0 20px;padding:20px 22px;border-radius:var(--hg-r-card)}
.hg-trending-title{font-size:17px;line-height:1.3;font-weight:600;letter-spacing:-.02em;color:var(--label);margin-bottom:14px}
.hg-trend-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:10px}
.hg-trend-card{position:relative;display:block;padding:14px;border-radius:14px;color:inherit;text-decoration:none;
  background-color:var(--chip);background-image:linear-gradient(180deg,rgba(255,255,255,.12),rgba(255,255,255,0) 50%);border:1px solid var(--edge-soft);box-shadow:inset 0 1px 0 rgba(255,255,255,.4)}
a.hg-trend-card:hover,.hg-trend-link:hover{background-color:var(--chip-h)}
.hg-trend-link{cursor:pointer}
.hg-trend-title{color:var(--label);font-size:13.5px;font-weight:600;line-height:1.38;letter-spacing:-.01em}
.hg-trend-context{color:var(--label2);font-size:12.5px;line-height:1.5;margin-top:6px}
.hg-trend-x{margin-top:10px;font-size:12.5px;font-weight:600;color:var(--green)}
.hg-trend-takeaways{color:var(--label2);font-size:12.5px;line-height:1.55;margin-top:14px;padding-top:12px;border-top:1px solid var(--hair)}
.hg-trend-takeaways>span{color:var(--label);font-weight:600}
.hg-trend-takeaways a{color:var(--green);text-underline-offset:2px}

/* Slots */
.hg-slot{--slot-accent:#8e98aa;margin-top:36px;border:0;padding:0;scroll-margin-top:20px}
.hg-slot-history{position:sticky;top:8px;z-index:15;height:32px;margin:0 0 10px;display:flex;justify-content:flex-end;align-items:center;gap:0;background:transparent;border:0;box-shadow:none;pointer-events:none}
.hg-slot-history .hg-history-button{pointer-events:auto;min-height:32px;height:32px;width:auto;padding:0 14px;font-size:12.5px;border-radius:0;
  background-color:var(--glass-strong);backdrop-filter:var(--blur);-webkit-backdrop-filter:var(--blur)}
.hg-slot-history .hg-history-button:first-child{border-radius:var(--hg-r-pill) 0 0 var(--hg-r-pill);border-right:0}
.hg-slot-history .hg-history-button:last-child{border-radius:0 var(--hg-r-pill) var(--hg-r-pill) 0;border-left:1px solid var(--hair)}
.hg-slot-history .hg-history-button:not(:disabled):hover{background-color:var(--glass-strong)}
.hg-slot-header{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;justify-content:space-between;min-height:28px}
.hg-slot-title-group{display:flex;flex-wrap:wrap;gap:10px;align-items:center;min-width:0}
.hg-slot-num{flex:0 0 auto;width:24px;height:24px;border-radius:8px;display:inline-flex;align-items:center;justify-content:center;
  background:color-mix(in srgb,var(--slot-accent) 50%,#000);background-image:linear-gradient(180deg,rgba(255,255,255,.12),rgba(255,255,255,0));
  box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 1px 2px rgba(0,0,0,.2);color:#fff;font-size:12.5px;font-weight:600;line-height:1}
.hg-slot-heading{font-size:20px;font-weight:600;letter-spacing:-.022em;line-height:1.3;color:var(--label)}
.hg-rated{font-size:11.5px;font-weight:600;padding:3px 9px;border-radius:var(--hg-r-pill);background:var(--chip);border:1px solid var(--edge-soft);color:var(--green)}
.hg-slot-controls{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.hg-slot-controls>.hg-button{color:var(--label)!important}
.hg-app .hg-show-hidden-row{min-height:28px;padding:3px 11px;font-size:12px;font-weight:500;background-color:transparent;background-image:none;box-shadow:none;border-color:var(--edge-soft);color:var(--label2)!important}
.hg-app .hg-show-hidden-row:hover,.hg-app .hg-show-hidden-row[aria-pressed=true]{background-color:var(--chip);color:var(--label)!important}

/* 5-star rating: fixed hit boxes, no gaps, fixed-width hint, nothing scales -> hover never moves layout */
.hg-rate{gap:8px!important}
.hg-star-group{display:flex;gap:0;align-items:center;width:auto;justify-content:flex-start;flex:0 0 auto}
.hg-app .hg-star{flex:0 0 auto;width:24px;height:24px;padding:0;margin:0;border:0;background:transparent;box-shadow:none;cursor:pointer;backdrop-filter:none;
  display:inline-flex;align-items:center;justify-content:center;color:var(--star-off)!important;transform:none!important;filter:none!important;transition:none!important}
.hg-app .hg-star:has(svg[fill="currentColor"]){color:var(--slot-accent)!important}
.hg-app .hg-star svg{pointer-events:none}
.hg-app .hg-star-hint{flex:0 0 auto;width:208px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:13px;font-weight:500;line-height:1.4;color:var(--label2)!important}
.hg-note-preview{color:var(--label2);font-size:12px;max-width:320px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-style:italic}
.hg-note-preview button{font-size:12px;color:var(--green)!important}
.hg-note-row{margin-top:12px;gap:8px;display:flex;flex-wrap:wrap;align-items:center}
.hg-note-input{color:var(--label);background:var(--inset);border-radius:12px;font-size:13px;min-width:0;padding:8px 12px}
textarea.hg-note-input{border:1px solid var(--edge-soft)!important;line-height:1.5;box-shadow:inset 0 1px 2px rgba(8,24,14,.10)}
.hg-notes-save{font-weight:600;min-height:28px}
.hg-note-status{color:var(--label2)}
.hg-slot-meta{margin-top:6px;gap:6px;font-size:13px;color:var(--label2);display:flex;flex-wrap:wrap;align-items:center}

/* (i) trigger + tooltips */
.hg-app .hg-bang{background:var(--chip)!important;border:1px solid var(--edge-soft)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.4)!important;color:var(--label2)!important;width:22px!important;height:22px!important;border-radius:50%!important;transform:none!important;backdrop-filter:none!important}
.hg-app .hg-bang:hover,.hg-app .hg-bang:focus-visible{background:var(--chip-h)!important;color:var(--label)!important}
.hg-tooltip{position:absolute;top:calc(100% + 8px);left:0;z-index:30;width:300px;max-width:calc(100vw - 32px);padding:12px 14px;border-radius:16px;
  font-size:12.5px;line-height:1.5;color:var(--label2);background:var(--glass-strong);border:1px solid var(--edge)!important;box-shadow:var(--spec),var(--depth);backdrop-filter:var(--blur);-webkit-backdrop-filter:var(--blur)}
.hg-tooltip:before{content:"";position:absolute;left:0;right:0;bottom:100%;height:10px}
.hg-tooltip .hg-copy-button{margin-top:10px}

/* Cards */
.hg-card-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-top:14px;align-items:stretch}
.hg-card{display:flex;flex-direction:column;gap:12px;min-height:210px;padding:16px 18px 18px;border-radius:var(--hg-r-card);overflow:visible}
.hg-card:not(.is-hidden):hover{background-color:var(--glass-h);z-index:4}
.hg-card:focus-within{z-index:6}
.hg-card-head{display:flex;gap:8px;justify-content:space-between;align-items:center;flex-wrap:nowrap}
.hg-card-id{display:flex;flex-wrap:wrap;gap:6px;align-items:center;min-width:0;position:relative}
.hg-card-label,.hg-score{display:inline-flex;align-items:center;height:24px;border-radius:var(--hg-r-pill);background:var(--chip);border:1px solid var(--edge-soft);box-shadow:inset 0 1px 0 rgba(255,255,255,.4);font-size:12px;font-weight:600;line-height:1}
.hg-card-label{padding:0 9px;color:var(--label)}
.hg-score{gap:4px;padding:0 9px 0 7px;font-variant-numeric:tabular-nums;cursor:help}
.hg-card-status{padding:2px 8px;border-radius:var(--hg-r-pill);line-height:1.4;font-size:11px;font-weight:600;background:var(--chip)}
.hg-card-controls{flex:0 0 auto;display:flex;align-items:center;gap:2px}
.hg-app .hg-gem-button,.hg-app .hg-hide-button,.hg-app .hg-edit-button,.hg-app .hg-later-button{
  display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;min-height:28px;padding:0;border-radius:9px;
  background:transparent;border:1px solid transparent;box-shadow:none!important;animation:none!important;backdrop-filter:none!important;color:var(--label2);opacity:1!important;cursor:pointer}
.hg-app .hg-card-controls button:hover{background:var(--chip);color:var(--label)}
.hg-app .hg-gem-button[aria-pressed=true]{background:var(--cyan-fill)!important;border-color:transparent!important;color:var(--cyan)!important}
.hg-app .hg-nw-button[aria-pressed=true]{background:var(--orange-fill)!important;border-color:transparent!important;color:var(--orange)!important}
.hg-card-text{flex:1;font-size:15px;line-height:1.47;letter-spacing:-.012em;color:var(--label);overflow-wrap:anywhere;white-space:pre-wrap}
.hg-card-footer{display:flex;flex-wrap:nowrap;gap:8px;align-items:stretch}
.hg-post-link{flex:1 1 auto;background-color:var(--primary);background-image:linear-gradient(180deg,rgba(255,255,255,.20),rgba(255,255,255,0) 60%);border-color:rgba(255,255,255,.22);color:#fff;box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 2px 6px -2px rgba(8,40,20,.4)}
.hg-post-link:hover{background-color:var(--primary-h);color:#fff}
.hg-copy-button{flex:0 0 auto;min-width:88px}
.hg-card--nw{min-height:0!important;align-self:start;padding:10px 14px!important;flex-direction:row!important;align-items:center;gap:10px;background-color:var(--orange-fill)!important}
.hg-nw-label{flex:0 0 auto;color:var(--orange);font-size:11px;font-weight:700;white-space:nowrap;border:1px solid currentColor;border-radius:var(--hg-r-pill);padding:1px 7px}
.hg-nw-preview{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--label);font-size:13px}
.hg-hidden-placeholder{position:absolute;inset:0;z-index:5;visibility:visible;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;
  border-radius:var(--hg-r-card);background:var(--glass);border:1px dashed var(--edge);color:var(--label2);font-size:13px;backdrop-filter:var(--blur);-webkit-backdrop-filter:var(--blur)}
.is-hidden{opacity:.55}
@keyframes hgPulse{0%{opacity:0}100%{opacity:1}}

/* HC-42: per-preview instant feedback */
.hg-ip-fb{display:flex;flex-direction:column;gap:6px;margin-top:-2px}
.hg-ip-fb-row{display:flex;align-items:center;gap:6px;min-width:0}
.hg-ip-fb-in{flex:1 1 auto;min-width:0;height:32px;padding:0 12px;border-radius:999px;border:1px solid var(--edge-soft);background:var(--inset);color:var(--label);font:inherit;font-size:12.5px;outline:0;transition:border-color .15s,box-shadow .15s}
.hg-ip-fb-in::placeholder{color:var(--label3);opacity:1}
.hg-ip-fb-in:focus{border-color:var(--focus);box-shadow:0 0 0 3px var(--focus)}
.hg-ip-fb-send{appearance:none;-webkit-appearance:none;flex:0 0 auto;display:inline-flex;align-items:center;gap:4px;height:32px;padding:0 11px;border-radius:999px;border:1px solid var(--edge-soft);background:var(--glass);color:var(--label2);font:inherit;font-size:12px;font-weight:600;cursor:pointer;backdrop-filter:var(--blur);-webkit-backdrop-filter:var(--blur)}
.hg-ip-fb-send:not(:disabled){color:var(--label)}
.hg-ip-fb-send:disabled{opacity:.45;cursor:default}
.hg-ip-fb-send:focus-visible,.hg-ip-fb-del:focus-visible{outline:2px solid var(--focus);outline-offset:2px}
.hg-ip-fb-ok{flex:0 0 auto;color:var(--green,#57C4A8);font-size:12px;white-space:nowrap}
.hg-ip-fb-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:5px}
.hg-ip-fb-note{position:relative;display:flex;align-items:flex-start;gap:8px;padding:6px 8px;border-radius:12px;border:1px solid var(--edge-soft);background:var(--glass);backdrop-filter:var(--blur);-webkit-backdrop-filter:var(--blur)}
.hg-ip-fb-status{flex:0 0 auto;font-size:10.5px;font-weight:700;border:1px solid currentColor;border-radius:999px;padding:0 6px;line-height:16px;margin-top:1px;white-space:nowrap}
.hg-ip-fb-body{flex:1;min-width:0}
.hg-ip-fb-text{white-space:pre-wrap;overflow-wrap:anywhere;color:var(--label);font-size:12.5px;line-height:1.4}
.hg-ip-fb-reply{display:flex;align-items:flex-start;gap:5px;margin-top:3px;color:var(--label2);font-size:12px;white-space:pre-wrap;overflow-wrap:anywhere}
.hg-ip-fb-time{margin-top:2px;color:var(--label3);font-size:11px}
.hg-ip-fb-del{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;padding:0;border:0;border-radius:7px;background:transparent;color:var(--label2);opacity:0;cursor:pointer}
.hg-ip-fb-note:hover .hg-ip-fb-del,.hg-ip-fb-note:focus-within .hg-ip-fb-del{opacity:1}
.hg-ip-fb-del:hover{background:var(--red-fill);color:var(--red)}
@media (hover:none){.hg-ip-fb-del{opacity:.8}}
@media (max-width:560px){.hg-ip-fb-send span{display:none}.hg-ip-fb-send{padding:0 9px}}

/* UI/UX notes */
.hg-uinote{position:relative}
.hg-uinote-del{order:9;flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;padding:0;border-radius:8px;border:0;background:transparent;color:var(--label2);opacity:0;cursor:pointer}
.hg-uinote:hover .hg-uinote-del,.hg-uinote:focus-within .hg-uinote-del{opacity:1}
.hg-uinote-del:hover{background:var(--red-fill);color:var(--red)}

/* Inline-colour remap: fixed hex colours from the JSX -> themed AA tokens */
.hg-app [style*="color: rgb(34, 211, 238)"]{color:var(--cyan)!important}
.hg-app [style*="color: rgb(74, 222, 128)"],.hg-app [style*="color: rgb(124, 218, 106)"]{color:var(--green)!important}
.hg-app [style*="color: rgb(248, 113, 113)"]{color:var(--red)!important}
.hg-app [style*="color: rgb(96, 165, 250)"]{color:var(--blue)!important}
.hg-app [style*="color: rgb(234, 154, 98)"]{color:var(--orange)!important}
.hg-app [style*="color: rgb(245, 181, 68)"],.hg-app [style*="color: rgb(240, 180, 41)"],.hg-app [style*="color: rgb(250, 204, 21)"]{color:var(--yellow)!important}
.hg-app [style*="color: rgb(87, 196, 168)"]{color:var(--teal)!important}
.hg-app [style*="color: rgb(220, 226, 235)"]{color:var(--label)!important}
.hg-app [style*="color: rgb(142, 152, 170)"]{color:var(--label2)!important}
.hg-app .hg-card-status[style]{border-color:currentColor!important}
.hg-app .hg-tooltip[style]{border-top-color:var(--edge)!important}
.hg-app textarea[style]{border-color:var(--edge-soft)!important}

/* Website-only parts injected by sync-layer. #root beats sync-layer's own light/dark/mix rules. */
#root .hg-forlater{margin:16px 0 4px;border-radius:18px;border-color:var(--edge)!important;background-color:var(--glass)!important}
#root .hg-forlater-toggle{color:var(--label)!important;background:transparent!important;border-radius:18px;font-weight:600}
#root .hg-forlater-toggle:hover{background:var(--chip)!important}
#root .hg-forlater-count,#root .hg-forlater-empty,#root .hg-forlater-meta,#root .hg-forlater-dates,#root .hg-forlater-topic{color:var(--label2)!important}
#root .hg-forlater-item{background:var(--chip)!important;border:1px solid var(--edge-soft)!important;border-radius:14px;box-shadow:inset 0 1px 0 rgba(255,255,255,.4)}
#root .hg-forlater-tag{border:1px solid var(--edge-soft)!important;background:var(--chip)!important;color:var(--label)!important;border-radius:var(--hg-r-pill)}
#root .hg-forlater-text{color:var(--label)!important}
#root .hg-forlater-posted,#root .hg-later-chip{color:var(--cyan)!important}
#root .hg-later-chip{border-color:currentColor!important;background:transparent!important}
#root .hg-forlater-remove{background:transparent!important;border:1px solid var(--edge-soft)!important;color:var(--label2)!important}
#root .hg-forlater-remove:hover{background:var(--red-fill)!important;border-color:transparent!important;color:var(--red)!important}
#root .hg-later-button[aria-pressed="true"]{background:var(--cyan-fill)!important;border-color:transparent!important;color:var(--cyan)!important}
#root .hg-forlater-actions .hg-gem-button[style*="color"]{color:var(--cyan)!important}
#root .hg-hidden-row{margin-top:12px;min-height:40px;padding:6px 8px 6px 14px;border:1px dashed var(--edge)!important;border-radius:14px;background:transparent!important;color:var(--label2)!important;font-size:13px;font-weight:500}
#root .hg-card-editor textarea{background:var(--inset)!important;color:var(--label)!important;border:1px solid var(--edge-soft)!important;border-radius:12px}
#root .hg-card-editor-error{color:var(--red)!important}
#hg-sync-status{background:color-mix(in srgb,rgba(255,255,255,.72) calc(var(--hgb)*100%),rgba(30,46,36,.82))!important;background-image:none!important;border:1px solid color-mix(in srgb,rgba(255,255,255,.9) calc(var(--hgb)*100%),rgba(255,255,255,.18))!important;color:color-mix(in srgb,color-mix(in srgb,#2b3a30 calc(var(--hgf)*100%),#d5ddd7) calc((1 - var(--hgk))*100%),var(--hgx))!important;
  backdrop-filter:blur(20px) saturate(1.3)!important;-webkit-backdrop-filter:blur(20px) saturate(1.3)!important;border-radius:980px!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.4),0 4px 14px rgba(8,24,14,.18)!important}
body:has(.hg-app) .hg-bright-pop{border-radius:16px!important}

@media(max-width:1100px){.hg-card-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:760px){
  .hg-app{padding:22px 16px 72px}.hg-title{font-size:26px}.hg-subtitle{font-size:12.5px}
  .hg-select{flex:1 1 140px}.hg-search{order:2;flex:1 1 100%;min-width:0}
  .hg-counters{order:2;flex:1 1 100%}
  .hg-slot{margin-top:30px}.hg-slot-heading{font-size:18px}
  .hg-slot-controls{width:100%}
  .hg-card-grid{gap:12px}
  .hg-card{padding:14px;min-height:180px}
  .hg-trending{margin:32px 0 16px;padding:16px}
  .hg-note-input{max-width:100%!important}
}
@media(max-width:560px){
  .hg-toolbar-primary>button{flex:1 1 auto}
  .hg-card-grid,.hg-trend-grid{grid-template-columns:minmax(0,1fr)}
  .hg-card{min-height:0}
  .hg-app .hg-star-hint{width:auto;flex:1 1 0;min-width:0}
  .hg-rate{width:100%}
}
/* ===== Themes (Nov 27): White + Green = premium glass (--hgb), Metallic = brushed-silver tiles (--hgm).
   Metallic is sampled from the reference export (tanzim_drafts_draft-workspace chatgpt.site + card-material.css).
   Every Metallic colour is mixed in by --hgm, so switching crossfades once (~240ms); layers below only fade. ===== */
html.hg-bright-on body:has(.hg-app.hg-metal),body:has(.hg-app.hg-metal){background:#f2f2f4!important;color:#151517!important}
.hg-app.hg-metal{color-scheme:light}
.hg-app>.hg-container::before{content:"";position:fixed;inset:0;pointer-events:none;z-index:-1;opacity:var(--hgm,0);will-change:opacity;transform:translateZ(0);filter:blur(60px);
  background:radial-gradient(ellipse 8rem 9rem at 48% 24%,#afa0ac,transparent 85%),radial-gradient(ellipse 11rem 7rem at 15% 48%,#afb1b6,transparent 90%),radial-gradient(ellipse 10rem 12rem at 88% 70%,#c2c5cb,transparent 85%),#f6f6f7}
.hg-toolbar-primary,.hg-trending,#root .hg-forlater{transition:border-radius .24s ease}
.hg-app.hg-metal :is(.hg-toolbar-primary,.hg-trending){border-radius:26px}
#root .hg-app.hg-metal .hg-forlater{border-radius:26px}
/* Cards: metallic calendar tile = silver shell + inset face + chrome ring + fine grain */
.hg-app .hg-card:not(.hg-card--nw){isolation:isolate;background-color:var(--card-bg);background-image:var(--card-sheen);border-color:var(--card-edge);box-shadow:var(--spec),var(--depth),var(--card-m);transition:padding .24s ease,border-radius .24s ease}
.hg-app .hg-card:not(.hg-card--nw):not(.is-hidden):hover{background-color:var(--card-bg-h)}
.hg-app .hg-card:not(.hg-card--nw)::before{content:"";position:absolute;inset:52px 10px 10px;z-index:-1;pointer-events:none;border-radius:28px;border:1px solid rgba(255,255,255,.52);
  background:linear-gradient(155deg,rgba(255,255,255,.72),transparent 45%),rgba(235,235,235,.75);box-shadow:inset 0 1px 1px rgba(255,255,255,.88);opacity:var(--hgm,0)}
.hg-app .hg-card:not(.hg-card--nw)::after{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;border-radius:inherit;opacity:calc(var(--hgm,0)*.1);background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.86' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Cpath fill='%23777' filter='url(%23g)' d='M0 0h120v120H0z'/%3E%3C/svg%3E")}
.hg-card-head{position:relative}
.hg-app .hg-card:not(.hg-card--nw)>.hg-card-head::before{content:"";position:absolute;left:50%;top:-60px;width:68px;height:44px;margin-left:-34px;pointer-events:none;opacity:var(--hgm,0);
  background:radial-gradient(circle at 11px 33px,rgba(0,0,0,.2) 0 6px,transparent 7px),radial-gradient(circle at 57px 33px,rgba(0,0,0,.2) 0 6px,transparent 7px)}
.hg-app .hg-card:not(.hg-card--nw)>.hg-card-head::after{content:"";position:absolute;left:50%;top:-51px;width:50px;height:25px;margin-left:-25px;box-sizing:border-box;pointer-events:none;opacity:var(--hgm,0);
  border:4px solid transparent;border-bottom:0;border-radius:13px 13px 2px 2px;background:linear-gradient(112deg,#474b50 0%,#acb2b7 13%,#fafbfc 24%,#71777e 34%,#dce0e3 48%,#fff 58%,#656b70 76%,#cbd0d4 90%,#54585b) border-box;
  -webkit-mask:linear-gradient(#fff 0 0) padding-box,linear-gradient(#fff 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#fff 0 0) padding-box,linear-gradient(#fff 0 0);mask-composite:exclude}
.hg-app.hg-metal .hg-card:not(.hg-card--nw){padding:66px 22px 22px;border-radius:36px;min-height:244px}
.hg-app.hg-metal .hg-hidden-placeholder{border-radius:36px}
.hg-app .hg-card-text{color:var(--label-card)}
.hg-app .hg-card .hg-card-label{color:var(--label-card)}
.hg-app :is(.hg-post-link,.hg-copy-button){transition:transform .12s ease,opacity .15s ease,border-radius .24s ease}
.hg-app.hg-metal :is(.hg-post-link,.hg-copy-button){border-radius:10px}
.hg-app.hg-metal .hg-post-link{font-weight:650}
/* Joined Undo/Redo: one chrome profile across both halves */
.hg-slot-history .hg-history-button::before{content:"";position:absolute;inset:-1px;border-radius:inherit;z-index:-1;pointer-events:none;opacity:var(--hgm,0);
  background:radial-gradient(ellipse 62% 40% at 26% 3%,rgba(255,255,255,.85),transparent 80%),radial-gradient(ellipse 65% 30% at 72% 96%,rgba(245,255,255,.75),transparent 85%),linear-gradient(174deg,#c0c9ca 0%,#f9ffff 13%,#b7c2c3 35%,#849292 46%,#dce4e4 53%,#acb9ba 76%,#e6eeee 100%);
  box-shadow:inset 0 1px 1px #fff,inset 0 -1px 1px rgba(53,71,72,.5)}
.hg-app.hg-metal .hg-slot-history .hg-history-button{border-color:#899799;color:#172526!important;font-weight:650;text-shadow:0 1px 0 rgba(255,255,255,.61);box-shadow:0 2px 4px rgba(16,28,29,.22)}
.hg-app.hg-metal .hg-slot-history .hg-history-button:last-child{border-left:1px solid #899799}
.hg-app.hg-metal .hg-slot-history .hg-history-button:not(:disabled):hover{filter:brightness(1.07)}
.hg-app.hg-metal .hg-slot-history .hg-history-button:disabled{filter:saturate(.4)}
body:has(.hg-app.hg-metal) #hg-sync-status{background:rgba(72,72,74,.92)!important;border-color:rgba(255,255,255,.22)!important;color:#f2f2f4!important}

/* Themes button + menu (top right) */
.hg-container{position:relative}
.hg-title{padding-right:132px}
.hg-toolbar-primary .hg-theme-btn{display:none!important}
.hg-themes{position:absolute;top:0;right:0;z-index:60}
.hg-app .hg-themes-btn{gap:8px;min-height:36px;padding:6px 13px 6px 9px;font-weight:600;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;touch-action:manipulation}
.hg-themes-dots{display:inline-flex;align-items:center}
.hg-themes-dots>i{width:14px;height:14px;border-radius:50%;border:1px solid rgba(0,0,0,.18);box-shadow:inset 0 1px 0 rgba(255,255,255,.6)}
.hg-themes-dots>i+i{margin-left:-5px}
.hg-themes-chev{width:7px;height:7px;border-right:1.6px solid currentColor;border-bottom:1.6px solid currentColor;transform:translateY(-2px) rotate(45deg);opacity:.7;margin-left:1px;transition:transform .16s ease}
.hg-themes-btn[aria-expanded=true] .hg-themes-chev{transform:translateY(1px) rotate(225deg)}
.hg-tsw--white{background:radial-gradient(circle at 35% 30%,#fff,#e3ebe1 70%,#c9d8c8)}
.hg-tsw--green{background:radial-gradient(circle at 35% 30%,#5f9a72,#2a4a36 60%,#13221a)}
.hg-tsw--metallic{background:linear-gradient(112deg,#474b50 0%,#acb2b7 13%,#fafbfc 24%,#71777e 34%,#dce0e3 48%,#fff 58%,#656b70 76%,#cbd0d4 90%,#54585b)}
.hg-themes-menu{position:absolute;top:calc(100% + 8px);right:0;width:min(260px,calc(100vw - 32px));padding:6px;border-radius:18px;
  background:var(--glass-strong);border:1px solid var(--edge);box-shadow:var(--spec),var(--depth);backdrop-filter:var(--blur);-webkit-backdrop-filter:var(--blur);
  transform-origin:top right;animation:hgMenuIn .14s ease-out}
@keyframes hgMenuIn{from{opacity:0;transform:translateY(-4px) scale(.98)}to{opacity:1;transform:none}}
.hg-themes-head{padding:7px 10px 5px;font-size:11.5px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:var(--label2)}
.hg-themes-item{display:flex;align-items:center;gap:11px;width:100%;min-height:46px;padding:7px 10px;border:0;border-radius:12px;background:transparent;color:var(--label);font:inherit;text-align:left;cursor:pointer}
.hg-themes-item:not(:disabled):hover,.hg-themes-item:focus-visible{background:var(--chip)}
.hg-themes-item[aria-checked=true]{background:var(--chip);box-shadow:inset 0 0 0 1px var(--edge-soft)}
.hg-themes-item:disabled{cursor:default;opacity:.5}
.hg-themes-item .hg-tsw{flex:0 0 auto;width:26px;height:26px;border-radius:50%;border:1px solid rgba(0,0,0,.16);box-shadow:inset 0 1px 0 rgba(255,255,255,.65),0 1px 2px rgba(0,0,0,.12)}
.hg-tsw--bright{display:inline-flex;align-items:center;justify-content:center;background:var(--chip);color:var(--label)}
.hg-themes-txt{display:flex;flex-direction:column;gap:1px;min-width:0}
.hg-themes-name{font-size:13.5px;font-weight:600;line-height:1.25;color:var(--label)}
.hg-themes-sub{font-size:12px;line-height:1.3;color:var(--label2)}
.hg-themes-check{margin-left:auto;display:inline-flex;color:var(--green)}
.hg-themes-sep{height:1px;margin:6px 6px;background:var(--hair)}
@media(max-width:760px){.hg-title{padding-right:144px}.hg-app .hg-themes-btn{padding:6px 11px 6px 8px}
  .hg-app.hg-metal .hg-card:not(.hg-card--nw){padding:58px 16px 16px;border-radius:30px;min-height:0}
  .hg-app .hg-card:not(.hg-card--nw)::before{inset:46px 7px 7px;border-radius:24px}
  .hg-app .hg-card:not(.hg-card--nw)>.hg-card-head::before{top:-54px}.hg-app .hg-card:not(.hg-card--nw)>.hg-card-head::after{top:-45px}}
/* ===== Nov 27 · Drag and drop (all themes) — from the Silver Glass package ===== */
.hg-app .hg-card{position:relative}
.hg-slot{position:relative}
.hg-app:not(.hg-metal) .hg-card:not(.hg-card--nw){padding-top:24px}
.hg-grip{position:absolute;top:2px;left:50%;transform:translateX(-50%);z-index:3;width:64px;height:20px;padding:0;margin:0;border:0;border-radius:10px;background:transparent;cursor:grab;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;display:flex;align-items:center;justify-content:center}
.hg-grip:active{cursor:grabbing}
.hg-grip-bar{width:32px;height:4px;border-radius:2px;background:var(--label3);opacity:.5;transition:opacity .15s ease,width .15s ease}
.hg-grip:hover .hg-grip-bar,.hg-grip:focus-visible .hg-grip-bar{opacity:.85;width:40px}
.hg-grip:focus-visible{outline:2px solid var(--focus);outline-offset:1px}
.hg-app.hg-metal .hg-grip{top:6px;width:68px;height:44px;border-radius:12px}
.hg-app.hg-metal .hg-grip-bar{opacity:0!important}
.hg-app.hg-metal .hg-card:has(>.hg-grip:hover)>.hg-card-head::after{filter:brightness(1.1)}
body.hg-dragging,body.hg-dragging *{cursor:grabbing!important;-webkit-user-select:none!important;user-select:none!important}
.hg-app>.floating-draft{position:fixed;top:0;left:0;z-index:99999;pointer-events:none;transform-origin:0 0;will-change:transform;margin:0}
.floating-draft *{pointer-events:none!important}
.floating-draft>.hg-card{box-sizing:border-box;width:100%;margin:0;filter:drop-shadow(0 12px 14px rgba(0,0,0,.2))}
.hg-card-grid>.drop-placeholder{opacity:.13!important;outline:2px dashed var(--label3);outline-offset:-3px}
.hg-slot.drop-blocked{isolation:isolate;border-radius:16px;outline:2px solid #db394f;outline-offset:3px;cursor:no-drop}
.hg-slot.drop-blocked::after{content:"";position:absolute;inset:0;z-index:40;pointer-events:none;border-radius:inherit;background:rgba(224,38,66,.18)}
.floating-draft.over-blocked-slot::after{content:"Can’t drop here";position:absolute;bottom:12px;left:50%;transform:translateX(-50%);border-radius:999px;padding:5px 12px;background:#9f1730;color:#fff;white-space:nowrap;font:600 13px/1.4 Inter,system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.2);pointer-events:none}
#root .hg-forlater.drop-target{outline:3px solid var(--blue);outline-offset:2px}
/* Approve (approval is shared by the slot card and its For later copy) */
.hg-app .hg-approve-button{flex:0 0 auto}
.hg-app .hg-approve-button[aria-pressed=true]{color:var(--blue);border-color:color-mix(in srgb,var(--blue) 45%,transparent);background:color-mix(in srgb,var(--blue) 12%,var(--chip))}
/* ===== For later: saved cards are 144 x 144 tiles (all themes) ===== */
#root .hg-forlater-list:not([hidden]){display:flex;flex-wrap:wrap;align-items:flex-start;gap:12px}
#root .hg-app .hg-forlater-item[data-sg]{box-sizing:border-box;position:relative;margin:0;min-width:0;overflow:hidden;cursor:pointer;gap:8px}
#root .hg-app .hg-forlater-item[data-expanded=false]{flex:0 0 auto;width:144px;height:144px;max-width:100%;padding:30px 12px 12px!important;display:flex;flex-direction:column;justify-content:flex-start}
#root .hg-app .hg-forlater-item[data-expanded=true]{flex:1 1 100%;width:min(100%,480px);max-width:480px;padding:34px 16px 14px!important;cursor:default}
.saved-card-toggle{display:grid;grid-template-columns:1fr auto;align-items:center;gap:5px;width:100%;min-width:0;padding:0;margin:0;background:none;border:0;border-radius:8px;text-align:left;color:var(--label);font:inherit;cursor:pointer}
.saved-card-toggle:focus-visible{outline:2px solid var(--focus);outline-offset:2px}
.saved-label{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;font-weight:650;color:var(--label)}
.saved-disclosure{font-size:12px;font-weight:600;color:var(--label2)}
.saved-preview{grid-column:1/-1;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden;font-size:13px;line-height:1.45;color:var(--label-card,var(--label))}
.hg-forlater-item[data-expanded=true] .saved-preview{display:none}
.saved-details{display:flex;flex-direction:column;gap:8px;min-width:0}
.saved-details[hidden]{display:none!important}
.saved-grip{position:absolute;z-index:2;top:0;left:50%;transform:translateX(-50%);width:48px;height:26px;padding:0;margin:0;touch-action:none;cursor:grab;border:0;border-radius:8px;background:transparent}
.saved-grip::before{content:"";position:absolute;left:12px;right:12px;top:10px;height:4px;border-radius:2px;background:var(--label3);opacity:.55}
.saved-grip:hover::before{opacity:.9}
.saved-grip:focus-visible{outline:2px solid var(--focus);outline-offset:-2px}
#root .hg-forlater-item[data-sg] .hg-forlater-remove{top:4px;right:6px;width:24px;height:24px;z-index:3}
#root .hg-app>.hg-forlater-item.saved-floating{position:fixed!important;inset:0 auto auto 0;z-index:99999;width:144px;height:144px;margin:0;pointer-events:none;box-shadow:0 14px 30px -10px rgba(0,0,0,.35)!important}
.saved-floating *{pointer-events:none!important}
#root .hg-forlater-item.saved-placeholder{opacity:.22}
.hg-app.hg-metal .saved-grip::before{left:11px;right:11px;top:5px;height:14px;background:none;opacity:1;border:3px solid #85888a;border-top-color:#b6babd;border-radius:8px 8px 1px 1px;border-bottom:0;box-shadow:inset 0 1px 1px #fff,0 -1px 1px #fff}
/* ===== Silver Glass (4th theme) = Metallic tokens + the package's card-material.css ===== */
.hg-app.hg-silver :is(.hg-card,.hg-forlater-item){--shell:#e3e4e6;--face:#ebebeb;--ink:#454548;--quiet:color-mix(in srgb,#ebebeb,white 26%)}
.hg-app.hg-silver :is(.hg-card,.hg-forlater-item)[data-finish="blue"]{--shell:#549cf5;--face:#b8d9ff;--ink:#30494d;--quiet:color-mix(in srgb,#b8d9ff,white 26%)}
.hg-app.hg-silver .hg-card:not(.hg-card--nw){padding:70px 24px 24px;border-radius:36px;color:var(--ink);border:1px solid rgba(255,255,255,.55)!important;
  background:linear-gradient(135deg,rgba(255,255,255,.34),transparent 49%,rgba(255,255,255,.125)),color-mix(in srgb,var(--shell) 72%,transparent)!important;
  -webkit-backdrop-filter:blur(18px) saturate(1.24);backdrop-filter:blur(18px) saturate(1.24);
  box-shadow:inset 0 2px 2px rgba(255,255,255,.87),inset 0 -2px 3px rgba(0,0,0,.067),0 2px 4px rgba(0,0,0,.067),0 12px 29px -10px rgba(0,0,0,.2)!important;
  transition:padding .24s ease,border-radius .24s ease,background-color .3s ease}
.hg-app.hg-silver .hg-card:not(.hg-card--nw)::before{inset:54px 10px 10px;border-radius:28px;border:1px solid rgba(255,255,255,.52);opacity:1;
  background:linear-gradient(155deg,rgba(255,255,255,.72),transparent 45%),color-mix(in srgb,var(--face) 75%,transparent);box-shadow:inset 0 1px 1px rgba(255,255,255,.88)}
.hg-app.hg-silver .hg-card:not(.hg-card--nw)>.hg-card-head::before{top:-64px}
.hg-app.hg-silver .hg-card:not(.hg-card--nw)>.hg-card-head::after{top:-55px}
.hg-app.hg-silver .hg-card :is(.hg-card-text,.hg-card-label){color:var(--ink)!important}
.hg-app.hg-silver .hg-card .hg-approve-button,.hg-app.hg-silver .hg-forlater-item .hg-approve-button{background:var(--quiet)!important;color:var(--ink)!important;border:1px solid rgba(0,0,0,.133)!important;box-shadow:none!important}
.hg-app.hg-silver .hg-card[data-finish="blue"] .hg-copy-button{background:var(--quiet);color:var(--ink);border-color:rgba(0,0,0,.133)}
#root .hg-app.hg-silver .hg-forlater-item[data-sg]{isolation:isolate;color:var(--ink);border:1px solid rgba(255,255,255,.55)!important;border-radius:21px!important;
  background:linear-gradient(135deg,rgba(255,255,255,.34),transparent 49%,rgba(255,255,255,.125)),color-mix(in srgb,var(--shell) 72%,transparent)!important;
  -webkit-backdrop-filter:blur(18px) saturate(1.24);backdrop-filter:blur(18px) saturate(1.24);
  box-shadow:inset 0 2px 2px rgba(255,255,255,.87),inset 0 -2px 3px rgba(0,0,0,.067),0 2px 4px rgba(0,0,0,.067),0 12px 29px -10px rgba(0,0,0,.2)!important}
#root .hg-app.hg-silver .hg-forlater-item[data-sg]::before{content:"";position:absolute;inset:20px 5px 5px;z-index:-1;pointer-events:none;border-radius:16px;border:1px solid rgba(255,255,255,.52);
  background:linear-gradient(155deg,rgba(255,255,255,.72),transparent 45%),color-mix(in srgb,var(--face) 75%,transparent);box-shadow:inset 0 1px 1px rgba(255,255,255,.88)}
#root .hg-app.hg-silver .hg-forlater-item[data-sg] :is(.saved-label,.saved-preview,.saved-disclosure,.saved-card-toggle,.hg-forlater-text,.hg-forlater-topic,.hg-forlater-meta,.hg-forlater-dates,.hg-forlater-tag,.hg-forlater-remove){color:var(--ink)!important}
#root .hg-app.hg-silver .hg-forlater-item[data-sg] .hg-forlater-text{font-size:15px;line-height:1.55}
.hg-tsw--silver{background:linear-gradient(135deg,#fbfbfc 0%,#d4d6da 38%,#9fc3f3 68%,#549cf5 100%)}
@media(max-width:760px){
  .hg-app:not(.hg-metal) .hg-card:not(.hg-card--nw){padding-top:22px}
  .hg-app.hg-silver .hg-card:not(.hg-card--nw){padding:58px 16px 16px;border-radius:30px}
  .hg-app.hg-silver .hg-card:not(.hg-card--nw)::before{inset:46px 7px 7px;border-radius:24px}
  .hg-app.hg-silver .hg-card:not(.hg-card--nw)>.hg-card-head::before{top:-54px}
  .hg-app.hg-silver .hg-card:not(.hg-card--nw)>.hg-card-head::after{top:-45px}
  .hg-app.hg-metal .hg-grip{top:4px}}
@media(max-width:560px){.hg-app .hg-approve-button .hg-approve-label{display:none}.hg-app .hg-approve-button{padding-left:10px;padding-right:10px}}
/* ===== Nov 29 · For later monthly calendar (from for-later-calendar.patch) ===== */
#root .hg-forlater-list:not([hidden]){display:block}
.plan-cal{display:flex;flex-direction:column}
.plan-inbox{display:flex;align-items:flex-start;flex-wrap:wrap;gap:10px;min-height:72px;padding:10px;border:1px dashed var(--edge-soft);border-radius:16px;background:color-mix(in srgb,var(--chip) 55%,transparent)}
.plan-caption{display:block;width:100%;font-size:13px;font-weight:650;color:var(--label)}
.plan-hint{margin-left:6px;font-size:12px;font-weight:500;color:var(--label2)}
.plan-inbox .hg-forlater-empty{width:100%;padding:0}
.plan-nav{display:flex;align-items:center;flex-wrap:wrap;gap:10px;margin:16px 0 8px}
.plan-nav .hg-button{min-width:34px;min-height:32px;justify-content:center;font-size:16px;line-height:1}
.plan-month{min-width:9.5em;text-align:center;font-size:14px;font-weight:650;color:var(--label)}
.plan-other{font-size:12px;color:var(--label2)}
.plan-scroll{overflow-x:auto;padding:2px 2px 6px}
.plan-grid{display:grid;grid-template-columns:repeat(7,minmax(128px,1fr));gap:6px}
.plan-weekday{padding:4px 8px;font-size:12px;font-weight:600;color:var(--label2)}
.plan-day{position:relative;display:flex;flex-direction:column;gap:6px;min-width:0;min-height:96px;padding:6px;border:1px solid var(--edge-soft);border-radius:12px;background:color-mix(in srgb,var(--chip) 40%,transparent)}
.plan-day>.plan-caption{font-size:12px;font-weight:600;color:var(--label2)}
.plan-day.plan-today>.plan-caption{color:var(--blue)}
[data-plan-day].plan-over{outline:2px solid #529af1;outline-offset:-2px;background:rgba(82,139,205,.14)}
#root .hg-app .plan-day .hg-forlater-item[data-expanded=false]{flex:0 0 auto;width:100%;height:92px;padding:24px 10px 8px!important;border-radius:14px!important}
.plan-day .hg-forlater-item[data-expanded=false] .saved-preview{-webkit-line-clamp:2;font-size:12px}
#root .hg-app.hg-silver .plan-day .hg-forlater-item[data-sg]::before{inset:18px 4px 4px;border-radius:11px}
#root .hg-app .plan-day .hg-forlater-item[data-expanded=true]{position:relative;z-index:30;flex:0 0 auto;width:340px;max-width:none}
#root .hg-app .plan-day:is([data-col="4"],[data-col="5"],[data-col="6"]) .hg-forlater-item[data-expanded=true]{margin-left:calc(100% - 340px)!important}
.plan-date{display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;font-size:12px;color:var(--label2)}
.plan-date input{font:inherit;font-size:13px;color:var(--label);background:var(--chip);border:1px solid var(--edge-soft);border-radius:8px;padding:4px 8px}
.plan-date small{flex-basis:100%;font-size:11.5px}
/* Nov 29 · expanded card: main text in its own inset glass box, one title, quieter planning section */
#root .hg-app .hg-forlater-item[data-sg] .saved-details{gap:12px;margin-top:4px}
#root .hg-app .hg-forlater-item[data-sg] .saved-details .hg-forlater-tag{display:none}
#root .hg-app .hg-forlater-item[data-sg] .saved-details>.hg-forlater-meta{font-size:11.5px;letter-spacing:.01em}
#root .hg-app .hg-forlater-item[data-sg] .saved-details>.hg-forlater-meta:empty{display:none}
#root .hg-app .hg-forlater-item[data-sg] .saved-details>.hg-forlater-topic{font-size:12.5px;line-height:1.45;margin-top:-6px}
#root .hg-app .hg-forlater-item[data-sg] .saved-details>.hg-forlater-text{display:block;margin:0;padding:14px 16px;border-radius:14px;border:1px solid var(--edge-soft);background:color-mix(in srgb,var(--chip) 72%,transparent);box-shadow:inset 0 1px 0 rgba(255,255,255,.4),0 1px 3px rgba(0,0,0,.06);-webkit-backdrop-filter:blur(10px) saturate(1.1);backdrop-filter:blur(10px) saturate(1.1);font-size:14.5px;line-height:1.6;white-space:pre-wrap;overflow-wrap:anywhere}
#root .hg-app.hg-silver .hg-forlater-item[data-sg] .saved-details>.hg-forlater-text{background:linear-gradient(180deg,rgba(255,255,255,.78),rgba(240,243,247,.62));border-color:rgba(150,160,175,.38);box-shadow:inset 0 1px 0 #fff,inset 0 -1px 0 rgba(140,150,165,.18),0 1px 3px rgba(40,50,70,.08)}
#root .hg-app .hg-forlater-item[data-sg] .saved-details textarea{border-radius:14px;padding:12px 14px}
#root .hg-app .hg-forlater-item[data-sg] .saved-plan{display:flex;flex-direction:column;gap:6px;padding:10px 12px;border-radius:12px;background:color-mix(in srgb,var(--chip) 30%,transparent);border:1px dashed color-mix(in srgb,var(--edge-soft) 80%,transparent);font-size:12px;color:var(--label2)}
#root .hg-app .hg-forlater-item[data-sg] .saved-plan .hg-forlater-dates{font-size:11.5px}
#root .hg-app .hg-forlater-item[data-sg] .saved-plan:empty{display:none}
#root .hg-app .hg-forlater-item[data-sg] .saved-details>.hg-forlater-actions{margin-top:2px}
/* Nov 29 (t294u) · trimmed expanded card: no type/topic lines, no planning note, saved line at the very bottom */
#root .hg-app .hg-forlater-item[data-sg] .saved-details>:is(.hg-forlater-meta,.hg-forlater-topic),#root .hg-app .hg-forlater-item[data-sg] .plan-date small{display:none}
#root .hg-app .hg-forlater-item[data-sg] .saved-plan{padding:8px 12px}
#root .hg-app .hg-forlater-item[data-sg] .saved-details>.hg-forlater-dates.saved-footnote{margin-top:-2px;padding:6px 2px 0;border-top:1px solid color-mix(in srgb,var(--edge-soft) 70%,transparent);font-size:10.5px;line-height:1.4;color:var(--label2);opacity:.75}
/* Nov 29 (t295u) · bottom row: saved line left, Posting date picker bottom-right */
#root .hg-app .hg-forlater-item[data-sg] .saved-foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 10px;margin-top:-2px;padding-top:8px;border-top:1px solid color-mix(in srgb,var(--edge-soft) 70%,transparent)}
#root .hg-app .hg-forlater-item[data-sg] .saved-foot>.hg-forlater-dates{flex:1 1 140px;min-width:0;margin:0;padding:0;border:0;font-size:10.5px;line-height:1.4;color:var(--label2);opacity:.75}
#root .hg-app .hg-forlater-item[data-sg] .saved-foot>.plan-date{flex:0 0 auto;margin-left:auto;gap:0}
#root .hg-app .hg-forlater-item[data-sg] .saved-foot .plan-date-label{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
#root .hg-app .hg-forlater-item[data-sg] .saved-foot .plan-date input{font-size:12px;padding:3px 6px}
/* Nov 29 (t296u) · approval glow — Silver Glass only. Stack inside .hg-app: backdrops (-3/-2) < light (-1) < all content. */
.hg-app[data-approval-light="on"]{position:relative;isolation:isolate}
.hg-app[data-approval-light="on"]::before,.hg-app[data-approval-light="on"]::after{z-index:-3}
.hg-app[data-approval-light="on"]>.hg-container::before{z-index:-2}
.approval-light-layer{display:none}
.hg-app[data-approval-light="on"]>.approval-light-layer{display:block;position:absolute;inset:0;z-index:-1;overflow:hidden;pointer-events:none;border-radius:inherit}
.approval-light-source{position:absolute;top:0;left:0;opacity:0;transition:opacity 180ms cubic-bezier(.23,1,.32,1)}
.approval-light-source.is-lit{opacity:1}
.approval-light-source::before{content:"";position:absolute;width:300vmax;aspect-ratio:1;transform:translate(-50%,-50%);background:repeating-conic-gradient(from 12deg,transparent 0deg 15deg,rgb(67 150 255/7%) 19deg,rgb(67 150 255/2%) 24deg,transparent 28deg 45deg);-webkit-mask-image:radial-gradient(circle closest-side,#000 0%,rgb(0 0 0/65%) 38%,transparent 100%);mask-image:radial-gradient(circle closest-side,#000 0%,rgb(0 0 0/65%) 38%,transparent 100%)}
.approval-light-source::after{content:"";position:absolute;width:var(--card-width);height:var(--card-height);transform:translate(-50%,-50%);border-radius:var(--card-radius,20px);box-shadow:0 0 12px 3px rgb(63 151 255/45%),0 0 38px 10px rgb(53 139 255/23%)}
@media(prefers-reduced-motion:reduce){.approval-light-source{transition:none!important}}
/* Nov 30 (t300u) · no drag handles: drag the card or tile itself (long-press on touch). Grips stay for keyboard only. */
.hg-app .hg-grip,.hg-app .saved-grip{position:absolute!important;width:1px!important;height:1px!important;min-width:0!important;min-height:0!important;padding:0!important;margin:0!important;overflow:hidden!important;clip:rect(0 0 0 0)!important;clip-path:inset(50%)!important;border:0!important;opacity:0!important}
.hg-app .hg-grip::before,.hg-app .hg-grip::after,.hg-app .saved-grip::before,.hg-app .saved-grip::after{display:none!important}
.hg-app .hg-card:not(.hg-card--nw)>.hg-card-head::before,.hg-app .hg-card:not(.hg-card--nw)>.hg-card-head::after{display:none!important}
.hg-app .hg-card[data-card-id]{cursor:grab}
.hg-app .hg-card[data-card-id] :is(.hg-card-text,button,a,input,textarea,select,label){cursor:auto}
.hg-app .hg-card[data-card-id] :is(button,a,label){cursor:pointer}
.hg-app .hg-card[data-card-id] .hg-card-text{cursor:text}
.hg-app.hg-metal .hg-card:not(.hg-card--nw){padding-top:36px!important}
.hg-app.hg-metal .hg-card:not(.hg-card--nw)::before{top:16px!important}
#root .hg-app .hg-forlater-item[data-sg][data-expanded=false]{cursor:grab;-webkit-user-select:none;user-select:none}
#root .hg-app .hg-forlater-item[data-sg][data-expanded=false] .saved-card-toggle{cursor:grab}
.plan-cal-toggle{display:flex;align-items:center;gap:10px;width:100%;margin:14px 0 0;padding:9px 14px;border:1px solid var(--edge-soft);border-radius:14px;background:color-mix(in srgb,var(--chip) 55%,transparent);color:var(--label);font:inherit;font-size:13px;font-weight:650;cursor:pointer;text-align:left;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
.plan-cal-toggle:hover{background:color-mix(in srgb,var(--chip) 80%,transparent)}
.plan-cal-toggle:focus-visible{outline:2px solid var(--focus);outline-offset:2px}
.plan-cal-month{font-weight:500;color:var(--label2);font-size:12px}
.plan-cal-chev{margin-left:auto;transition:transform .18s ease}
.plan-cal[data-cal-open="true"] .plan-cal-chev{transform:rotate(180deg)}
.plan-cal-body[hidden]{display:none!important}

/* Dec 14, 2026: multi-image (i) panel (CONTEXT.imgs) */
.hg-imgs{margin-top:10px;display:grid;grid-template-columns:1fr 1fr;gap:10px;max-height:min(62vh,640px);overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:2px}
.hg-imgs-item{display:flex;flex-direction:column;gap:6px;min-width:0;padding:6px;border-radius:14px;background:rgba(255,255,255,.05);border:1px solid var(--edge)}
.hg-app.hg-light .hg-imgs-item{background:rgba(255,255,255,.55)}
.hg-imgs-img{display:block;width:100%;height:auto;aspect-ratio:4/5;object-fit:cover;border-radius:10px;background:none;pointer-events:auto!important;-webkit-touch-callout:default!important;-webkit-user-select:auto!important;user-select:auto!important;position:relative;z-index:2}
.hg-imgs-name{font-size:11.5px;font-weight:600;color:var(--hg-ink);line-height:1.3;overflow-wrap:anywhere}
.hg-imgs-actions{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.hg-imgs-actions .hg-button{font-size:11.5px;padding:4px 8px;min-height:28px;text-decoration:none}
@media (max-width:420px){.hg-imgs{grid-template-columns:1fr 1fr;gap:8px}}
/* Dec 21, 2026: Slot 3 category previews, optional wide (16:10) + Open link */
.hg-imgs-img--wide{aspect-ratio:16/10;object-fit:contain;background:#fff}
a.hg-imgs-namelink{text-decoration:underline;text-underline-offset:2px;color:var(--hg-ink)}
/* Nov 30 · X-style post cards (dark, like X's post view) */
.xc-wrap{display:flex;flex-direction:column;gap:6px;min-width:0}
.xc-photo{display:block;width:100%;height:auto;max-width:100%;border-radius:16px;margin:0;background:none;pointer-events:auto;-webkit-touch-callout:default;-webkit-user-select:auto;user-select:auto;position:relative;z-index:2}
#root .hg-app .xc-photo,#root .hg-app .hg-ctx-tip--xcard .xc-photo{-webkit-touch-callout:default!important;-webkit-user-select:auto!important;user-select:auto!important;pointer-events:auto!important}
.xc-card{display:flex;flex-direction:column;gap:10px;padding:14px 16px 12px;border-radius:16px;background:#000;border:1px solid #2f3336;color:#e7e9ea;text-decoration:none;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;box-shadow:0 1px 2px rgba(0,0,0,.25),0 8px 24px -12px rgba(0,0,0,.45);transition:border-color .15s ease,background-color .15s ease;min-width:0;text-align:left}
.xc-card:hover{background:#080808;border-color:#3e4144}
.xc-card:focus-visible{outline:2px solid #1d9bf0;outline-offset:2px}
.xc-head{display:flex;align-items:center;gap:10px;min-width:0}
.xc-avatar{position:relative;flex:0 0 auto;width:40px;height:40px;border-radius:50%;overflow:hidden;background:#1d9bf0;display:inline-flex;align-items:center;justify-content:center}
.xc-avatar img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.xc-initial{color:#fff;font-weight:700;font-size:17px}
.xc-who{display:flex;flex-direction:column;min-width:0;line-height:1.25}
.xc-name-row{display:flex;align-items:center;gap:3px;min-width:0}
.xc-name{font-weight:700;font-size:15px;color:#e7e9ea;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.xc-tick{flex:0 0 auto;width:18px;height:18px;fill:#1d9bf0}
.xc-handle{font-size:14px;color:#71767b;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.xc-logo{flex:0 0 auto;margin-left:auto;width:18px;height:18px;fill:#e7e9ea;opacity:.9}
.xc-text{font-size:15px;line-height:1.4;color:#e7e9ea;white-space:pre-wrap;overflow-wrap:anywhere}
.xc-text.xc-oneline{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.xc-time{font-size:14px;color:#71767b;padding-bottom:10px;border-bottom:1px solid #2f3336}
.xc-metrics{display:flex;flex-wrap:wrap;align-items:center;gap:6px 16px;font-size:13px;color:#71767b}
.xc-metric{display:inline-flex;align-items:center;gap:4px}
.xc-ico{width:17px;height:17px;fill:currentColor}
.xc-asof{margin-left:auto;font-size:11.5px;color:#71767b;opacity:.85}
.xc-open{font-size:12.5px;color:#1d9bf0}
.xc-compact{gap:8px;padding:12px 14px}
.xc-compact .xc-avatar{width:32px;height:32px}
.xc-compact .xc-initial{font-size:14px}
.xc-note{font-size:12.5px;line-height:1.4;color:var(--hg-muted,var(--label2));white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 4px}
.hg-trend-grid .xc-wrap{min-width:0}
/* Dec 3: (i) source-post popover — locked dark X card in every theme (light, dark, white, green, metallic, silver) */
.hg-tooltip.hg-ctx-tip{z-index:50}
.hg-tooltip.hg-ctx-tip--imgs{width:min(420px,calc(100vw - 32px));max-width:min(420px,calc(100vw - 32px))}
.hg-tooltip.hg-ctx-tip::before{content:"";position:absolute;left:-2px;right:-2px;top:-12px;height:12px;background:transparent}
[data-ctx-wrap]{position:relative;z-index:20}
[data-ctx-wrap]:has(.hg-ctx-tip){z-index:50}
#root .hg-app .hg-tooltip.hg-ctx-tip--xcard,
#root .hg-app.hg-light .hg-tooltip.hg-ctx-tip--xcard,
#root .hg-app.hg-metal .hg-tooltip.hg-ctx-tip--xcard,
#root .hg-app.hg-silver .hg-tooltip.hg-ctx-tip--xcard{
  width:min(392px,calc(100vw - 32px));max-width:min(392px,calc(100vw - 32px));padding:10px;
  background:#16181c!important;background-image:none!important;border:1px solid #2f3336!important;color:#e7e9ea!important;
  box-shadow:0 0 0 1px rgba(255,255,255,.06),0 16px 44px rgba(0,0,0,.55)!important;
  backdrop-filter:none!important;-webkit-backdrop-filter:none!important;filter:none!important;border-radius:16px;color-scheme:dark
}
#root .hg-app .hg-ctx-tip--xcard .xc-card,
#root .hg-app.hg-light .hg-ctx-tip--xcard .xc-card,
#root .hg-app.hg-metal .hg-ctx-tip--xcard .xc-card,
#root .hg-app.hg-silver .hg-ctx-tip--xcard .xc-card,
#root .hg-app .hg-ctx-tip--xcard .xc-card:hover{
  background:#000!important;background-image:none!important;border:1px solid #2f3336!important;color:#e7e9ea!important;
  box-shadow:0 0 0 1px rgba(255,255,255,.04),0 8px 24px rgba(0,0,0,.28)!important;
  backdrop-filter:none!important;-webkit-backdrop-filter:none!important;filter:none!important;text-shadow:none!important;text-decoration:none!important
}
#root .hg-app .hg-ctx-tip--xcard .xc-card:hover{border-color:#3e4144!important;background:#000!important}
#root .hg-app .hg-ctx-tip--xcard :is(.xc-name,.xc-text,.xc-initial,.xc-logo){color:#e7e9ea!important;fill:#e7e9ea!important}
#root .hg-app .hg-ctx-tip--xcard :is(.xc-handle,.xc-time,.xc-metrics,.xc-metric,.xc-asof){color:#71767b!important}
#root .hg-app .hg-ctx-tip--xcard .xc-ico{fill:#71767b!important;color:#71767b!important}
#root .hg-app .hg-ctx-tip--xcard .xc-tick{fill:#1d9bf0!important}
#root .hg-app .hg-ctx-tip--xcard .xc-time{border-bottom-color:#2f3336!important}
#root .hg-app .hg-ctx-tip--xcard .xc-text{white-space:pre-wrap!important;overflow-wrap:anywhere}
#root .hg-app .hg-ctx-tip--xcard .xc-note{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#8b98a5!important;padding:8px 4px 0;font-size:12.5px}
#root .hg-app .hg-ctx-tip--xcard .xc-asof{flex-basis:100%;margin-left:0;text-align:right}
#root .hg-app .hg-ctx-tip--xcard .hg-copy-button,
#root .hg-app.hg-light .hg-ctx-tip--xcard .hg-copy-button,
#root .hg-app.hg-metal .hg-ctx-tip--xcard .hg-copy-button,
#root .hg-app.hg-silver .hg-ctx-tip--xcard .hg-copy-button{
  margin-top:8px;background:#1e2024!important;background-image:none!important;color:#e7e9ea!important;
  border:1px solid #3e4144!important;box-shadow:none!important;filter:none!important;text-shadow:none!important
}
#root .hg-app .hg-ctx-tip--xcard .hg-copy-button:hover{background:#2a2d32!important;color:#fff!important;border-color:#5b5e62!important}
/* Also lock Trending X cards so light/metallic themes cannot wash them out */
#root .hg-app .xc-card,
#root .hg-app.hg-light .xc-card,
#root .hg-app.hg-metal .xc-card,
#root .hg-app.hg-silver .xc-card{
  background:#000!important;background-image:none!important;border:1px solid #2f3336!important;color:#e7e9ea!important;
  box-shadow:0 0 0 1px rgba(255,255,255,.04),0 8px 24px rgba(0,0,0,.28)!important;
  backdrop-filter:none!important;-webkit-backdrop-filter:none!important;filter:none!important;text-decoration:none!important
}
#root .hg-app .xc-card :is(.xc-name,.xc-text,.xc-initial){color:#e7e9ea!important}
#root .hg-app .xc-card :is(.xc-handle,.xc-time,.xc-metrics,.xc-metric,.xc-asof){color:#71767b!important}
#root .hg-app .xc-card .xc-logo{fill:#e7e9ea!important}
#root .hg-app .xc-card .xc-tick{fill:#1d9bf0!important}
#root .hg-app .xc-card .xc-ico{fill:#71767b!important}

/* Nov 30 · Approve = icon-only Hugeicons gem (SketchIcon); approved = blue, gem filled */
.hg-app .hg-approve-button.hg-approve-gem{width:34px;min-width:34px;height:32px;padding:0!important;justify-content:center;gap:0}
.hg-app .hg-approve-button.hg-approve-gem .hg-approve-label{display:none!important}
.hg-app .hg-approve-button.hg-approve-gem svg{width:17px;height:17px}
.hg-app .hg-approve-button.hg-approve-gem[aria-pressed=true]{color:var(--blue)!important;border-color:color-mix(in srgb,var(--blue) 45%,transparent)!important;background:color-mix(in srgb,var(--blue) 14%,var(--chip))!important}
.hg-app .hg-approve-button.hg-approve-gem[aria-pressed=true] svg path{fill:color-mix(in srgb,var(--blue) 30%,transparent)}
.hg-app .hg-approve-button.hg-approve-gem[aria-pressed=true] svg path:first-child{fill:color-mix(in srgb,var(--blue) 55%,transparent)}
@media(prefers-reduced-motion:reduce){.hg-app *{animation-duration:.01ms!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}
/* Tip bar (Dec 11, 2026): daily tip in the old filter bar's glass row */
.hg-toolbar-primary.hg-tipbar{flex-wrap:nowrap;gap:6px;z-index:45}
.hg-tipbar-main{flex:1 1 auto;min-width:0;display:flex;align-items:center;gap:9px;min-height:34px;padding:6px 10px;border:0;border-radius:12px;background:transparent;color:var(--label);font:inherit;text-align:left;cursor:pointer}
.hg-tipbar-main:hover,.hg-tipbar-main[aria-expanded=true]{background:var(--chip)}
.hg-tipbar-main:focus-visible,.hg-tipbar-btn:focus-visible,.hg-tip-link:focus-visible{outline:2px solid var(--focus, #22D3EE);outline-offset:1px}
.hg-tipbar-bulb{display:inline-flex;flex:0 0 auto;color:#F5B544}
.hg-tipbar-label{flex:0 0 auto;font-size:11px;font-weight:650;letter-spacing:.05em;text-transform:uppercase;color:var(--label2);white-space:nowrap}
.hg-tipbar-text{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13.5px;color:var(--label)}
.hg-tipbar-nav{display:inline-flex;gap:2px;flex:0 0 auto}
.hg-tipbar-btn{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;gap:5px;min-width:32px;height:32px;padding:0 7px;border:1px solid transparent;border-radius:10px;background:transparent;color:var(--label2);font:inherit;font-size:12.5px;cursor:pointer}
.hg-tipbar-btn:hover{background:var(--chip);color:var(--label)}
.hg-tipbar-more{border-color:var(--edge-soft);white-space:nowrap}
.hg-tip-link{display:inline-flex;align-items:center;gap:3px;margin-left:6px;padding:1px 7px 1px 5px;border-radius:980px;border:1px solid var(--edge-soft);color:var(--label2)!important;font-size:11.5px;line-height:1.5;text-decoration:none;white-space:nowrap;vertical-align:1px;flex:0 0 auto}
.hg-tip-link:hover{background:var(--chip);color:var(--label)!important}
.hg-tipbar-link{margin-left:0}
.hg-tips-panel{position:absolute;left:0;right:0;top:calc(100% + 8px);z-index:58;display:flex;flex-direction:column;max-height:min(72vh,600px);border-radius:18px;overflow:hidden;
  background-color:color-mix(in srgb,var(--bg) 72%,var(--glass-strong));background-image:linear-gradient(var(--glass-strong),var(--glass-strong));border:1px solid var(--edge);box-shadow:var(--spec),var(--depth);backdrop-filter:var(--blur);-webkit-backdrop-filter:var(--blur);
  transform-origin:top center;animation:hgMenuIn .14s ease-out;color:var(--label)}
.hg-tips-head{display:flex;align-items:center;gap:10px;padding:10px 10px 8px 14px;border-bottom:1px solid var(--hair)}
.hg-tips-title{display:inline-flex;align-items:center;gap:7px;font-size:14px;font-weight:650;color:var(--label)}
.hg-tips-title svg{color:#F5B544}
.hg-tips-count{margin-left:auto;font-size:12px;color:var(--label2);font-variant-numeric:tabular-nums}
.hg-tips-scroll{overflow:auto;overscroll-behavior:contain;padding:6px 10px 10px;-webkit-overflow-scrolling:touch}
.hg-tips-top{margin:4px 0 6px;padding:4px 4px 6px;border-radius:14px;background:color-mix(in srgb,#F5B544 12%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,#F5B544 35%,transparent)}
.hg-tips-cat{padding:8px 8px 3px;font-size:11px;font-weight:650;letter-spacing:.05em;text-transform:uppercase;color:var(--label2)}
.hg-tips-list{list-style:none;margin:0;padding:0}
.hg-tip-item{display:flex;gap:10px;align-items:flex-start;padding:6px 8px;border-radius:10px;font-size:13.5px;line-height:1.45;color:var(--label)}
.hg-tip-item:hover{background:var(--chip)}
.hg-tip-num{flex:0 0 auto;min-width:26px;font-size:11.5px;font-weight:650;color:var(--label2);font-variant-numeric:tabular-nums;padding-top:2px;text-align:right}
.hg-tip-txt{min-width:0;overflow-wrap:anywhere}
.hg-tips-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border-top:1px solid var(--hair)}
.hg-tips-page{display:inline-flex;align-items:center;gap:5px;font-size:13px!important}
.hg-tips-pageno{font-size:12px;color:var(--label2);font-variant-numeric:tabular-nums}
@media(max-width:760px){
  .hg-tipbar-label{display:none}
  .hg-tipbar-link span{display:none}
  .hg-tipbar-link{padding:4px 6px}
}
@media(max-width:560px){
  .hg-toolbar-primary.hg-tipbar>button{flex:0 0 auto}
  .hg-toolbar-primary.hg-tipbar>.hg-tipbar-main{flex:1 1 auto}
  .hg-tipbar-more span{display:none}
  .hg-tipbar-text{font-size:13px}
  .hg-tips-panel{max-height:min(76vh,600px)}
}
/* Dec 15, 2026 · Reply drafts section (liquid glass, themed via the existing --hgb variables) */
.rd-section{display:block}
.rd-title{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}
.rd-count{font-size:12px;font-weight:500;color:var(--label3)}
.rd-hint{font-size:12.5px;color:var(--label2);margin:2px 0 12px}
.rd-empty{padding:18px 16px;border-radius:var(--hg-r-card);background:var(--glass);border:1px solid var(--edge-soft);box-shadow:var(--spec);color:var(--label2);font-size:13px;text-align:center}
.rd-list{display:flex;flex-direction:column;gap:12px}
.rd-card{position:relative;padding:14px 44px 14px 16px;border-radius:var(--hg-r-card);background:var(--card-bg,var(--glass));border:1px solid var(--card-edge,var(--edge-soft));box-shadow:var(--spec);color:var(--label);transition:opacity .18s ease}
.rd-card.rd-replied{opacity:.55}
.rd-card.rd-replied:hover,.rd-card.rd-replied:focus-within{opacity:.85}
.rd-head{display:flex;align-items:center;gap:10px;min-width:0}
.rd-popwrap{position:relative;display:inline-block;width:22px;height:22px;flex:0 0 auto}
.rd-bang{background:transparent;color:var(--label2);border:1px solid var(--edge-soft);border-radius:999px;width:22px;height:22px;padding:0;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}
.rd-pop{z-index:40}
.rd-who{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:1px}
.rd-name{font-weight:600;color:var(--label);font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rd-handle{font-weight:400;color:var(--label3)}
.rd-link{font-size:12px;color:var(--label2);text-decoration:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block}
.rd-link:hover{text-decoration:underline}
.rd-tick{flex:0 0 auto;display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:var(--hg-r-pill);border:1px solid var(--edge-soft);background:var(--chip);color:var(--label2);font-size:12px;font-weight:500;cursor:pointer;user-select:none}
.rd-tick input{position:absolute;opacity:0;width:1px;height:1px;margin:0}
.rd-tick .hg-ico{opacity:.35}
.rd-tick.on{color:var(--green,#4ADE80);border-color:currentColor}
.rd-tick.on .hg-ico{opacity:1}
.rd-tick:focus-within{outline:2px solid var(--focus);outline-offset:2px}
.rd-expand{display:flex;align-items:center;gap:10px;width:100%;margin-top:10px;padding:8px 12px;border-radius:12px;border:1px solid var(--edge-soft);background:var(--inset);color:var(--label);font:inherit;font-size:13px;text-align:left;cursor:pointer}
.rd-preview{flex:1 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--label2)}
.rd-card[data-expanded="true"] .rd-preview{color:var(--label);font-weight:600}
.rd-chev{flex:0 0 auto;font-size:12px;color:var(--label3)}
.rd-body{margin-top:8px;padding:12px 14px;border-radius:14px;background:var(--inset);border:1px solid var(--edge-soft);max-height:70vh;overflow:auto;-webkit-overflow-scrolling:touch}
.rd-md{font-size:13px;line-height:1.55;color:var(--label);overflow-wrap:anywhere}
.rd-md p{margin:0 0 6px;white-space:pre-wrap}
.rd-md p.rd-h{margin:12px 0 4px}
.rd-md p.rd-h:first-child{margin-top:0}
.rd-md strong{font-weight:700;color:var(--label)}
.rd-md ul{margin:2px 0 8px;padding-left:20px}
.rd-md li{margin:2px 0}
.rd-md li.rd-sub{margin-left:16px}
.rd-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
.rd-reply{display:block;width:100%;margin-top:10px;box-sizing:border-box;resize:vertical}
@media (max-width:560px){.rd-card{padding:12px 40px 12px 12px}.rd-head{flex-wrap:wrap}.rd-who{flex:1 1 calc(100% - 40px)}.rd-tick{margin-left:32px}}
/* Dec 15, 2026 · HC-23 dismiss x on Reply drafts cards + Undo toast */
.rd-card{transition:opacity .22s ease,transform .22s ease}
.rd-card.rd-leaving{opacity:0!important;transform:scale(.97);pointer-events:none}
.rd-x{position:absolute;top:8px;right:8px;z-index:3;display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;padding:0;border-radius:999px;border:1px solid var(--edge-soft);background:var(--chip);color:var(--label2);cursor:pointer;opacity:.8;transition:opacity .15s ease,background .15s ease,color .15s ease}
.rd-card:hover .rd-x,.rd-x:focus-visible{opacity:1}
.rd-x:hover{background:var(--red-fill);border-color:transparent;color:var(--red);opacity:1}
.rd-x:focus-visible{outline:2px solid var(--focus);outline-offset:2px}
.rd-undo{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:2000;display:flex;align-items:center;gap:14px;padding:9px 10px 9px 16px;border-radius:14px;background:var(--glass-strong);-webkit-backdrop-filter:blur(18px) saturate(160%);backdrop-filter:blur(18px) saturate(160%);border:1px solid var(--edge-soft);box-shadow:var(--spec),0 8px 28px #0004;color:var(--label);font-size:13px;font-weight:500;max-width:90vw;animation:rdUndoIn .2s ease}
.rd-undo button{font:inherit;font-weight:600;padding:4px 12px;border-radius:999px;border:1px solid var(--edge-soft);background:var(--chip);color:var(--label);cursor:pointer}
.rd-undo button:hover{background:var(--chip-h,var(--chip))}
@keyframes rdUndoIn{from{opacity:0;transform:translate(-50%,8px)}to{opacity:1;transform:translate(-50%,0)}}
@media (prefers-reduced-motion:reduce){.rd-card,.rd-undo{transition:none;animation:none}}/* Dec 21, 2026 · HC-26 Reply drafts moved to a header tab + native X-feed UI with top-left Grok breakdown button */
.hg-title.hg-title-tabs{flex-wrap:wrap;row-gap:8px;column-gap:10px}
.hg-brand-name{white-space:nowrap}
.hg-view-tabs{display:inline-flex;align-items:center;gap:2px;padding:3px;margin-left:6px;border-radius:999px;background:var(--glass);border:1px solid var(--edge-soft);box-shadow:var(--spec);-webkit-backdrop-filter:blur(18px) saturate(160%);backdrop-filter:blur(18px) saturate(160%);font-size:13px;line-height:1;font-weight:600;letter-spacing:-.005em;vertical-align:middle}
.hg-view-tab{appearance:none;-webkit-appearance:none;display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 14px;border-radius:999px;border:1px solid transparent;background:transparent;color:var(--label2);font:inherit;cursor:pointer;white-space:nowrap;transition:background .18s ease,color .18s ease,box-shadow .18s ease}
.hg-view-tab:hover{color:var(--label);background:var(--chip)}
.hg-view-tab[aria-selected="true"]{color:var(--label);background:var(--glass-strong);border-color:var(--edge-soft);box-shadow:var(--spec),0 1px 4px #0002}
.hg-view-tab:focus-visible{outline:2px solid var(--focus);outline-offset:2px}
.hg-view-badge{display:inline-flex;align-items:center;justify-content:center;min-width:18px;height:18px;padding:0 5px;border-radius:999px;background:color-mix(in srgb,#1d9bf0 22%,transparent);color:var(--label);font-size:11px;font-weight:700;line-height:1;box-sizing:border-box}
.hg-view-tab[aria-selected="true"] .hg-view-badge{background:color-mix(in srgb,#1d9bf0 32%,transparent)}
@media (max-width:560px){.hg-view-tabs{margin-left:0}.hg-view-tab{height:28px;padding:0 11px;font-size:12.5px}}
.hg-reply-view{display:block;margin-top:18px}
.hg-post-view[hidden],.hg-reply-view[hidden]{display:none!important}
.rf-section{display:block;max-width:600px;margin:0 auto;border-radius:20px;overflow:hidden;background:var(--glass);border:1px solid var(--edge-soft);box-shadow:var(--spec),0 10px 34px #0000001f;-webkit-backdrop-filter:blur(22px) saturate(160%);backdrop-filter:blur(22px) saturate(160%);color:var(--label)}
.rf-top{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 16px 12px;border-bottom:1px solid var(--edge-soft)}
.rf-top-title{font-size:17px;font-weight:700;letter-spacing:-.01em;color:var(--label)}
.rf-top-count{font-size:12.5px;color:var(--label3);font-weight:500;white-space:nowrap}
.rf-hint{padding:9px 16px;font-size:12.5px;line-height:1.45;color:var(--label2);border-bottom:1px solid var(--edge-soft);background:color-mix(in srgb,var(--inset) 60%,transparent)}
.rf-empty{padding:36px 16px;text-align:center;color:var(--label2);font-size:14px}
.rf-list{display:flex;flex-direction:column}
.rf-item{position:relative;border-bottom:1px solid var(--edge-soft);transition:opacity .22s ease,transform .22s ease,background .15s ease}
.rf-item:last-child{border-bottom:0}
.rf-item:hover{background:color-mix(in srgb,var(--label) 3%,transparent)}
.rf-item.rf-leaving{opacity:0!important;transform:scale(.98);pointer-events:none}
.rf-item.rf-replied .rf-post{opacity:.58}
.rf-item.rf-replied:hover .rf-post,.rf-item.rf-replied:focus-within .rf-post{opacity:.9}
.rf-post{display:grid;grid-template-columns:32px 40px minmax(0,1fr);column-gap:10px;padding:12px 16px 8px 10px;transition:opacity .18s ease}
.rf-grok-col{display:flex;justify-content:center;align-items:flex-start;padding-top:2px}
.rf-grok{appearance:none;-webkit-appearance:none;width:28px;height:28px;padding:0;border-radius:999px;border:1px solid var(--edge-soft);background:var(--chip);color:var(--label);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;transition:background .15s ease,color .15s ease,transform .15s ease,border-color .15s ease}
.rf-grok:hover{background:var(--label);color:var(--bg);border-color:transparent}
.rf-grok[aria-expanded="true"]{background:var(--label);color:var(--bg);border-color:transparent;box-shadow:0 0 0 3px color-mix(in srgb,#1d9bf0 35%,transparent)}
.rf-grok:focus-visible{outline:2px solid var(--focus);outline-offset:2px}
.rf-grok svg{display:block}
.rf-avatar-col{padding-top:2px}
.rf-avatar{position:relative;display:flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:999px;overflow:hidden;background:color-mix(in srgb,#1d9bf0 28%,var(--chip));color:var(--label);font-weight:700;font-size:14px;flex:0 0 auto}
.rf-avatar img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:999px}
.rf-main{min-width:0}
.rf-head{display:flex;align-items:center;gap:6px;min-height:24px;min-width:0}
.rf-name{font-weight:700;font-size:15px;color:var(--label);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:0 1 auto;min-width:0}
.rf-tick{width:18px;height:18px;flex:0 0 auto;fill:#1d9bf0}
.rf-handle,.rf-dot,.rf-time{color:var(--label3);font-size:14px;white-space:nowrap;flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis}
.rf-handle{flex:0 0 auto;overflow:visible}
.rf-dot{flex:0 0 auto}
.rf-time{flex:0 0 auto}
.rf-time:hover{text-decoration:underline}
.rf-actions{margin-left:auto;display:inline-flex;align-items:center;gap:4px;flex:0 0 auto;padding-left:6px}
.rf-icobtn{appearance:none;-webkit-appearance:none;display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;padding:0;border-radius:999px;border:1px solid transparent;background:transparent;color:var(--label3);cursor:pointer;text-decoration:none;transition:background .15s ease,color .15s ease}
.rf-icobtn:hover{background:color-mix(in srgb,#1d9bf0 14%,transparent);color:#1d9bf0}
.rf-icobtn:focus-visible{outline:2px solid var(--focus);outline-offset:2px}
.rf-replied-btn{appearance:none;-webkit-appearance:none;display:inline-flex;align-items:center;gap:4px;height:28px;padding:0 10px 0 8px;border-radius:999px;border:1px solid var(--edge-soft);background:var(--chip);color:var(--label2);font:inherit;font-size:12px;font-weight:600;cursor:pointer;white-space:nowrap;transition:background .15s ease,color .15s ease,border-color .15s ease}
.rf-replied-btn:hover{color:var(--label)}
.rf-replied-btn .hg-ico{opacity:.45}
.rf-replied-btn.on{color:var(--green,#4ADE80);border-color:currentColor;background:color-mix(in srgb,var(--green,#4ADE80) 12%,transparent)}
.rf-replied-btn.on .hg-ico{opacity:1}
.rf-replied-btn:focus-visible{outline:2px solid var(--focus);outline-offset:2px}
.rf-x:hover{background:var(--red-fill);color:var(--red)}
.rf-text{margin-top:2px;font-size:15px;line-height:1.42;color:var(--label);white-space:pre-wrap;overflow-wrap:anywhere}
.rf-photo-link{display:block;margin-top:12px;border-radius:16px;overflow:hidden;border:1px solid var(--edge-soft);background:var(--inset)}
.rf-photo{display:block;width:100%;max-height:520px;object-fit:cover}
.rf-metrics{display:flex;align-items:center;justify-content:space-between;gap:4px;margin-top:8px;max-width:440px;color:var(--label3);font-size:13px}
.rf-metric{display:inline-flex;align-items:center;gap:5px;min-width:0;padding:4px 0}
.rf-metric .xc-ico{width:17px;height:17px;fill:currentColor;flex:0 0 auto}
.rf-asof{margin-left:auto;padding-left:8px;font-size:11.5px;color:var(--label3);white-space:nowrap;opacity:.85}
.rf-replybox{margin-top:6px}
.rf-reply-toggle{appearance:none;-webkit-appearance:none;display:inline-flex;align-items:center;gap:5px;padding:3px 9px 3px 7px;border-radius:999px;border:1px dashed var(--edge-soft);background:transparent;color:var(--label3);font:inherit;font-size:12px;cursor:pointer}
.rf-reply-toggle:hover{color:var(--label);border-style:solid}
.rf-reply-toggle.has{border-style:solid;color:var(--label2)}
.rf-reply{display:block;width:100%;margin-top:6px;box-sizing:border-box;resize:vertical;font-size:13px}
.rf-grok-panel{margin:4px 16px 14px 92px;border-radius:16px;border:1px solid var(--edge-soft);background:var(--glass-strong);box-shadow:var(--spec),0 6px 20px #0000001a;-webkit-backdrop-filter:blur(18px) saturate(160%);backdrop-filter:blur(18px) saturate(160%);overflow:hidden;animation:rfPanelIn .18s ease}
@keyframes rfPanelIn{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}
.rf-grok-head{display:flex;align-items:center;gap:8px;padding:9px 10px 9px 12px;border-bottom:1px solid var(--edge-soft)}
.rf-grok-mark{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:999px;background:var(--label);color:var(--bg)}
.rf-grok-title{font-size:13px;font-weight:700;color:var(--label)}
.rf-grok-sub{font-size:12px;color:var(--label3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rf-grok-tools{margin-left:auto;display:inline-flex;align-items:center;gap:6px;flex:0 0 auto}
.rf-copy{appearance:none;-webkit-appearance:none;display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 12px;border-radius:999px;border:1px solid var(--label);background:var(--label);color:var(--bg);font:inherit;font-size:12.5px;font-weight:600;cursor:pointer}
.rf-copy.done{background:transparent;color:var(--green,#4ADE80);border-color:currentColor}
.rf-copy:focus-visible{outline:2px solid var(--focus);outline-offset:2px}
.rf-grok-body{padding:12px 14px;max-height:70vh;overflow:auto;-webkit-overflow-scrolling:touch}
.rf-grok-body .rd-md{font-size:13.5px}
.rf-group{padding:10px 16px 6px;font-size:12px;font-weight:600;letter-spacing:.02em;text-transform:uppercase;color:var(--label3);border-bottom:1px solid var(--edge-soft);background:color-mix(in srgb,var(--inset) 50%,transparent)}
@media (max-width:560px){.rf-section{border-radius:16px}.rf-head{flex-wrap:wrap;row-gap:2px}.rf-name{max-width:100%}.rf-handle{max-width:60%}.rf-post{grid-template-columns:28px 36px minmax(0,1fr);column-gap:8px;padding:10px 10px 8px 6px}.rf-avatar{width:36px;height:36px}.rf-grok{width:26px;height:26px}.rf-handle{max-width:110px;flex:0 1 auto;overflow:hidden;text-overflow:ellipsis}.rf-replied-btn span{display:none}.rf-replied-btn{padding:0 7px}.rf-grok-panel{margin:4px 10px 12px 42px}.rf-metrics{font-size:12px}.rf-asof{display:none}.rf-name{font-size:14px}}
@media (prefers-reduced-motion:reduce){.rf-item,.rf-grok-panel,.hg-view-tab{transition:none;animation:none}}/* Dec 21, 2026 · HC-26b: top-right Grok button, right-hand sticky Breakdown panel, X Dark / X White theme for the Reply drafts workspace */
.rf-workspace{display:grid;grid-template-columns:minmax(0,600px) minmax(0,480px);gap:20px;justify-content:center;align-items:start;margin:0 auto;max-width:1100px}
.rf-workspace .rf-section{width:100%;max-width:600px;margin:0;border-radius:16px;-webkit-backdrop-filter:none;backdrop-filter:none;box-shadow:none}
.rf-post{grid-template-columns:40px minmax(0,1fr);column-gap:12px;padding:12px 16px 10px}
.rf-grok{width:30px;height:30px;border-color:transparent;background:transparent;color:var(--rf-muted,var(--label3))}
.rf-grok:hover{background:rgba(29,155,240,.12);color:#1d9bf0;border-color:transparent}
.rf-grok[aria-expanded="true"]{background:rgba(29,155,240,.16);color:#1d9bf0;border-color:transparent;box-shadow:none}
.rf-item.rf-selected{background:var(--rf-sel,rgba(29,155,240,.06));box-shadow:inset 3px 0 0 #1d9bf0}
.rf-item.rf-selected:hover{background:var(--rf-sel,rgba(29,155,240,.06))}
.rf-top-right{display:inline-flex;align-items:center;gap:12px;flex:0 0 auto}
.rf-xtoggle{display:inline-flex;align-items:center;gap:2px;padding:2px;border-radius:999px;border:1px solid var(--rf-line,var(--edge-soft));background:var(--rf-soft,var(--chip))}
.rf-xt-btn{appearance:none;-webkit-appearance:none;display:inline-flex;align-items:center;gap:5px;height:26px;padding:0 10px;border-radius:999px;border:0;background:transparent;color:var(--rf-muted,var(--label2));font:inherit;font-size:12px;font-weight:600;cursor:pointer;transition:background .15s ease,color .15s ease}
.rf-xt-btn:hover{color:var(--rf-text,var(--label))}
.rf-xt-btn[aria-pressed="true"]{background:var(--rf-bg,#fff);color:var(--rf-text,var(--label));box-shadow:0 0 0 1px var(--rf-line,var(--edge-soft))}
.rf-xt-btn:focus-visible{outline:2px solid #1d9bf0;outline-offset:2px}
.rf-side{min-width:0;align-self:stretch}
.rf-side-sticky{position:sticky;top:16px;max-height:calc(100vh - 32px);display:flex;flex-direction:column}
.rf-side .rf-grok-panel{margin:0;display:flex;flex-direction:column;max-height:calc(100vh - 32px);border-radius:16px;-webkit-backdrop-filter:none;backdrop-filter:none;box-shadow:none}
.rf-side .rf-grok-body{max-height:none;flex:1 1 auto;overflow:auto}
.rf-side-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;min-height:260px;padding:32px 28px;text-align:center;border-radius:16px;border:1px solid var(--rf-line,var(--edge-soft));background:var(--rf-bg,var(--glass));color:var(--rf-muted,var(--label2))}
.rf-side-empty-mark{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:999px;background:var(--rf-soft,var(--chip));color:var(--rf-text,var(--label));margin-bottom:4px}
.rf-side-empty-title{font-size:16px;font-weight:700;color:var(--rf-text,var(--label))}
.rf-side-empty-text{font-size:13.5px;line-height:1.45;max-width:300px}
.rf-grok-panel.rf-inline{display:none}
.rf-workspace.rf-xtdark{--rf-bg:#000000;--rf-soft:#16181c;--rf-line:#2f3336;--rf-text:#e7e9ea;--rf-muted:#71767b;--rf-hover:rgba(231,233,234,.03);--rf-sel:rgba(29,155,240,.08);--rf-green:#00ba7c;--rf-red:#f4212e;--rf-redbg:rgba(244,33,46,.12);color-scheme:dark}
.rf-workspace.rf-xtlight{--rf-bg:#ffffff;--rf-soft:#f7f9f9;--rf-line:#eff3f4;--rf-text:#0f1419;--rf-muted:#536471;--rf-hover:rgba(0,0,0,.03);--rf-sel:rgba(29,155,240,.06);--rf-green:#00ba7c;--rf-red:#f4212e;--rf-redbg:rgba(244,33,46,.1);color-scheme:light}
.rf-workspace .rf-section,.rf-workspace .rf-grok-panel{background:var(--rf-bg);border:1px solid var(--rf-line);color:var(--rf-text)}
.rf-workspace .rf-top,.rf-workspace .rf-hint,.rf-workspace .rf-item,.rf-workspace .rf-group,.rf-workspace .rf-grok-head{border-color:var(--rf-line)}
.rf-workspace .rf-hint,.rf-workspace .rf-group{background:var(--rf-soft)}
.rf-workspace .rf-top-title,.rf-workspace .rf-name,.rf-workspace .rf-text,.rf-workspace .rf-grok-title,.rf-workspace .rd-md,.rf-workspace .rd-md strong{color:var(--rf-text)}
.rf-workspace .rf-top-count,.rf-workspace .rf-hint,.rf-workspace .rf-handle,.rf-workspace .rf-dot,.rf-workspace .rf-time,.rf-workspace .rf-metrics,.rf-workspace .rf-asof,.rf-workspace .rf-group,.rf-workspace .rf-grok-sub,.rf-workspace .rf-empty,.rf-workspace .rf-reply-toggle{color:var(--rf-muted)}
.rf-workspace .rf-item:hover{background:var(--rf-hover)}
.rf-workspace .rf-item.rf-selected,.rf-workspace .rf-item.rf-selected:hover{background:var(--rf-sel)}
.rf-workspace .rf-avatar{background:#1d9bf0;color:#fff}
.rf-workspace .rf-icobtn{color:var(--rf-muted)}
.rf-workspace .rf-icobtn:hover{background:rgba(29,155,240,.12);color:#1d9bf0}
.rf-workspace .rf-x:hover{background:var(--rf-redbg);color:var(--rf-red)}
.rf-workspace .rf-replied-btn{background:transparent;border-color:var(--rf-line);color:var(--rf-muted)}
.rf-workspace .rf-replied-btn:hover{color:var(--rf-text)}
.rf-workspace .rf-replied-btn.on{color:var(--rf-green);border-color:var(--rf-green);background:rgba(0,186,124,.1)}
.rf-workspace .rf-reply-toggle{border-color:var(--rf-line)}
.rf-workspace .rf-reply-toggle:hover{color:var(--rf-text)}
.rf-workspace .rf-reply,.rf-workspace textarea.rf-reply{background:var(--rf-soft)!important;border:1px solid var(--rf-line)!important;color:var(--rf-text)!important;border-radius:12px}
.rf-workspace .rf-reply::placeholder{color:var(--rf-muted)!important}
.rf-workspace .rf-photo-link{border-color:var(--rf-line);background:var(--rf-soft)}
.rf-workspace .rf-grok-mark{background:var(--rf-text);color:var(--rf-bg)}
.rf-workspace .rf-copy{background:#1d9bf0;border-color:#1d9bf0;color:#fff}
.rf-workspace .rf-copy:hover{background:#1a8cd8}
.rf-workspace .rf-copy.done{background:transparent;color:var(--rf-green);border-color:currentColor}
.rf-workspace .rf-grok:focus-visible,.rf-workspace .rf-icobtn:focus-visible,.rf-workspace .rf-replied-btn:focus-visible,.rf-workspace .rf-copy:focus-visible{outline:2px solid #1d9bf0;outline-offset:2px}
.rf-workspace .rd-undo{background:var(--rf-soft);border-color:var(--rf-line);color:var(--rf-text)}
@media (max-width:959px){.rf-workspace{grid-template-columns:minmax(0,600px)}.rf-side{display:none}.rf-grok-panel.rf-inline{display:block;margin:2px 16px 14px 68px}}
@media (max-width:560px){.rf-post{grid-template-columns:36px minmax(0,1fr);column-gap:10px;padding:10px 10px 8px 12px}.rf-grok-panel.rf-inline{margin:2px 10px 12px 12px}.rf-top{flex-wrap:wrap}.rf-xt-btn{padding:0 8px}.rf-grok{width:28px;height:28px}}
/* Dec 21, 2026: HC-26c keep the Reply drafts feed centered until a Grok breakdown is opened */
.rf-workspace:not(.rf-open){grid-template-columns:minmax(0,600px)}
/* Dec 21, 2026 · HC-26d: full-bleed X canvas on the Reply drafts tab, X-sized centered feed that never moves, floating right-side Grok breakdown panel */
html.hg-rx-dark,html.hg-rx-dark body,html.hg-rx-dark body:has(.hg-app){background:#000000!important}
html.hg-rx-light,html.hg-rx-light body,html.hg-rx-light body:has(.hg-app){background:#ffffff!important}
.hg-app.hg-rx{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif}
.hg-app.hg-rx::before,.hg-app.hg-rx::after,.hg-app.hg-rx>.approval-light-layer{display:none!important}
.hg-app.hg-rx-dark{background:#000000!important;color:#e7e9ea!important;color-scheme:dark}
.hg-app.hg-rx-light{background:#ffffff!important;color:#0f1419!important;color-scheme:light}
.hg-app.hg-rx-dark .hg-title,.hg-app.hg-rx-dark .hg-brand-name{color:#e7e9ea!important}
.hg-app.hg-rx-light .hg-title,.hg-app.hg-rx-light .hg-brand-name{color:#0f1419!important}
.hg-app.hg-rx-dark .hg-subtitle{color:#71767b!important}
.hg-app.hg-rx-light .hg-subtitle{color:#536471!important}
.hg-app.hg-rx .hg-view-tabs{box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none}
.hg-app.hg-rx-dark .hg-view-tabs{background:#000000;border-color:#2f3336}
.hg-app.hg-rx-light .hg-view-tabs{background:#ffffff;border-color:#cfd9de}
.hg-app.hg-rx-dark .hg-view-tab{color:#71767b}
.hg-app.hg-rx-light .hg-view-tab{color:#536471}
.hg-app.hg-rx-dark .hg-view-tab:hover{color:#e7e9ea;background:#16181c}
.hg-app.hg-rx-light .hg-view-tab:hover{color:#0f1419;background:#f7f9f9}
.hg-app.hg-rx-dark .hg-view-tab[aria-selected="true"]{color:#e7e9ea;background:#16181c;border-color:#2f3336;box-shadow:none}
.hg-app.hg-rx-light .hg-view-tab[aria-selected="true"]{color:#0f1419;background:#f7f9f9;border-color:#cfd9de;box-shadow:none}
.hg-app.hg-rx-dark .hg-view-badge{background:rgba(29,155,240,.25);color:#e7e9ea}
.hg-app.hg-rx-light .hg-view-badge{background:rgba(29,155,240,.15);color:#0f1419}
.hg-app.hg-rx .hg-themes-btn,.hg-app.hg-rx .hg-button.hg-themes-btn{box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
.hg-app.hg-rx-dark .hg-themes-btn{background:#000000!important;border-color:#2f3336!important;color:#e7e9ea!important}
.hg-app.hg-rx-light .hg-themes-btn{background:#ffffff!important;border-color:#cfd9de!important;color:#0f1419!important}
.hg-app.hg-rx-dark .hg-themes-menu{background:#000000!important;border-color:#2f3336!important;color:#e7e9ea!important}
.hg-app.hg-rx-light .hg-themes-menu{background:#ffffff!important;border-color:#cfd9de!important;color:#0f1419!important}
.hg-app.hg-rx-dark .hg-day-tabs,.hg-app.hg-rx-dark .hg-day-tab{background:#000000!important;border-color:#2f3336!important;color:#e7e9ea!important;box-shadow:none!important}
.hg-app.hg-rx-light .hg-day-tabs,.hg-app.hg-rx-light .hg-day-tab{background:#ffffff!important;border-color:#cfd9de!important;color:#0f1419!important;box-shadow:none!important}
.hg-app.hg-rx .hg-reply-view{margin-top:14px}
.rf-workspace{display:block;max-width:none;margin:0;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased}
.rf-workspace .rf-section{width:100%;max-width:640px;margin:0 auto;border-radius:0;border-top:0;border-bottom:0;border-left:1px solid var(--rf-line);border-right:1px solid var(--rf-line);min-height:calc(100vh - 150px);background:var(--rf-bg)}
.rf-workspace .rf-top{padding:14px 20px 12px}
.rf-workspace .rf-top-title{font-size:20px;font-weight:800;letter-spacing:-.01em}
.rf-workspace .rf-top-count{font-size:14px}
.rf-workspace .rf-hint{padding:10px 20px;font-size:14px;line-height:1.45}
.rf-workspace .rf-xt-btn{height:28px;font-size:13px;padding:0 12px}
.rf-post{grid-template-columns:44px minmax(0,1fr);column-gap:12px;padding:16px 20px 12px}
.rf-workspace .rf-avatar{width:44px;height:44px;font-size:16px}
.rf-workspace .rf-head{gap:5px;min-height:26px}
.rf-workspace .rf-name{font-size:16px;font-weight:700}
.rf-workspace .rf-tick{width:18px;height:18px}
.rf-workspace .rf-handle,.rf-workspace .rf-dot,.rf-workspace .rf-time{font-size:15px}
.rf-workspace .rf-text{margin-top:2px;font-size:16px;line-height:1.48}
.rf-workspace .rf-photo-link{border-radius:16px;margin-top:12px}
.rf-workspace .rf-metrics{max-width:none;margin-top:12px;font-size:14px;justify-content:space-between;padding-right:4px}
.rf-workspace .rf-metric{gap:6px}
.rf-workspace .rf-metric .xc-ico{width:19px;height:19px}
.rf-workspace .rf-asof{font-size:13px}
.rf-workspace .rf-reply-toggle{font-size:13px}
.rf-workspace .rf-actions{gap:2px}
.rf-workspace .rf-grok{width:34px;height:34px;background:transparent;border-color:transparent;color:var(--rf-muted)}
.rf-workspace .rf-grok svg{width:20px;height:20px}
.rf-workspace .rf-grok:hover{background:rgba(29,155,240,.1);color:#1d9bf0}
.rf-workspace .rf-grok[aria-expanded="true"]{background:rgba(29,155,240,.16);color:#1d9bf0}
.rf-workspace .rf-icobtn{width:34px;height:34px}
.rf-workspace .rf-replied-btn{height:30px;font-size:13px}
.rf-workspace .rf-group{padding:12px 20px 8px;font-size:13px}
.rf-item.rf-selected{box-shadow:inset 3px 0 0 #1d9bf0}
.rf-float-wrap{display:contents}
.rf-workspace .rf-grok-panel.rf-float{position:fixed;right:20px;top:80px;bottom:20px;width:400px;max-width:calc(100vw - 40px);z-index:60;margin:0;display:flex;flex-direction:column;border-radius:18px;overflow:hidden;background:var(--rf-bg);animation:rfFloatIn .18s ease}
.rf-workspace.rf-xtdark .rf-grok-panel.rf-float{border:1px solid #2f3336;box-shadow:0 12px 40px rgba(0,0,0,.65)}
.rf-workspace.rf-xtlight .rf-grok-panel.rf-float{border:1px solid #cfd9de;box-shadow:0 12px 36px rgba(15,20,25,.16)}
@keyframes rfFloatIn{from{opacity:0;transform:translateX(12px)}to{opacity:1;transform:none}}
.rf-workspace .rf-float .rf-grok-head{padding:12px 12px 12px 16px;flex:0 0 auto}
.rf-workspace .rf-float .rf-grok-mark{width:26px;height:26px}
.rf-workspace .rf-float .rf-grok-title{font-size:15px}
.rf-workspace .rf-float .rf-grok-sub{font-size:14px}
.rf-workspace .rf-float .rf-grok-body{flex:1 1 auto;max-height:none;overflow:auto;padding:14px 16px 18px}
.rf-workspace .rf-float .rf-grok-body .rd-md{font-size:15px;line-height:1.55}
.rf-workspace .rf-float .rd-md p.rd-h{margin:16px 0 6px;font-size:15px}
.rf-quote{position:relative;margin:0 0 16px;padding:12px 14px;border-radius:14px;border:1px solid var(--rf-line);background:var(--rf-soft)}
.rf-quote-open{position:absolute;top:10px;right:10px;color:var(--rf-muted);display:inline-flex}
.rf-quote-open:hover{color:#1d9bf0}
.rf-quote-head{display:flex;align-items:center;gap:10px;min-width:0;padding-right:22px}
.rf-quote-avatar{position:relative;display:flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:999px;overflow:hidden;background:#1d9bf0;color:#fff;font-weight:700;flex:0 0 auto}
.rf-quote-avatar img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.rf-quote-who{display:flex;flex-direction:column;min-width:0;line-height:1.25}
.rf-quote-name{font-size:15px;font-weight:700;color:var(--rf-text);display:inline-flex;align-items:center;gap:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rf-quote-who{flex-direction:row;align-items:center;gap:5px;flex-wrap:wrap}
.rf-quote-handle{font-size:14px;color:var(--rf-muted)}
.rf-quote-text{margin-top:10px;font-size:15px;line-height:1.45;color:var(--rf-text);white-space:pre-wrap;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:6;-webkit-box-orient:vertical;overflow:hidden}
@media (max-width:1479px) and (min-width:960px){.rf-workspace .rf-grok-panel.rf-float{width:360px}}
@media (max-width:959px){.rf-workspace .rf-section{max-width:640px;border-left:0;border-right:0;min-height:0}.rf-workspace .rf-grok-panel.rf-float{right:10px;left:10px;top:auto;bottom:10px;width:auto;max-width:none;height:min(78vh,720px)}}
@media (max-width:560px){.rf-post{grid-template-columns:40px minmax(0,1fr);column-gap:10px;padding:12px 12px 10px}.rf-workspace .rf-avatar{width:40px;height:40px}.rf-workspace .rf-grok{width:30px;height:30px}.rf-workspace .rf-grok svg{width:18px;height:18px}.rf-workspace .rf-icobtn{width:30px;height:30px}}
.hg-ip-caps{margin-bottom:12px;padding-bottom:12px;border-bottom:1px solid var(--edge-soft)}
.hg-ip-cap-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.hg-ip-cap{padding:9px 11px;border-radius:12px;background:var(--chip);border:1px solid var(--edge-soft)}
.hg-ip-cap-head{display:flex;align-items:center;gap:8px;margin-bottom:4px}
.hg-ip-cap-label{font-size:12.5px;font-weight:700;color:var(--label)}
.hg-ip-cap-score{font-size:12px;font-weight:700}
.hg-ip-cap-copy{appearance:none;-webkit-appearance:none;margin-left:auto;display:inline-flex;align-items:center;gap:5px;height:26px;padding:0 9px;border-radius:8px;border:1px solid var(--edge-soft);background:var(--glass);color:var(--label);font:inherit;font-size:12px;font-weight:600;cursor:pointer}
.hg-ip-cap-copy:hover{background:var(--chip-h,var(--chip))}
.hg-ip-cap-copy:focus-visible{outline:2px solid var(--focus);outline-offset:2px}
.hg-ip-cap-text{white-space:pre-wrap;overflow-wrap:anywhere;color:var(--label);font-size:13px;line-height:1.5}
.hg-ip-bar-posted{font-size:13px;font-weight:600;color:#2fa84f;white-space:nowrap;font-variant-numeric:tabular-nums}
.hg-app:not(.hg-light) .hg-ip-bar-posted{color:#5fd37e}
.hg-ip-postedbtn{appearance:none;-webkit-appearance:none;display:inline-flex;align-items:center;gap:5px;height:30px;padding:0 9px;margin-right:2px;border-radius:999px;border:1px solid transparent;background:transparent;color:var(--label2);font:inherit;font-size:13px;font-weight:500;cursor:pointer;transition:background .15s ease,color .15s ease,border-color .15s ease}
.hg-ip-postedbtn:hover{background:var(--chip);color:var(--label)}
.hg-ip-postedbtn:focus-visible{outline:2px solid var(--focus);outline-offset:2px}
.hg-ip-postedbtn-on,.hg-ip-postedbtn-on:hover{color:#1f8f43;background:color-mix(in srgb,#34c759 16%,transparent);border-color:color-mix(in srgb,#34c759 45%,transparent);font-weight:600}
.hg-app:not(.hg-light) .hg-ip-postedbtn-on,.hg-app:not(.hg-light) .hg-ip-postedbtn-on:hover{color:#6fe08c;background:color-mix(in srgb,#34c759 22%,transparent);border-color:color-mix(in srgb,#34c759 50%,transparent)}
.hg-ip-imgbtn{position:relative}
.hg-ip-posted .hg-ip-img{opacity:.62;filter:saturate(.75);box-shadow:0 0 0 3px color-mix(in srgb,#34c759 70%,transparent);border-color:transparent}
/* HC-40 (Dec 24, 2026): when a slide set is marked Posted, dim EVERY slide (strip + Show all in grid), matching single posted cards. */
.hg-ip-slideset.hg-ip-posted .hg-ip-slidebtn img{opacity:.62;filter:saturate(.75)}
.hg-ip-slideset.hg-ip-posted .hg-ip-slidebtn{box-shadow:inset 0 0 0 3px color-mix(in srgb,#34c759 70%,transparent)}
.hg-ip-slideset.hg-ip-posted .hg-ip-slidebtn img{box-shadow:inset 0 0 0 3px color-mix(in srgb,#34c759 70%,transparent)}
.hg-ip-slideset .hg-ip-slidebtn img{transition:opacity .15s ease,filter .15s ease}
.hg-ip-posted-badge{position:absolute;top:12px;left:12px;display:inline-flex;align-items:center;gap:5px;height:26px;padding:0 10px;border-radius:999px;background:#22a34a;color:#fff;font-size:12.5px;font-weight:700;line-height:1;box-shadow:0 2px 8px #0003;pointer-events:none}
@media (max-width:560px){.hg-ip-postedbtn span{display:inline}}
/* Dec 23, 2026: HC-34 Icon previews/UIs tab (large borderless 2-col Designer previews, slot filter, search, (i) context, copy, download, expand, delete + undo) */
.hg-ip-view{margin-top:18px}
.hg-ip-view[hidden]{display:none!important}
.hg-seo-view[hidden]{display:none!important}
.hg-seo-intro{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 12px;margin:4px 0 22px;padding:12px 16px;border-radius:16px;background:var(--glass);border:1px solid var(--edge-soft);box-shadow:var(--spec)}
.hg-seo-intro-title{font-weight:700;font-size:14px;color:var(--label)}
.hg-seo-intro-text{font-size:12.5px;color:var(--label2);line-height:1.45}
@media (max-width:760px){.hg-view-tabs{flex-wrap:wrap;border-radius:18px}}
.hg-ip{max-width:1400px;margin:0 auto;display:flex;flex-direction:column;gap:26px}
.hg-ip-bar{display:flex;align-items:center;justify-content:space-between;gap:12px 16px;flex-wrap:wrap;padding:0 2px}
.hg-ip-bar-left{display:flex;align-items:baseline;gap:10px;min-width:0}
.hg-ip-bar-title{font-size:16px;font-weight:700;color:var(--label);letter-spacing:-.01em}
.hg-ip-bar-count{font-size:13px;color:var(--label2);font-variant-numeric:tabular-nums;white-space:nowrap}
.hg-ip-bar-right{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-left:auto}
.hg-ip-ctl{appearance:none;-webkit-appearance:none;display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 12px;border-radius:10px;border:1px solid var(--edge-soft);background:var(--glass);color:var(--label);font:inherit;font-size:13px;font-weight:500;box-shadow:var(--spec);cursor:pointer;transition:background .15s ease,border-color .15s ease}
.hg-ip-ctl:hover{background:var(--glass-h,var(--chip))}
.hg-ip-ctl:focus-visible,.hg-ip-search:focus-within,.hg-ip-iconbtn:focus-visible,.hg-ip-del:focus-visible,.hg-ip-imgbtn:focus-visible{outline:2px solid var(--focus);outline-offset:2px}
.hg-ip-select{position:relative;display:inline-flex;align-items:center}
.hg-ip-select select{appearance:none;-webkit-appearance:none;height:34px;padding:0 30px 0 12px;border-radius:10px;border:1px solid var(--edge-soft);background:var(--glass);color:var(--label);font:inherit;font-size:13px;font-weight:500;box-shadow:var(--spec);cursor:pointer}
.hg-ip-select select option{color:#111;background:#fff}
.hg-ip-select .hg-ip-chev{position:absolute;right:10px;top:50%;transform:translateY(-50%);pointer-events:none;color:var(--label2);display:inline-flex}
.hg-ip-search{display:inline-flex;align-items:center;gap:7px;height:34px;padding:0 10px;border-radius:10px;border:1px solid var(--edge-soft);background:var(--glass);color:var(--label2);box-shadow:var(--spec);min-width:200px}
.hg-ip-search input{appearance:none;border:0;outline:0;background:transparent;color:var(--label);font:inherit;font-size:13px;width:100%;min-width:0}
.hg-ip-search input::placeholder{color:var(--label2);opacity:.85}
.hg-ip-search input::-webkit-search-cancel-button{cursor:pointer}
.hg-ip-undo{color:var(--label)}
.hg-ip-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:28px 24px}
.hg-ip-item{display:flex;flex-direction:column;gap:10px;min-width:0}
.hg-ip-head{display:flex;align-items:center;gap:10px;min-width:0;padding:0 2px}
.hg-ip-idx{flex:0 0 auto;font-size:12px;font-weight:500;color:var(--label2);opacity:.75;font-variant-numeric:tabular-nums;letter-spacing:.02em}
.hg-ip-title{font-size:14.5px;font-weight:600;color:var(--label);line-height:1.3;white-space:normal;overflow-wrap:anywhere;min-width:0}
.hg-ip-pill{flex:0 0 auto;display:inline-flex;align-items:center;height:20px;padding:0 8px;border-radius:999px;font-size:11px;font-weight:600;line-height:1;white-space:nowrap;color:var(--label2);background:var(--chip);border:1px solid var(--edge-soft)}
.hg-ip-tools{display:inline-flex;align-items:center;gap:2px;margin-left:auto;flex:0 0 auto}
.hg-ip-iconbtn{appearance:none;-webkit-appearance:none;display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;padding:0;border-radius:8px;border:1px solid transparent;background:transparent;color:var(--label2);cursor:pointer;transition:background .15s ease,color .15s ease}
.hg-ip-iconbtn:hover{background:var(--chip);color:var(--label)}
.hg-ip-iconbtn[aria-expanded="true"]{background:var(--chip-h,var(--chip));color:var(--label)}
.hg-ip-iconbtn.hg-ip-done{color:#3fb950}
.hg-ip-del{appearance:none;-webkit-appearance:none;display:inline-flex;align-items:center;gap:5px;height:30px;padding:0 8px;margin-right:4px;border-radius:8px;border:1px solid transparent;background:transparent;color:#e5484d;font:inherit;font-size:13px;font-weight:500;cursor:pointer;transition:background .15s ease}
.hg-ip-del:hover{background:color-mix(in srgb,#e5484d 12%,transparent)}
.hg-ip-ctx{padding:12px 14px;border-radius:14px;background:var(--glass-strong);border:1px solid var(--edge);border-left:3px solid var(--ip-ac,var(--edge));box-shadow:var(--spec),var(--depth);-webkit-backdrop-filter:var(--blur);backdrop-filter:var(--blur);font-size:13px;line-height:1.55;color:var(--label2)}
.hg-ip-ctx-title{color:var(--label);font-weight:700;margin-bottom:6px;font-size:13px}
.hg-ip-ctx-text{white-space:pre-wrap;overflow-wrap:anywhere;max-height:min(50vh,480px);overflow-y:auto;overscroll-behavior:contain}
.hg-ip-ctx a{color:#1d9bf0;text-decoration:underline;text-underline-offset:2px;overflow-wrap:anywhere}
.hg-app.hg-light .hg-ip-ctx a{color:#0b6bcb}
.hg-ip-ctx-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.hg-ip-imgbtn{display:block;width:100%;padding:0;margin:0;border:0;background:none;cursor:zoom-in;border-radius:16px;overflow:hidden;line-height:0}
.hg-ip-img{display:block;width:100%;height:auto;aspect-ratio:16/10;object-fit:contain;background:#fff;border-radius:16px;border:1px solid var(--edge-soft);box-sizing:border-box}
.hg-ip-empty{padding:48px 20px;text-align:center;border-radius:18px;border:1px dashed var(--edge-soft);color:var(--label2);font-size:14px;line-height:1.5}
.hg-ip-empty b{display:block;color:var(--label);font-size:16px;margin-bottom:6px}
.hg-ip-empty .hg-ip-ctl{margin-top:14px}
.hg-ip-toast{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:900;display:flex;align-items:center;gap:12px;max-width:calc(100vw - 24px);padding:10px 10px 10px 16px;border-radius:14px;background:var(--glass-strong);border:1px solid var(--edge);box-shadow:var(--spec),0 12px 32px #0005;color:var(--label);font-size:13.5px;-webkit-backdrop-filter:blur(20px) saturate(160%);backdrop-filter:blur(20px) saturate(160%)}
.hg-ip-toast-txt{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.hg-ip-toast button{appearance:none;display:inline-flex;align-items:center;gap:5px;height:30px;padding:0 12px;border-radius:9px;border:1px solid var(--edge-soft);background:var(--chip-h,var(--chip));color:var(--label);font:inherit;font-size:13px;font-weight:600;cursor:pointer}
.hg-ip-toast .hg-ip-toast-x{width:30px;padding:0;justify-content:center;background:transparent;border-color:transparent;color:var(--label2)}
.hg-ip-lb{position:fixed;inset:0;z-index:1000;background:rgba(0,0,0,.88);display:flex;align-items:center;justify-content:center;padding:24px;cursor:zoom-out}
.hg-ip-lb img{max-width:100%;max-height:100%;width:auto;height:auto;object-fit:contain;background:#fff;border-radius:12px;box-shadow:0 20px 60px #000a}
.hg-ip-lb-cap{position:absolute;left:0;right:0;bottom:10px;text-align:center;color:#fff;font-size:13px;pointer-events:none;text-shadow:0 1px 3px #000}
.hg-ip-lb-close{position:absolute;top:14px;right:14px;width:38px;height:38px;border-radius:50%;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.12);color:#fff;display:inline-flex;align-items:center;justify-content:center;cursor:pointer}
/* HC-37 (Dec 24, 2026): permanent library — date pill, slide sets, lightbox navigation */
.hg-ip-pill.hg-ip-date{font-weight:500;opacity:.85}
.hg-ip-slideset{grid-column:1 / -1}
.hg-ip-gridtoggle{height:28px;padding:0 10px;font-size:12px;white-space:nowrap}
.hg-ip-slidestrip{cursor:grab;display:flex;gap:14px;overflow-x:auto;overflow-y:hidden;padding:2px 2px 10px;scroll-snap-type:x proximity;-webkit-overflow-scrolling:touch;scrollbar-width:thin}
.hg-ip-slidestrip.hg-ip-dragging{cursor:grabbing;user-select:none;-webkit-user-select:none;scroll-snap-type:none;scroll-behavior:auto}
.hg-ip-slidestrip.hg-ip-dragging *{cursor:grabbing!important}
.hg-ip-slidestrip img{-webkit-user-drag:none}
.hg-ip-dlall{height:28px;padding:0 10px;font-size:12px;white-space:nowrap;display:inline-flex;align-items:center;gap:5px}
.hg-ip-dlall[disabled]{opacity:.75;cursor:progress}
.hg-ip-slidegrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:18px 14px}
.hg-ip-slide{display:flex;flex-direction:column;gap:6px;min-width:0;scroll-snap-align:start}
.hg-ip-slidestrip .hg-ip-slide{flex:0 0 auto;width:clamp(150px,17vw,230px)}
.hg-ip-slidebtn{position:relative;display:block;width:100%;padding:0;margin:0;border:0;background:none;cursor:zoom-in;border-radius:14px;overflow:hidden;line-height:0}
.hg-ip-slidebtn img{display:block;width:100%;height:auto;border-radius:14px;background:var(--chip)}
.hg-ip-slidebar{display:flex;align-items:center;justify-content:space-between;gap:4px;padding:0 2px}
.hg-ip-slideno{font-size:11.5px;color:var(--label2);font-variant-numeric:tabular-nums}
.hg-ip-slideacts{display:inline-flex;align-items:center;gap:0}
.hg-ip-slideacts .hg-ip-iconbtn{width:26px;height:26px}
.hg-ip-lb-nav{position:absolute;top:50%;transform:translateY(-50%);width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.12);color:#fff;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;z-index:2}
.hg-ip-lb-nav:hover{background:rgba(255,255,255,.24)}
.hg-ip-lb-prev{left:16px}
.hg-ip-lb-next{right:16px}
.hg-ip-lb img{cursor:default}
@media (max-width:860px){.hg-ip-slidestrip .hg-ip-slide{width:150px}.hg-ip-gridtoggle{order:5}}
@media (max-width:860px){.hg-ip-grid{grid-template-columns:minmax(0,1fr);gap:24px}}
@media (max-width:560px){.hg-ip-head{flex-wrap:wrap;row-gap:6px}.hg-ip-title{white-space:normal;flex:1 1 auto}.hg-ip-tools{margin-left:auto}.hg-ip{gap:18px}.hg-ip-bar-right{width:100%;margin-left:0}.hg-ip-search{flex:1 1 140px;min-width:0}.hg-ip-title{font-size:13.5px}.hg-ip-del span{display:none}.hg-view-tabs{max-width:100%}.hg-ip-lb{padding:10px}}
`;
const HI:Record<string,[string,Record<string,string>][]>={"Sketch":[["path",{"d":"M17 9.5L12 3L7 9.5L12 21L17 9.5Z","stroke":"currentColor","strokeLinecap":"round","strokeLinejoin":"round","strokeWidth":"1.5"}],["path",{"d":"M17.5 4L22 9.5H17M17.5 4L17 9.5M17.5 4L12 3L6.5 4M17 9.5H7M6.5 4L2 9.5H7M6.5 4L7 9.5","stroke":"currentColor","strokeLinecap":"round","strokeLinejoin":"round","strokeWidth":"1.5"}],["path",{"d":"M22 9.5L12 21L2 9.5","stroke":"currentColor","strokeLinecap":"round","strokeLinejoin":"round","strokeWidth":"1.5"}]],"CheckBadge":[["circle",{"cx":"12","cy":"12","r":"9.25","stroke":"currentColor","strokeWidth":"1.5"}],["path",{"d":"M8.5 12.4L10.9 14.8L15.6 9.6","stroke":"currentColor","strokeLinecap":"round","strokeLinejoin":"round","strokeWidth":"1.5"}]],"Undo":[["path",{"d":"M3 12C3 16.9706 7.02944 21 12 21C16.9706 21 21 16.9706 21 12C21 7.02944 16.9706 3 12 3C8.79275 3 5.97733 4.67765 4.38341 7.20327M3.29339 3.00076L3.46556 5.05452C3.58958 6.53384 3.65159 7.27349 4.13359 7.68914C4.61559 8.10479 5.32673 8.03185 6.74899 7.88595L8.79339 7.67625","stroke":"currentColor","strokeLinecap":"round","strokeLinejoin":"round","strokeWidth":"1.5"}]],"Redo":[["path",{"d":"M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C15.2073 3 18.0227 4.67765 19.6166 7.20327M20.7066 3.00076L20.5344 5.05452C20.4104 6.53384 20.3484 7.27349 19.8664 7.68914C19.3844 8.10479 18.6733 8.03185 17.251 7.88595L15.2066 7.67625","stroke":"currentColor","strokeLinecap":"round","strokeLinejoin":"round","strokeWidth":"1.5"}]],"View":[["path",{"d":"M21.544 11.045C21.848 11.4713 22 11.6845 22 12C22 12.3155 21.848 12.5287 21.544 12.955C20.1779 14.8706 16.6892 19 12 19C7.31078 19 3.8221 14.8706 2.45604 12.955C2.15201 12.5287 2 12.3155 2 12C2 11.6845 2.15201 11.4713 2.45604 11.045C3.8221 9.12944 7.31078 5 12 5C16.6892 5 20.1779 9.12944 21.544 11.045Z","stroke":"currentColor","strokeWidth":"1.5"}],["path",{"d":"M15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15C13.6569 15 15 13.6569 15 12Z","stroke":"currentColor","strokeWidth":"1.5"}]],"ViewOffSlash":[["path",{"d":"M19.439 15.439C20.3636 14.5212 21.0775 13.6091 21.544 12.955C21.848 12.5287 22 12.3155 22 12C22 11.6845 21.848 11.4713 21.544 11.045C20.1779 9.12944 16.6892 5 12 5C11.0922 5 10.2294 5.15476 9.41827 5.41827M6.74742 6.74742C4.73118 8.1072 3.24215 9.94266 2.45604 11.045C2.15201 11.4713 2 11.6845 2 12C2 12.3155 2.15201 12.5287 2.45604 12.955C3.8221 14.8706 7.31078 19 12 19C13.9908 19 15.7651 18.2557 17.2526 17.2526","stroke":"currentColor","strokeLinecap":"round","strokeLinejoin":"round","strokeWidth":"1.5"}],["path",{"d":"M9.85786 10C9.32783 10.53 9 11.2623 9 12.0711C9 13.6887 10.3113 15 11.9289 15C12.7377 15 13.47 14.6722 14 14.1421","stroke":"currentColor","strokeLinecap":"round","strokeWidth":"1.5"}],["path",{"d":"M3 3L21 21","stroke":"currentColor","strokeLinecap":"round","strokeLinejoin":"round","strokeWidth":"1.5"}]],"Sun03":[["path",{"d":"M17 12C17 14.7614 14.7614 17 12 17C9.23858 17 7 14.7614 7 12C7 9.23858 9.23858 7 12 7C14.7614 7 17 9.23858 17 12Z","stroke":"currentColor","strokeWidth":"1.5"}],["path",{"d":"M12 2V3.5M12 20.5V22M19.0708 19.0713L18.0101 18.0106M5.98926 5.98926L4.9286 4.9286M22 12H20.5M3.5 12H2M19.0713 4.92871L18.0106 5.98937M5.98975 18.0107L4.92909 19.0714","stroke":"currentColor","strokeLinecap":"round","strokeWidth":"1.5"}]],"Moon02":[["path",{"d":"M21.5 14.0784C20.3003 14.7189 18.9301 15.0821 17.4751 15.0821C12.7491 15.0821 8.91792 11.2509 8.91792 6.52485C8.91792 5.06986 9.28105 3.69968 9.92163 2.5C5.66765 3.49698 2.5 7.31513 2.5 11.8731C2.5 17.1899 6.8101 21.5 12.1269 21.5C16.6849 21.5 20.503 18.3324 21.5 14.0784Z","stroke":"currentColor","strokeLinecap":"round","strokeLinejoin":"round","strokeWidth":"1.5"}]],"Delete02":[["path",{"d":"M18.8516 16.3743L19.5 6H4.5L5.14839 16.3743C5.315 19.0401 5.39831 20.373 6.26426 21.1865C7.13021 22 8.46571 22 11.1367 22H12.8633C15.5343 22 16.8698 22 17.7357 21.1865C18.6017 20.373 18.685 19.0401 18.8516 16.3743Z","stroke":"currentColor","strokeLinecap":"round","strokeLinejoin":"round","strokeWidth":"1.5"}],["path",{"d":"M16 6H21M16 6L15.3778 4.34082C15.0007 3.33524 14.8122 2.83245 14.4402 2.50292C14.3213 2.39765 14.1904 2.3069 14.0501 2.2326C13.6109 2 13.074 2 12 2C10.926 2 10.3891 2 9.9499 2.2326C9.8096 2.3069 9.67865 2.39765 9.55982 2.50292C9.18783 2.83245 8.99928 3.33524 8.62219 4.34082L8 6M16 6H8M3 6H8","stroke":"currentColor","strokeLinecap":"round","strokeLinejoin":"round","strokeWidth":"1.5"}],["path",{"d":"M9.5 11V17M14.5 11V17","stroke":"currentColor","strokeLinecap":"round","strokeLinejoin":"round","strokeWidth":"1.5"}]],"Reload":[["path",{"d":"M16.5 7.99976H18C19.4142 7.99976 20.1213 7.99976 20.5607 7.56042C21 7.12108 21 6.41397 21 4.99976V3.49976","stroke":"currentColor","strokeLinecap":"round","strokeLinejoin":"round","strokeWidth":"1.5"}],["path",{"d":"M3 11.9998C3 7.02919 7.0293 2.99976 12 2.99976C15.571 2.99976 18.0948 4.73029 20 7.08347M21 11.9998C21 16.9703 16.9707 20.9998 12 20.9998C8.42904 20.9998 5.90524 19.2692 4 16.916","stroke":"currentColor","strokeLinecap":"round","strokeLinejoin":"round","strokeWidth":"1.5"}],["path",{"d":"M7.5 15.9998H6C4.58579 15.9998 3.87868 15.9998 3.43934 16.4391C3 16.8784 3 17.5855 3 18.9998V20.4998","stroke":"currentColor","strokeLinecap":"round","strokeLinejoin":"round","strokeWidth":"1.5"}]],"Cancel01":[["path",{"d":"M18.9991 19L5 5.00098","stroke":"currentColor","strokeLinecap":"round","strokeLinejoin":"round","strokeWidth":"1.5"}],["path",{"d":"M19 5L5.00092 18.999","stroke":"currentColor","strokeLinecap":"round","strokeLinejoin":"round","strokeWidth":"1.5"}]],"Tick02":[["path",{"d":"M5 14L8.5 17.5L19 6.5","stroke":"currentColor","strokeLinecap":"round","strokeLinejoin":"round","strokeWidth":"1.5"}]],"Copy01":[["path",{"d":"M7.5 14.5C7.5 11.2002 7.5 9.55025 8.52513 8.52513C9.55025 7.5 11.2002 7.5 14.5 7.5C17.7998 7.5 19.4497 7.5 20.4749 8.52513C21.5 9.55025 21.5 11.2002 21.5 14.5C21.5 17.7998 21.5 19.4497 20.4749 20.4749C19.4497 21.5 17.7998 21.5 14.5 21.5C11.2002 21.5 9.55025 21.5 8.52513 20.4749C7.5 19.4497 7.5 17.7998 7.5 14.5Z","stroke":"currentColor","strokeLinecap":"round","strokeLinejoin":"round","strokeWidth":"1.5"}],["path",{"d":"M7.5 16.5C6.10355 16.5 5.40533 16.5 4.84402 16.3036C3.83866 15.9518 3.0482 15.1613 2.69641 14.156C2.5 13.5947 2.5 12.8964 2.5 11.5V9.5C2.5 6.20017 2.5 4.55025 3.52513 3.52513C4.55025 2.5 6.20017 2.5 9.5 2.5H11.5C12.8964 2.5 13.5947 2.5 14.156 2.69641C15.1613 3.0482 15.9518 3.83866 16.3036 4.84402C16.5 5.40533 16.5 6.10355 16.5 7.5","stroke":"currentColor","strokeLinecap":"round","strokeLinejoin":"round","strokeWidth":"1.5"}]],"LinkSquare02":[["path",{"d":"M11.0991 3.00012C7.45013 3.00669 5.53932 3.09629 4.31817 4.31764C3.00034 5.63568 3.00034 7.75704 3.00034 11.9997C3.00034 16.2424 3.00034 18.3638 4.31817 19.6818C5.63599 20.9999 7.75701 20.9999 11.9991 20.9999C16.241 20.9999 18.3621 20.9999 19.6799 19.6818C20.901 18.4605 20.9906 16.5493 20.9972 12.8998","stroke":"currentColor","strokeLinecap":"round","strokeLinejoin":"round","strokeWidth":"1.5"}],["path",{"d":"M20.556 3.49612L11.0487 13.0586M20.556 3.49612C20.062 3.00151 16.7343 3.04761 16.0308 3.05762M20.556 3.49612C21.05 3.99074 21.0039 7.32273 20.9939 8.02714","stroke":"currentColor","strokeLinecap":"round","strokeLinejoin":"round","strokeWidth":"1.5"}]],"Star":[["path",{"d":"M12.7972 2.90494C13.2554 3.57043 13.9479 4.70769 14.6514 6.04507C15.1942 7.07701 15.4657 7.59298 15.8551 7.86959C16.2444 8.14621 16.812 8.2313 17.9472 8.40149C19.5204 8.63736 20.6806 8.89214 21.3467 9.05516C21.735 9.15017 21.9976 9.50036 21.9976 9.9001C21.9976 10.1262 21.9127 10.344 21.7606 10.5113C21.0637 11.2777 20.3487 12.0836 19.4701 12.961C18.605 13.8249 18.1724 14.2569 18.0253 14.7261C17.8781 15.1954 17.9834 15.7792 18.1939 16.9469C18.3735 17.9433 18.5569 19.1306 18.6921 20.4219C18.7528 21.0024 18.2921 21.5 17.7085 21.5C17.6522 21.5 17.5967 21.4962 17.542 21.4824C17.0502 21.3578 15.919 20.7845 14.1246 19.7243C13.0722 19.1025 12.5461 18.7917 11.9993 18.7917C11.4526 18.7917 10.9265 19.1026 9.87427 19.7244C8.08025 20.7845 6.94977 21.3578 6.45797 21.4824C6.40334 21.4962 6.34784 21.5 6.29148 21.5C5.70788 21.5 5.24716 21.0024 5.30793 20.4219C5.44314 19.1306 5.6265 17.9433 5.80612 16.9469C6.01661 15.7792 6.12186 15.1954 5.97471 14.7261C5.82756 14.2569 5.395 13.8249 4.52987 12.961C3.65132 12.0836 2.93633 11.2777 2.23944 10.5113C2.08729 10.344 2.00244 10.1262 2.00244 9.9001C2.00244 9.50036 2.265 9.15017 2.65328 9.05516C3.31945 8.89214 4.4796 8.63736 6.05284 8.40149C7.18801 8.2313 7.75559 8.14621 8.14498 7.86958C8.53437 7.59295 8.80577 7.07698 9.34859 6.04505C10.0521 4.70768 10.7445 3.57044 11.2026 2.90495C11.3825 2.64364 11.6827 2.5 11.9999 2.5C12.3171 2.5 12.6173 2.64364 12.7972 2.90494Z","stroke":"currentColor","strokeLinecap":"round","strokeLinejoin":"round","strokeWidth":"1.5"}]],"Diamond":[["path",{"d":"M5.92089 5.92089C8.15836 3.68342 9.2771 2.56468 10.5857 2.19562C11.5105 1.93479 12.4895 1.93479 13.4143 2.19562C14.7229 2.56468 15.8416 3.68342 18.0791 5.92089C20.3166 8.15836 21.4353 9.2771 21.8044 10.5857C22.0652 11.5105 22.0652 12.4895 21.8044 13.4143C21.4353 14.7229 20.3166 15.8416 18.0791 18.0791C15.8416 20.3166 14.7229 21.4353 13.4143 21.8044C12.4895 22.0652 11.5105 22.0652 10.5857 21.8044C9.2771 21.4353 8.15836 20.3166 5.92089 18.0791C3.68342 15.8416 2.56468 14.7229 2.19562 13.4143C1.93479 12.4895 1.93479 11.5105 2.19562 10.5857C2.56468 9.2771 3.68342 8.15836 5.92089 5.92089Z","stroke":"currentColor","strokeLinejoin":"round","strokeWidth":"1.5"}]],"AlertCircle":[["circle",{"cx":"12","cy":"12","r":"10","stroke":"currentColor","strokeLinecap":"round","strokeLinejoin":"round","strokeWidth":"1.5"}],["path",{"d":"M12 8V12","stroke":"currentColor","strokeLinecap":"round","strokeLinejoin":"round","strokeWidth":"1.5"}],["path",{"d":"M12.125 15.75H12M12.25 15.75C12.25 15.8881 12.1381 16 12 16C11.8619 16 11.75 15.8881 11.75 15.75C11.75 15.6119 11.8619 15.5 12 15.5C12.1381 15.5 12.25 15.6119 12.25 15.75Z","stroke":"currentColor","strokeLinecap":"round","strokeLinejoin":"round","strokeWidth":"1.5"}]],"Idea01":[["path",{"d":"M8 16.4998C6.7725 15.4011 6 13.7768 6 11.9998C6 8.68605 8.68629 5.99976 12 5.99976C15.3137 5.99976 18 8.68605 18 11.9998C18 13.7768 17.2275 15.4011 16 16.4998","stroke":"currentColor","strokeLinecap":"round","strokeWidth":"1.5"}],["path",{"d":"M12 11.9998V16.4998","stroke":"currentColor","strokeLinecap":"round","strokeLinejoin":"round","strokeWidth":"1.5"}],["path",{"d":"M9.5 18.9998H14.5","stroke":"currentColor","strokeLinecap":"round","strokeLinejoin":"round","strokeWidth":"1.5"}],["path",{"d":"M10.5 21.4998H13.5","stroke":"currentColor","strokeLinecap":"round","strokeLinejoin":"round","strokeWidth":"1.5"}],["path",{"d":"M3.5 11.9998H2.5M5.98438 5.97632L5.23438 5.23022M18.0195 5.97632L18.7695 5.23022M21.5 11.9998H20.5M12 2.49976V3.49976","stroke":"currentColor","strokeLinecap":"round","strokeLinejoin":"round","strokeWidth":"1.5"}]],"ArrowLeft01":[["path",{"d":"M15 6C15 6 9.00001 10.4189 9 12C8.99999 13.5812 15 18 15 18","stroke":"currentColor","strokeLinecap":"round","strokeLinejoin":"round","strokeWidth":"1.5"}]],"ArrowRight01":[["path",{"d":"M9.00005 6C9.00005 6 15 10.4189 15 12C15 13.5812 9 18 9 18","stroke":"currentColor","strokeLinecap":"round","strokeLinejoin":"round","strokeWidth":"1.5"}]],"ArrowDown01":[["path",{"d":"M18 9.00005C18 9.00005 13.5811 15 12 15C10.4188 15 6 9 6 9","stroke":"currentColor","strokeLinecap":"round","strokeLinejoin":"round","strokeWidth":"1.5"}]],"ArrowUp01":[["path",{"d":"M17.9998 15C17.9998 15 13.5809 9.00001 11.9998 9C10.4187 8.99999 5.99985 15 5.99985 15","stroke":"currentColor","strokeLinecap":"round","strokeLinejoin":"round","strokeWidth":"1.5"}]]};
const Ico=({n,s=16,fill="none"}:{n:string;s?:number;fill?:string})=><svg width={s} height={s} viewBox="0 0 24 24" fill={fill} aria-hidden style={{display:"block",flex:"0 0 auto"}}>{(HI[n]||[]).map(([t,a],i)=>t==="circle"?<circle key={i} {...(a as any)}/>:<path key={i} {...(a as any)}/>)}</svg>;
const HgIcon=({children}:{children:any})=><i className="hg-ico" aria-hidden>{children}</i>;

// Hide removes a card from the layout; the rest glide into place (transform/opacity only, no layout animation).
const flipGrid=(slot:string,run:()=>void)=>{const g=document.querySelector('.hg-slot[data-slot-id="'+slot+'"] .hg-card-grid');const reduce=!!(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);if(!g||reduce){run();return}const before:Record<string,DOMRect>={};g.querySelectorAll(":scope > .hg-card[data-card-id]").forEach(el=>{before[el.getAttribute("data-card-id")||""]=el.getBoundingClientRect()});run();requestAnimationFrame(()=>{const moved:HTMLElement[]=[];g.querySelectorAll(":scope > .hg-card[data-card-id]").forEach(n=>{const el=n as HTMLElement,b=before[el.getAttribute("data-card-id")||""];if(!b){if(el.animate)el.animate([{opacity:0},{opacity:1}],{duration:200,easing:"ease-out"});return}const a=el.getBoundingClientRect(),dx=b.left-a.left,dy=b.top-a.top;if(Math.abs(dx)<1&&Math.abs(dy)<1)return;if(el.animate){el.animate([{transform:"translate("+dx+"px,"+dy+"px)"},{transform:"none"}],{duration:240,easing:"cubic-bezier(.2,.8,.2,1)"});moved.push(el)}})})};
// ===== Nov 27 (t281u): approvals, drag-and-drop and For later tiles, ported from the Silver Glass package.
// Approvals are device-only (no date suffix) and keyed by the same uid sync-layer uses for For later ("DATE:cardId").
const APPROVAL_KEY="tanzim_drafts_card-approvals",FL_ORDER_KEY="tanzim_drafts_forlater-order";
const cardApproval={read():Record<string,boolean>{try{return JSON.parse(localStorage.getItem(APPROVAL_KEY)||"{}")||{}}catch{return {}}},has(uid:string){return cardApproval.read()[uid]===true},
  toggle(uid:string){const n=cardApproval.read();if(n[uid])delete n[uid];else n[uid]=true;try{localStorage.setItem(APPROVAL_KEY,JSON.stringify(n))}catch{}window.dispatchEvent(new Event("hg-approval"))}};
if(typeof window!=="undefined"){(window as any).cardApproval=cardApproval;window.addEventListener("storage",(e:StorageEvent)=>{if(e.key===APPROVAL_KEY||e.key===null)window.dispatchEvent(new Event("hg-approval"))})}
const reducedMotion=()=>!!(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const GEM_SVG='<i class="hg-ico" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" style="display:block"><path d="M17 9.5L12 3L7 9.5L12 21L17 9.5Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M17.5 4L22 9.5H17M17.5 4L17 9.5M17.5 4L12 3L6.5 4M17 9.5H7M6.5 4L2 9.5H7M6.5 4L7 9.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 9.5L12 21L2 9.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></i>';
const CHECK_SVG='<i class="hg-ico" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" style="display:block"><circle cx="12" cy="12" r="9.25" stroke="currentColor" stroke-width="1.5"/><path d="M8.5 12.4L10.9 14.8L15.6 9.6" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/></svg></i>';
// sync-layer.js renders the For later list; this only re-arranges each rendered item into a 144x144 tile
// (grip + preview toggle + details) and keeps every original button and its listener.
// Posting dates live on the saved item (planDay "YYYY-MM-DD", plannedAt). savedAt is bumped too, because
// sync-layer's merge keeps the newest-savedAt snapshot; that is what carries the date to other devices.
let flAssignDay:(uid:string,day:string)=>boolean=()=>false;
const CAL_OPEN_KEY="tanzim_drafts_forlater-cal-open";
// While dragging, resting on the collapsed "Calendar" bar opens it so a date can be picked.
const planPeek=(el:HTMLElement|null)=>{const b=el?el.closest(".plan-cal-toggle"):null;if(!b)return;const cal=b.closest(".plan-cal") as any;if(cal&&cal.dataset.calOpen!=="true"&&cal.__openCal)cal.__openCal()};
const FL_KEY="tanzim_drafts_forlater";
// Drag near the left/right edge of the (scrollable, on phones) month grid to scroll it sideways.
const planEdgeX=(x:number,y:number)=>{const h=document.elementFromPoint(x,y) as HTMLElement|null,sc=h?(h.closest(".plan-scroll") as HTMLElement|null):null;if(!sc||sc.scrollWidth<=sc.clientWidth+1)return false;
  const r=sc.getBoundingClientRect(),v=x<r.left+44?-10:x>r.right-44?10:0;if(!v)return false;const b=sc.scrollLeft;sc.scrollLeft+=v;return sc.scrollLeft!==b};
function installForLater(){
  const expanded=new Set<string>();let arranging=false,queued=false;
  let calMonth=(()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth(),1)})();
  const readFL=():Record<string,any>=>{try{const v=JSON.parse(localStorage.getItem(FL_KEY)||"null");return v&&v.items&&typeof v.items==="object"?v.items:{}}catch{return {}}};
  const planOf=(uid:string)=>{const it=readFL()[uid];return it&&typeof it.planDay==="string"?it.planDay:""};
  const dayKey=(y:number,m:number,d:number)=>y+"-"+String(m+1).padStart(2,"0")+"-"+String(d).padStart(2,"0");
  const assignDay=(uid:string,day:string)=>{
    if(day&&!/^\d{4}-\d{2}-\d{2}$/.test(day))return false;
    let raw:any=null;try{raw=JSON.parse(localStorage.getItem(FL_KEY)||"null")}catch{raw=null}
    if(!raw||!raw.items||!raw.items[uid])return false;const it=raw.items[uid];
    if(!((Number(it.savedAt)||0)>(Number(it.removedAt)||0)))return false;
    if((it.planDay||"")===day)return true;
    const now=Date.now();raw.items[uid]={...it,planDay:day,plannedAt:Math.max(now,(Number(it.plannedAt)||0)+1),savedAt:Math.max(now,(Number(it.savedAt)||0)+1)};
    expanded.delete(uid);
    try{localStorage.setItem(FL_KEY,JSON.stringify({...raw,version:raw.version||1,items:raw.items}))}catch{return false}
    window.dispatchEvent(new StorageEvent("storage",{key:FL_KEY}));
    const F=(window as any).__hgForLater;if(F&&typeof F.sync==="function")F.sync();
    return true};
  flAssignDay=assignDay;
  const savedOrder=():string[]=>{try{const v=JSON.parse(localStorage.getItem(FL_ORDER_KEY)||"[]");return Array.isArray(v)?v:[]}catch{return []}};
  const editing=()=>!!document.querySelector(".hg-forlater .hg-is-editing,.hg-forlater textarea");
  const setFinish=(art:HTMLElement)=>{const uid=art.dataset.forlaterUid||"",on=cardApproval.has(uid);if(art.dataset.finish!==(on?"blue":"silver"))art.dataset.finish=on?"blue":"silver";
    const b=art.querySelector(".hg-approve-button") as HTMLElement|null;if(!b)return;b.setAttribute("aria-pressed",String(on));b.title=on?"Approved \u00b7 click to unapprove":"Approve this draft";b.setAttribute("aria-label",on?"Approved":"Approve");
    const t=b.querySelector(".hg-approve-label");if(t&&t.textContent!==(on?"Approved":"Approve"))t.textContent=on?"Approved":"Approve"};
  function arrange(event:PointerEvent,art:HTMLElement,list:HTMLElement,handle:HTMLElement){
    if(event.button!==0||!event.isPrimary||editing())return;
    const pointer=event.pointerId,startX=event.clientX,startY=event.clientY,original=Array.from(list.children);let ghost:HTMLElement|null=null,hot:HTMLElement|null=null,ex=0,ey=0,raf=0;
    const hotAt=(x:number,y:number)=>{const u=document.elementFromPoint(x,y) as HTMLElement|null;planPeek(u);const hb=u?(u.closest("[data-plan-day]") as HTMLElement|null):null;if(hb!==hot){if(hot)hot.classList.remove("plan-over");hot=hb;if(hot)hot.classList.add("plan-over")}};
    const tick=()=>{raf=0;if(!ghost)return;const dy=ey<56?-12:ey>innerHeight-56?12:0;let moved=planEdgeX(ex,ey);if(dy){const b=scrollY;window.scrollBy(0,dy);if(b!==scrollY)moved=true}
      if(moved)hotAt(ex,ey);if(dy||moved)raf=requestAnimationFrame(tick)};
    try{handle.setPointerCapture(pointer)}catch{}
    const touchHold=event.pointerType==="touch",pressAt=Date.now();
    const tmove=(te:TouchEvent)=>{if(ghost||(touchHold&&Date.now()-pressAt>=300))te.preventDefault()};window.addEventListener("touchmove",tmove,{passive:false});
    const move=(e:PointerEvent)=>{
      if(e.pointerId!==pointer)return;
      if(!ghost&&Math.hypot(e.clientX-startX,e.clientY-startY)<5)return;
      if(!ghost&&touchHold&&Date.now()-pressAt<300)return;
      if(!ghost){arranging=true;ghost=art.cloneNode(true) as HTMLElement;(ghost as any).inert=true;ghost.removeAttribute("data-forlater-uid");ghost.setAttribute("aria-hidden","true");
        ghost.dataset.expanded="false";const d=ghost.querySelector(".saved-details") as HTMLElement|null;if(d)d.hidden=true;
        ghost.classList.add("saved-floating");(art.closest(".hg-app")||document.body).append(ghost);art.classList.add("saved-placeholder")}
      e.preventDefault();ghost.style.transform="translate("+(e.clientX-72)+"px,"+(e.clientY-13)+"px)"+(reducedMotion()?"":" rotate(-1.5deg)");
      const under=document.elementFromPoint(e.clientX,e.clientY) as HTMLElement|null;planPeek(under);const hb=under?(under.closest("[data-plan-day]") as HTMLElement|null):null;
      if(hb!==hot){if(hot)hot.classList.remove("plan-over");hot=hb;if(hot)hot.classList.add("plan-over")}
      ex=e.clientX;ey=e.clientY;if(!raf)raf=requestAnimationFrame(tick);
      const other=under?(under.closest("[data-forlater-uid]") as HTMLElement|null):null;
      if(!other||other===art||other.parentNode!==list)return;
      const kids=Array.from(list.children) as HTMLElement[],from=kids.indexOf(art),to=kids.indexOf(other),before=kids.map(n=>[n,n.offsetLeft,n.offsetTop] as [HTMLElement,number,number]);
      list.insertBefore(art,from<to?other.nextSibling:other);
      if(!reducedMotion())for(const [n,l,t] of before)if(n!==art&&(l!==n.offsetLeft||t!==n.offsetTop))n.animate([{translate:(l-n.offsetLeft)+"px "+(t-n.offsetTop)+"px"},{translate:"0 0"}],{duration:150,easing:"ease-out"})};
    const end=(e:any)=>{
      if(e.pointerId!==undefined&&e.pointerId!==pointer)return;
      window.removeEventListener("pointermove",move);window.removeEventListener("pointerup",end);window.removeEventListener("pointercancel",end);window.removeEventListener("blur",end);window.removeEventListener("keydown",esc);window.removeEventListener("touchmove",tmove);
      if(ghost){art.dataset.justDragged="1";setTimeout(()=>{delete art.dataset.justDragged},0)}
      if(raf){cancelAnimationFrame(raf);raf=0}if(hot){hot.classList.remove("plan-over");hot=null}
      if(!ghost){arranging=false;return}
      const drop=e.type==="pointerup"?(document.elementFromPoint(e.clientX,e.clientY) as HTMLElement|null):null,bin=drop?(drop.closest("[data-plan-day]") as HTMLElement|null):null;
      if(bin&&bin!==list){if(list.isConnected&&original.every(n=>n.parentNode===list))list.append(...original);art.classList.remove("saved-placeholder");ghost.remove();ghost=null;arranging=false;assignDay(art.dataset.forlaterUid||"",bin.dataset.planDay||"");return}
      const r=list.getBoundingClientRect(),all=list.closest(".hg-forlater-list")||list;
      if(e.type==="pointerup"&&e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom){
        try{localStorage.setItem(FL_ORDER_KEY,JSON.stringify(Array.from(all.querySelectorAll("[data-forlater-uid]")).map(n=>(n as HTMLElement).dataset.forlaterUid).filter(Boolean)))}catch{}
      }else if(list.isConnected&&original.every(n=>n.parentNode===list))list.append(...original);
      art.classList.remove("saved-placeholder");ghost.remove();ghost=null;arranging=false};
    const esc=(e:KeyboardEvent)=>{if(e.key==="Escape"){e.preventDefault();end(e)}};
    window.addEventListener("pointermove",move,{passive:false});window.addEventListener("pointerup",end);window.addEventListener("pointercancel",end);window.addEventListener("blur",end);window.addEventListener("keydown",esc)}
  function enhance(art:HTMLElement,list:HTMLElement){
    if(art.dataset.sg)return;art.dataset.sg="1";
    const uid=art.dataset.forlaterUid||"",pick=(c:string)=>art.querySelector(":scope>."+c) as HTMLElement|null;
    const rm=pick("hg-forlater-remove"),meta=pick("hg-forlater-meta"),topic=pick("hg-forlater-topic"),tx=pick("hg-forlater-text"),dt=pick("hg-forlater-dates"),acts=pick("hg-forlater-actions");
    const tag=art.querySelector(".hg-forlater-tag"),name=(tag&&tag.textContent)||"Saved draft";
    if(acts){const ap=document.createElement("button");ap.type="button";ap.className="hg-button hg-approve-button hg-approve-gem";ap.innerHTML=GEM_SVG;
      ap.addEventListener("click",(e)=>{e.preventDefault();e.stopPropagation();cardApproval.toggle(uid)});acts.prepend(ap)}
    const toggle=document.createElement("button");toggle.type="button";toggle.className="saved-card-toggle";
    const label=document.createElement("span");label.className="saved-label";label.textContent=name;
    const hint=document.createElement("span");hint.className="saved-disclosure";hint.setAttribute("aria-hidden","true");
    const preview=document.createElement("span");preview.className="saved-preview";preview.textContent=(tx&&tx.textContent)||"";
    toggle.append(label,hint,preview);
    const handle=document.createElement("button");handle.type="button";handle.className="saved-grip";handle.title="Drag to reorder";handle.setAttribute("aria-label","Drag "+name+" to reorder");
    handle.addEventListener("pointerdown",(e)=>arrange(e,art,(art.parentElement as HTMLElement)||list,handle));
    const details=document.createElement("div");details.className="saved-details";details.id="saved-details-"+uid.replace(/[^A-Za-z0-9_-]/g,"-");
    const lab=document.createElement("label");lab.className="plan-date";const lt=document.createElement("span");lt.textContent="Posting date";
    const inp=document.createElement("input");inp.type="date";inp.value=planOf(uid);inp.setAttribute("aria-label","Posting date for "+name);
    const note=document.createElement("small");note.textContent="Planning only \u2014 nothing is posted until you press Post on X.";
    inp.addEventListener("change",()=>{const v=inp.value;if(v){const p=v.split("-").map(Number);calMonth=new Date(p[0],p[1]-1,1)}assignDay(uid,v||"")});
    lab.append(lt,inp,note);
    lab.title="Posting date";lt.className="plan-date-label";
    // phones: the month grid scrolls sideways, so bring an opened day card fully into view
    toggle.addEventListener("click",()=>{if(art.closest(".plan-day")&&innerWidth<700)requestAnimationFrame(()=>{if(art.dataset.expanded==="true")art.scrollIntoView({block:"nearest",inline:"nearest",behavior:reducedMotion()?"auto":"smooth"})})});
    const foot=document.createElement("div");foot.className="saved-foot";if(dt){dt.classList.add("saved-footnote");foot.append(dt)}foot.append(lab);
    [meta,topic,tx,acts,foot].forEach(n=>{if(n)details.append(n)});toggle.setAttribute("aria-controls",details.id);
    const show=(open:boolean)=>{art.dataset.expanded=String(open);toggle.setAttribute("aria-expanded",String(open));toggle.setAttribute("aria-label",(open?"Collapse ":"Expand ")+name);
      hint.textContent=open?"Collapse \u25b4":"\u25be";details.hidden=!open;if(open)expanded.add(uid);else expanded.delete(uid)};
    const flip=()=>{if(art.dataset.justDragged)return;
      if(art.classList.contains("hg-is-editing")){const save=art.querySelector(".hg-card-editor-actions button") as HTMLElement|null;if(save){expanded.delete(uid);save.click()}return}
      const before=art.offsetHeight;show(!expanded.has(uid));const after=art.offsetHeight;
      if(!reducedMotion()&&before!==after)art.animate([{height:before+"px"},{height:after+"px"}],{duration:210,easing:"ease-out"})};
    toggle.addEventListener("click",flip);
    art.addEventListener("click",(e)=>{if(!(e.target as HTMLElement).closest("button,a,textarea,input,select,label"))flip()});
    art.addEventListener("pointerdown",(e)=>{const t=e.target as HTMLElement;if(t.closest(".saved-grip"))return;
      if(art.dataset.expanded==="true"?!t.closest(".saved-card-toggle"):!!t.closest("a,input,textarea,select,label,.hg-forlater-remove,.hg-forlater-actions,.saved-details"))return;
      arrange(e,art,(art.parentElement as HTMLElement)||list,t)});
    art.append(handle,toggle);if(rm)art.append(rm);art.append(details);
    show(expanded.has(uid));setFinish(art)}
  const applyOrder=(list:HTMLElement)=>{
    const arts=(Array.from(list.children) as HTMLElement[]).filter(n=>n.dataset&&n.dataset.forlaterUid);if(arts.length<2)return;
    const rank=new Map(savedOrder().map((id,i)=>[id,i] as [string,number])),r=(n:HTMLElement)=>{const v=rank.get(n.dataset.forlaterUid||"");return v===undefined?-1:v};
    const sorted=arts.slice().sort((a,b)=>r(a)-r(b));if(sorted.every((n,i)=>n===arts[i]))return;list.append(...sorted)};
  const el=(tag:string,cls:string,txt?:string)=>{const n=document.createElement(tag);n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
  const buildCal=(list:HTMLElement)=>{
    const y=calMonth.getFullYear(),m=calMonth.getMonth(),cal=el("div","plan-cal");cal.dataset.month=y+"-"+m;
    const inbox=el("section","plan-inbox");inbox.dataset.planDay="";inbox.setAttribute("aria-label","Unscheduled");
    const cap=el("strong","plan-caption","Unscheduled");cap.append(el("span","plan-hint","Saved drafts without a posting date \u00b7 drag one onto a day to plan it"));inbox.append(cap);
    const nav=el("div","plan-nav"),title=el("strong","plan-month",calMonth.toLocaleDateString("en-US",{month:"long",year:"numeric"}));title.setAttribute("aria-live","polite");
    const arrow=(txt:string,delta:number,label:string)=>{const b=el("button","hg-button plan-arrow",txt) as HTMLButtonElement;b.type="button";b.setAttribute("aria-label",label);b.title=label;
      b.addEventListener("click",(e)=>{e.stopPropagation();calMonth=new Date(y,m+delta,1);layout(list)});return b};
    nav.append(arrow("\u2039",-1,"Previous month"),title,arrow("\u203a",1,"Next month"),el("span","plan-other",""));
    const scroll=el("div","plan-scroll"),grid=el("div","plan-grid");
    ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].forEach(n=>grid.append(el("span","plan-weekday",n)));
    const t=new Date(),today=dayKey(t.getFullYear(),t.getMonth(),t.getDate()),days=new Date(y,m+1,0).getDate();
    for(let d=1;d<=days;d++){const key=dayKey(y,m,d),cell=el("section","plan-day");cell.dataset.planDay=key;cell.dataset.col=String(new Date(y,m,d).getDay());
      cell.setAttribute("aria-label",new Date(y,m,d).toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric",year:"numeric"}));
      if(d===1)cell.style.gridColumnStart=String(new Date(y,m,1).getDay()+1);if(key===today)cell.classList.add("plan-today");
      cell.append(el("strong","plan-caption",String(d)));grid.append(cell)}
    scroll.append(grid);const hold=el("div","plan-hold");hold.hidden=true;
    const body=el("div","plan-cal-body");body.append(nav,scroll);const bar=el("button","plan-cal-toggle") as HTMLButtonElement;bar.type="button";
    const bl=el("span","plan-cal-title","Calendar"),bm=el("span","plan-cal-month",calMonth.toLocaleDateString("en-US",{month:"long",year:"numeric"})),bc=el("span","plan-cal-chev","\u25be");bc.setAttribute("aria-hidden","true");bar.append(bl,bm,bc);
    const setCal=(on:boolean)=>{body.hidden=!on;bar.setAttribute("aria-expanded",String(on));cal.dataset.calOpen=String(on);try{localStorage.setItem(CAL_OPEN_KEY,on?"1":"0")}catch{}};
    bar.addEventListener("click",(e)=>{e.stopPropagation();setCal(body.hidden)});(cal as any).__openCal=()=>{if(body.hidden)setCal(true)};
    body.id="plan-cal-body-"+y+"-"+m;bar.setAttribute("aria-controls",body.id);
    let on=false;try{on=localStorage.getItem(CAL_OPEN_KEY)==="1"}catch{}
    cal.append(inbox,bar,body,hold);body.hidden=!on;bar.setAttribute("aria-expanded",String(on));cal.dataset.calOpen=String(on);return cal};
  const layout=(list:HTMLElement)=>{
    if(arranging)return;
    let cal=list.querySelector(":scope>.plan-cal") as HTMLElement|null;const mk=calMonth.getFullYear()+"-"+calMonth.getMonth();
    if(cal&&cal.dataset.month!==mk){cal.querySelectorAll(".hg-forlater-item[data-forlater-uid],.hg-forlater-empty").forEach(a=>list.append(a));cal.remove();cal=null}
    if(!cal){cal=buildCal(list);list.prepend(cal)}
    const items=readFL(),inbox=cal.querySelector(".plan-inbox") as HTMLElement,hold=cal.querySelector(".plan-hold") as HTMLElement;let other=0;
    const empty=list.querySelector(".hg-forlater-empty");if(empty&&empty.parentNode!==inbox)inbox.append(empty);
    list.querySelectorAll(".hg-forlater-item[data-forlater-uid]").forEach(n=>{const a=n as HTMLElement,it=items[a.dataset.forlaterUid||""],day=it&&typeof it.planDay==="string"?it.planDay:"";
      const bin=day?(cal!.querySelector('[data-plan-day="'+day+'"]') as HTMLElement|null):inbox;if(!bin)other++;const dest=bin||hold;if(a.parentNode!==dest)dest.append(a)});
    const o=cal.querySelector(".plan-other") as HTMLElement;const ot=other?other+" scheduled in other months":"";if(o.textContent!==ot)o.textContent=ot;
    cal.querySelectorAll("[data-plan-day]").forEach(b=>applyOrder(b as HTMLElement))};
  const scan=()=>{document.querySelectorAll(".hg-forlater-list").forEach(l=>{const list=l as HTMLElement;list.querySelectorAll(".hg-forlater-item[data-forlater-uid]").forEach(a=>enhance(a as HTMLElement,list));layout(list)})};
  const mo=new MutationObserver(()=>{if(queued)return;queued=true;queueMicrotask(()=>{queued=false;scan()})});
  mo.observe(document.getElementById("root")||document.body,{childList:true,subtree:true});scan();
  const onAp=()=>document.querySelectorAll(".hg-forlater-item[data-sg]").forEach(a=>setFinish(a as HTMLElement));window.addEventListener("hg-approval",onAp);
  const onEsc=(e:KeyboardEvent)=>{if(e.key!=="Escape"||e.defaultPrevented)return;const box=document.querySelector('.hg-forlater[data-open="true"]') as HTMLElement|null;
    if(!box||editing()||document.querySelector(".floating-draft,.saved-floating,.hg-themes-menu"))return;const F=(window as any).__hgForLater;
    if(F&&typeof F.open==="function"){F.open(false);const t=box.querySelector(".hg-forlater-toggle") as HTMLElement|null;if(t)t.focus({preventScroll:true} as any)}};
  window.addEventListener("keydown",onEsc);
  const onDown=(e:PointerEvent)=>{const box=document.querySelector('.hg-forlater[data-open="true"]') as HTMLElement|null;if(!box)return;const t=e.target as HTMLElement|null;
    if(!t||!t.isConnected||box.contains(t))return;
    if(t.closest(".hg-themes,.hg-bright-pop,.hg-grip,.saved-floating,.floating-draft,.hg-later-button,.hg-later-chip,#hg-sync-status"))return;
    if(arranging||document.body.classList.contains("hg-dragging")||editing())return;
    const F=(window as any).__hgForLater;if(!F||typeof F.open!=="function")return;
    if(!t.closest("[data-slot-id] [data-card-id]")){F.open(false);return}
    let dragged=false;const mv=()=>{if(document.body.classList.contains("hg-dragging"))dragged=true};
    const up=()=>{window.removeEventListener("pointermove",mv,true);window.removeEventListener("pointerup",up,true);window.removeEventListener("pointercancel",up,true);if(!dragged&&!document.body.classList.contains("hg-dragging"))F.open(false)};
    window.addEventListener("pointermove",mv,true);window.addEventListener("pointerup",up,true);window.addEventListener("pointercancel",up,true)};
  document.addEventListener("pointerdown",onDown,true);
  return ()=>{mo.disconnect();window.removeEventListener("hg-approval",onAp);window.removeEventListener("keydown",onEsc);document.removeEventListener("pointerdown",onDown,true);flAssignDay=()=>false}}
// Nov 29 (t296u): steady blue approval glow. One light per approved, visible card (slot cards and For later
// tiles share data-finish="blue"), drawn in .approval-light-layer under all content. Follows scroll, resize
// and drags (tracks the floating copy while a card is lifted). On only while .hg-app[data-approval-light="on"].
const APPROVED_SEL='[data-slot-id] [data-card-id][data-finish="blue"],.hg-forlater-item[data-forlater-uid][data-finish="blue"]';
function installApprovalLight(){
  let board:HTMLElement|null=null,layer:HTMLElement|null=null,frame=0,dragging=false;const lights=new Map<Element,HTMLElement>();
  const queue=()=>{if(!frame)frame=requestAnimationFrame(update)};
  const sizes=new ResizeObserver(queue);
  function update(){
    frame=0;const b=document.querySelector(".hg-app") as HTMLElement|null,l=b?(b.querySelector(":scope>.approval-light-layer") as HTMLElement|null):null;
    if(b!==board||l!==layer){for(const [,lt] of lights)lt.remove();lights.clear();board=b;layer=l;if(board)sizes.observe(board)}
    if(!board||!layer)return;
    const active=new Set<Element>();
    if(board.dataset.approvalLight==="on"){
      const origin=layer.getBoundingClientRect();
      board.querySelectorAll(APPROVED_SEL).forEach(card=>{
        let src:Element=card;
        if(card.classList.contains("drop-placeholder")){const f=board!.querySelector(".floating-draft");if(f)src=f}
        else if(card.classList.contains("saved-placeholder")){const f=board!.querySelector(".saved-floating");if(f)src=f}
        const r=src.getBoundingClientRect();if(!r.width||!r.height)return;
        if(r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)return;
        active.add(card);let lt=lights.get(card);
        if(!lt){lt=document.createElement("div");lt.className="approval-light-source";layer!.append(lt);lights.set(card,lt);sizes.observe(card);
          const me=lt;requestAnimationFrame(()=>requestAnimationFrame(()=>{if(lights.get(card)===me)me.classList.add("is-lit")}))}
        const vis=(src.querySelector(":scope>.hg-card")||src) as HTMLElement;
        lt.style.transform="translate("+(r.left-origin.left+r.width/2)+"px,"+(r.top-origin.top+r.height/2)+"px)";
        lt.style.setProperty("--card-width",r.width+"px");lt.style.setProperty("--card-height",r.height+"px");
        const rad=getComputedStyle(vis).borderTopLeftRadius;if(rad&&rad!=="0px")lt.style.setProperty("--card-radius",rad)})}
    for(const [card,lt] of lights){if(active.has(card))continue;lights.delete(card);sizes.unobserve(card);lt.classList.remove("is-lit");setTimeout(()=>lt.remove(),reducedMotion()?0:190)}
    if(dragging&&lights.size)queue()}
  const mo=new MutationObserver(recs=>{if(recs.some(r=>!(layer&&layer.contains(r.target))))queue()});
  mo.observe(document.getElementById("root")||document.body,{subtree:true,childList:true,attributes:true,attributeFilter:["data-finish","data-approval-light","hidden","class","data-expanded"]});
  const down=(e:PointerEvent)=>{const t=e.target as HTMLElement|null;if(t&&t.closest&&t.closest(".hg-grip,.saved-grip,[data-slot-id] [data-card-id],.hg-forlater-item")){dragging=true;queue()}};
  const endDrag=()=>{dragging=false;queue();setTimeout(queue,400)};
  document.addEventListener("pointerdown",down,true);window.addEventListener("pointerup",endDrag);window.addEventListener("pointercancel",endDrag);window.addEventListener("blur",endDrag);
  window.addEventListener("scroll",queue,{capture:true,passive:true});window.addEventListener("resize",queue);queue();
  return ()=>{mo.disconnect();sizes.disconnect();cancelAnimationFrame(frame);document.removeEventListener("pointerdown",down,true);window.removeEventListener("pointerup",endDrag);window.removeEventListener("pointercancel",endDrag);
    window.removeEventListener("blur",endDrag);window.removeEventListener("scroll",queue,{capture:true} as any);window.removeEventListener("resize",queue);for(const [,lt] of lights)lt.remove();lights.clear()}}
// ===== Nov 30: X-style post card (renders item.post when the routine fills it; compact fallback otherwise) =====
type XPost={name?:string;handle?:string;verified?:boolean;avatar?:string;text?:string;postedAt?:string;views?:number;replies?:number;reposts?:number;likes?:number;bookmarks?:number;asOf?:string;photo?:string};
const XC_TZ="Asia/Dhaka";
const xcNum=(n:any)=>{const v=Number(n);if(n===null||n===undefined||n===""||!isFinite(v))return "";try{return new Intl.NumberFormat("en-US",{notation:"compact",maximumFractionDigits:1}).format(v)}catch{return String(v)}};
const xcWhen=(iso?:string)=>{if(!iso)return "";const d=new Date(iso);if(isNaN(d.getTime()))return "";try{const t=new Intl.DateTimeFormat("en-US",{timeZone:XC_TZ,hour:"numeric",minute:"2-digit"}).format(d),day=new Intl.DateTimeFormat("en-US",{timeZone:XC_TZ,month:"short",day:"numeric",year:"numeric"}).format(d);return t+" \u00b7 "+day}catch{return ""}};
const xcAsOf=(iso?:string)=>{if(!iso)return "";const d=new Date(iso);if(isNaN(d.getTime()))return "";try{return "as of "+new Intl.DateTimeFormat("en-GB",{timeZone:XC_TZ,hour:"2-digit",minute:"2-digit",hourCycle:"h23"} as any).format(d)+" Dhaka"}catch{return ""}};
const xcLine=(t?:string,max=120)=>{const v=String(t||"").replace(/\s+/g," ").trim();return v.length>max?v.slice(0,max-1).trimEnd()+"\u2026":v};
const XC_ICON:Record<string,string>={
  replies:"M1.75 10c0-4.42 3.58-8 8-8h4.37c4.48 0 8.13 3.64 8.13 8.13 0 2.96-1.6 5.68-4.2 7.11L10 21.5v-3.5h-.25c-4.42 0-8-3.58-8-8zm8-6c-3.31 0-6 2.69-6 6s2.69 6 6 6h2.25v2.12l4.88-2.62c1.95-1.07 3.12-3.12 3.12-5.37C20.12 6.73 17.39 4 14.12 4H9.75z",
  reposts:"M4.5 3.88l4.43 4.14-1.36 1.46L5.5 7.55V16c0 1.1.9 2 2 2H13v2H7.5c-2.21 0-4-1.79-4-4V7.55L1.43 9.48.07 8.02 4.5 3.88zM16.5 6H11V4h5.5c2.21 0 4 1.79 4 4v8.45l2.07-1.93 1.36 1.46-4.43 4.14-4.43-4.14 1.36-1.46 2.07 1.93V8c0-1.1-.9-2-2-2z",
  likes:"M16.7 5.5c-1.07-.05-2.3.45-3.31 1.86l-1.39 1.9-1.4-1.9C9.6 5.95 8.36 5.45 7.3 5.5c-1.09.06-2.13.63-2.84 1.53-1.37 1.73-1.32 4.6 1.77 7.6 1.43 1.38 3.32 2.92 5.77 4.6 2.45-1.68 4.34-3.22 5.77-4.6 3.09-3 3.14-5.87 1.77-7.6-.71-.9-1.75-1.47-2.84-1.53zM12 21.82l-.56-.38c-2.81-1.86-4.94-3.55-6.53-5.1C1.55 13.1 1.2 9.47 2.88 7.36 3.93 6.03 5.47 5.21 7.14 5.13c1.7-.09 3.39.65 4.86 2.27 1.47-1.62 3.16-2.36 4.86-2.27 1.67.08 3.21.9 4.26 2.23 1.68 2.11 1.33 5.74-2.03 8.98-1.59 1.55-3.72 3.24-6.53 5.1l-.56.38z",
  bookmarks:"M4 4.5C4 3.12 5.12 2 6.5 2h11C18.88 2 20 3.12 20 4.5v18.44l-8-5.71-8 5.71V4.5zM6.5 4c-.28 0-.5.22-.5.5v14.56l6-4.29 6 4.29V4.5c0-.28-.22-.5-.5-.5h-11z",
  views:"M8.75 21V3h2v18h-2zM18 21V8.5h2V21h-2zM4 21l.004-10h2L6 21H4zm9.248 0v-7h2v7h-2z"};
const XC_LABEL:Record<string,string>={replies:"replies",reposts:"reposts",likes:"likes",bookmarks:"bookmarks",views:"views"};
const XC_TICK="M20.396 11c-.018-.646-.215-1.275-.57-1.816-.354-.54-.852-.972-1.438-1.246.223-.607.27-1.264.14-1.897-.131-.634-.437-1.218-.882-1.687-.47-.445-1.053-.75-1.687-.882-.633-.13-1.29-.083-1.897.14-.273-.587-.704-1.086-1.245-1.44S11.647 1.62 11 1.604c-.646.017-1.273.213-1.813.568s-.969.854-1.24 1.44c-.608-.223-1.267-.272-1.902-.14-.635.13-1.22.436-1.69.882-.445.47-.749 1.055-.878 1.688-.13.633-.08 1.29.144 1.896-.587.274-1.087.705-1.443 1.245-.356.54-.555 1.17-.574 1.817.02.647.218 1.276.574 1.817.356.54.856.972 1.443 1.245-.224.606-.274 1.263-.144 1.896.13.634.433 1.218.877 1.688.47.443 1.054.747 1.687.878.633.132 1.29.084 1.897-.136.274.586.705 1.084 1.246 1.439.54.354 1.17.551 1.816.569.647-.016 1.276-.213 1.817-.567s.972-.854 1.245-1.44c.604.239 1.266.296 1.903.164.636-.132 1.22-.438 1.69-.882.445-.47.749-1.055.878-1.688.13-.633.08-1.29-.144-1.896.587-.273 1.084-.704 1.438-1.244.354-.541.553-1.17.57-1.816zM9.662 14.85l-3.429-3.428 1.293-1.302 2.072 2.072 4.4-4.794 1.347 1.246z";
const xcSvg=(d:string,cls:string)=><svg className={cls} viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d={d}/></svg>;
function XPostCard({post,href,handle,fallbackText,note}:{post?:XPost;href:string;handle?:string;fallbackText?:string;note?:string}){
  const p:XPost=post&&typeof post==="object"?post:{};const full=!!(post&&typeof post==="object"&&(p.text||p.name));
  const h=String(p.handle||handle||"").replace(/^@/,""),name=p.name||(h?h:"X post"),initial=(name||h||"X").replace(/^@/,"").charAt(0).toUpperCase()||"X";
  const when=full?xcWhen(p.postedAt):"",asOf=full?xcAsOf(p.asOf):"";
  const metrics=full?(["replies","reposts","likes","bookmarks","views"] as const).map(k=>[k,xcNum((p as any)[k])] as [string,string]).filter(m=>m[1]!==""):[];
  const text=full?String(p.text||""):xcLine(fallbackText,140);
  const photo=full&&p.photo?String(p.photo):"";
  return <div className="xc-wrap"><a className={"xc-card"+(full?"":" xc-compact")} href={href} target="_blank" rel="noopener noreferrer" aria-label={"Open "+(h?"@"+h+"'s":"the")+" post on X"} onClick={(e:any)=>e.stopPropagation()}>
    <div className="xc-head"><span className="xc-avatar" aria-hidden="true"><span className="xc-initial">{initial}</span>{full&&p.avatar?<img src={String(p.avatar).replace("_normal","_bigger")} alt="" loading="lazy" referrerPolicy="no-referrer" onError={(e:any)=>{e.currentTarget.style.display="none"}}/>:null}</span>
      <span className="xc-who"><span className="xc-name-row"><span className="xc-name">{name}</span>{full&&p.verified?<svg className="xc-tick" viewBox="0 0 22 22" aria-label="Verified account" role="img"><path d={XC_TICK}/></svg>:null}</span>{h?<span className="xc-handle">{"@"+h}</span>:null}</span>
      <svg className="xc-logo" viewBox="0 0 24 24" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg></div>
    {text?<div className={"xc-text"+(full?"":" xc-oneline")}>{text}</div>:null}
    {when?<div className="xc-time">{when}</div>:null}
    {metrics.length||asOf?<div className="xc-metrics">{metrics.map(([k,v])=><span className="xc-metric" key={k} title={v+" "+XC_LABEL[k]} aria-label={v+" "+XC_LABEL[k]}>{xcSvg(XC_ICON[k],"xc-ico")}<span>{v}</span></span>)}{asOf?<span className="xc-asof">{asOf}</span>:null}</div>:null}
    {!full?<div className="xc-open">{"View on X \u2197"}</div>:null}
  </a>{photo?<img className="xc-photo" src={photo} alt="Post image"/>:null}{note?<div className="xc-note">{xcLine(note,150)}</div>:null}</div>}
// Tip bar (Dec 11, 2026): replaces the unused filter bar (All types / Search text / Undo / Show hidden).
// Daily set of 10 = 5 rotating picks from the user's 60 + the 5 research tips. Bar shows today's #1; the panel pages 10 at a time.
const TIP_RC="From this week's research";
const tipDhakaDay=():number=>{try{const s=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Dhaka",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());const p=s.split("-").map(Number);return Math.floor(Date.UTC(p[0],p[1]-1,p[2])/86400000)}catch{return Math.floor((Date.now()+6*3600000)/86400000)}};
const TIP_FEAT="Hugeicons feature ideas";
const tipDailySet=(day:number):TipItem[]=>{const feats=TIPS.filter(t=>t.cat===TIP_FEAT),picks=TIPS.filter(t=>t.cat!==TIP_RC&&t.cat!==TIP_FEAT),res=TIPS.filter(t=>t.cat===TIP_RC),P=picks.length,R=res.length,out:TipItem[]=[];if(P){const st=((day*5)%P+P)%P;for(let i=0;i<Math.min(5,P);i++)out.push(picks[(st+i)%P])}if(R){const st=R>5?(((day*5)%R)+R)%R:0;for(let i=0;i<Math.min(5,R);i++)out.push(res[(st+i)%R])}return feats.concat(out)};
const tipPages=(day:number):TipItem[][]=>{const first=tipDailySet(day),seen=new Set(first.map(t=>t.n)),rest=TIPS.filter(t=>!seen.has(t.n)),pages=[first];for(let i=0;i<rest.length;i+=10)pages.push(rest.slice(i,i+10));return pages};
// ===== Dec 15, 2026: Reply drafts section (approved by Tanzim). Cards come from reply-drafts/cards.json in the
// board repo (updated by Hugeicons Reply guy), fetched at runtime, so daily rebuilds need no changes.
// Replied ticks + pasted replies live in localStorage "tanzim_drafts_replies" and sync to board_state day='replies'.
const RD_KEY="tanzim_drafts_replies",RD_DAY="replies",RD_MAX=15,RD_FILE="reply-drafts/cards.json";
type RdItem={id:string;url?:string;replied?:boolean;repliedAt?:number;replyText?:string;replyTextAt?:number;dismissed?:boolean;dismissedAt?:number};
type RdState={version:number;items:Record<string,RdItem>};
type RdCard={id:string;url:string;dateAdded:string;post?:XPost;breakdown:string};
const rdIdOf=(c:any)=>{const u=String((c&&(c.xUrl||c.url))||"");const m=u.match(/status\/(\d+)/);return String((c&&c.id)||(m?m[1]:u))};
const rdParse=(raw:any):RdState=>{let v=raw;try{if(typeof v==="string")v=JSON.parse(v)}catch{v=null}const items:Record<string,RdItem>={};const src=v&&typeof v==="object"&&v.items&&typeof v.items==="object"?v.items:{};Object.keys(src).forEach(k=>{const it=src[k];if(it&&typeof it==="object")items[k]={...it,id:String(it.id||k)}});return {version:1,items}};
const rdMerge=(a:RdState,b:RdState):RdState=>{const items:Record<string,RdItem>={};new Set([...Object.keys(a.items),...Object.keys(b.items)]).forEach(k=>{const x=a.items[k],y=b.items[k];if(!x||!y){items[k]=(x||y);return}const rep=(Number(x.repliedAt)||0)>=(Number(y.repliedAt)||0)?x:y,txt=(Number(x.replyTextAt)||0)>=(Number(y.replyTextAt)||0)?x:y;items[k]={id:k,url:x.url||y.url,replied:!!rep.replied,repliedAt:Number(rep.repliedAt)||0,replyText:String(txt.replyText||""),replyTextAt:Number(txt.replyTextAt)||0,dismissed:(Number(x.dismissedAt)||0)===(Number(y.dismissedAt)||0)?!!(x.dismissed||y.dismissed):!!((Number(x.dismissedAt)||0)>(Number(y.dismissedAt)||0)?x:y).dismissed,dismissedAt:Math.max(Number(x.dismissedAt)||0,Number(y.dismissedAt)||0)}});return {version:1,items}};
const rdCanon=(s:RdState)=>JSON.stringify(Object.keys(s.items).sort().map(k=>{const i=s.items[k];return [k,!!i.replied,Number(i.repliedAt)||0,i.replyText||"",Number(i.replyTextAt)||0,!!i.dismissed,Number(i.dismissedAt)||0]}));
const rdRead=():RdState=>{try{return rdParse(localStorage.getItem(RD_KEY))}catch{return {version:1,items:{}}}};
let rdCfg:{url:string;key:string}|null|undefined;
const rdConfig=()=>{if(rdCfg!==undefined)return rdCfg;rdCfg=null;try{for(const s of Array.from(document.scripts)){const t=s.textContent||"";const u=t.match(/var supabaseUrl = '(https:\/\/[a-z0-9]+\.supabase\.co)'/),k=t.match(/apiKey = '([^']+)'/);if(u&&k&&k[1].indexOf("__")!==0){rdCfg={url:u[1],key:k[1]};break}}}catch{}return rdCfg};
const rdHeaders=(prefer:string)=>{const c=rdConfig()!;return {apikey:c.key,Authorization:"Bearer "+c.key,"Content-Type":"application/json",Prefer:prefer}};
const rdPull=async():Promise<RdState|null>=>{const c=rdConfig();if(!c)return null;const r=await fetch(c.url+"/rest/v1/board_state?day=eq."+RD_DAY+"&select=state",{headers:rdHeaders(""),cache:"no-store"});if(!r.ok)throw new Error("replies fetch "+r.status);const rows=await r.json();if(!rows.length)return {version:1,items:{}};const st=rows[0].state;return rdParse(st&&st.state?st.state[RD_KEY]:null)};
let rdTimer:any=null,rdBusy=false,rdAgain=false;
const rdSave=async()=>{if(rdBusy){rdAgain=true;return}rdBusy=true;try{const remote=await rdPull();const local=rdRead();const merged=remote?rdMerge(local,remote):local;if(rdCanon(merged)!==rdCanon(local)){localStorage.setItem(RD_KEY,JSON.stringify(merged));window.dispatchEvent(new Event("hg-replies"))}const c=rdConfig();if(c&&(!remote||rdCanon(merged)!==rdCanon(remote))){const now=new Date().toISOString();const r=await fetch(c.url+"/rest/v1/board_state?on_conflict=day",{method:"POST",headers:rdHeaders("resolution=merge-duplicates,return=minimal"),body:JSON.stringify({day:RD_DAY,state:{version:1,savedAt:now,state:{[RD_KEY]:JSON.stringify(merged)}},updated_at:now})});if(!r.ok)throw new Error("replies save "+r.status)}}catch{}finally{rdBusy=false;if(rdAgain){rdAgain=false;rdSchedule(1500)}}};
const rdSchedule=(ms=800)=>{clearTimeout(rdTimer);rdTimer=setTimeout(()=>rdSave(),ms)};
const rdWrite=(id:string,url:string,patch:Partial<RdItem>)=>{const s=rdRead(),now=Date.now(),cur:RdItem=s.items[id]||{id,url,replied:false,repliedAt:0,replyText:"",replyTextAt:0};s.items[id]={...cur,...patch,id,url:url||cur.url};try{localStorage.setItem(RD_KEY,JSON.stringify(s))}catch{}window.dispatchEvent(new Event("hg-replies"));rdSchedule()};
const rdInline=(s:string,kp:string)=>s.split(/(\*\*[\s\S]+?\*\*)/g).map((p,i)=>p.length>4&&p.startsWith("**")&&p.endsWith("**")?<strong key={kp+i}>{p.slice(2,-2).split("\u2028").map((q,j)=>j?<span key={j}><br/>{q}</span>:q)}</strong>:<span key={kp+i}>{p}</span>);
const rdPlace=(el:HTMLElement|null)=>{if(!el)return;el.style.left="0";el.style.right="auto";const r=el.getBoundingClientRect();let dx=0;if(r.right>innerWidth-12)dx=innerWidth-12-r.right;if(r.left+dx<12)dx=12-r.left;if(dx)el.style.left=dx+"px"};
const rdFallback=(t:string,ok:()=>void)=>{const ta=document.createElement("textarea");ta.value=t;document.body.appendChild(ta);ta.select();try{document.execCommand("copy");ok()}catch{}document.body.removeChild(ta)};
function RdMarkdown({text}:{text:string}){const lines=String(text||"").replace(/\r/g,"").replace(/\*\*[\s\S]+?\*\*/g,m=>m.replace(/\n/g,"\u2028")).split(/\n/);const out:any[]=[];let list:{t:string;sub:boolean}[]=[];
  const flush=()=>{if(list.length){const k="u"+out.length;out.push(<ul key={k}>{list.map((l,i)=><li key={i} className={l.sub?"rd-sub":undefined}>{rdInline(l.t,k+"-"+i)}</li>)}</ul>);list=[]}};
  lines.forEach((line,i)=>{const b=line.match(/^(\s*)(?:[-*\u2022]|\d+[.)])\s+(.*)$/);if(b){list.push({t:b[2],sub:b[1].length>=2});return}flush();if(!line.trim())return;const h=line.match(/^\s*#{1,4}\s+(.*)$/);const t=h?h[1]:line;const whole=t.trim().match(/^\*\*([\s\S]+?)\*\*:?$/);out.push(whole?<p key={i} className={/^main post/i.test(whole[1])?"rd-h rd-main":"rd-h"}><strong>{whole[1].split("\u2028").map((q,j)=>j?<span key={j}><br/>{q}</span>:q)}</strong></p>:<p key={i}>{rdInline(t,"p"+i)}</p>)});
  flush();return <div className="rd-md">{out}</div>}
const rdType:Record<string,any>={};const saveTxtRef:{current:null|((c:RdCard,v:string)=>void)}={current:null};
// Dec 21, 2026 · HC-26: Reply drafts as a header tab, native X-feed layout, top-left Grok button reveals the breakdown.
const RF_GROK_PATHS=["M9.26973 16.195L16.8609 10.5571C17.2331 10.2808 17.765 10.3889 17.9806 10.8155C19.1149 13.0601 18.7026 15.7971 16.8402 17.6713C14.9779 19.5455 12.3727 19.9393 9.97375 18.8194L7.39375 20.022C11.0937 22.5679 15.5873 21.9357 18.3951 19.1101C20.6224 16.8692 21.3123 13.8148 20.6674 11.0588L20.6712 11.0626C19.7358 7.00938 20.9008 5.38889 23.2873 2.07947C23.3439 2.0014 23.4004 1.92333 23.457 1.84336L20.3156 5.00603V4.99614L9.26784 16.197","M7.62321 17.8437C4.95928 15.2812 5.41861 11.3133 7.69136 9.02587C9.37206 7.33412 12.1266 6.6437 14.5305 7.66153L17.1026 6.46691C16.6394 6.12996 16.046 5.76614 15.3663 5.5078C12.2934 4.23288 8.61441 4.86704 6.11679 7.38006C3.79333 9.71796 3.06265 13.3125 4.3174 16.3816C5.25466 18.6746 3.72076 20.2966 2.17201 21.9357C1.62307 22.5167 1.07225 23.0996 0.666016 23.7139L7.62133 17.8456"];
const RfGrokIcon=({s=16}:{s?:number})=><svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true" focusable="false" style={{display:"block"}}>{RF_GROK_PATHS.map((d,i)=><path key={i} d={d} fill="currentColor"/>)}</svg>;
const rfWhen=(iso?:string)=>{if(!iso)return "";const d=new Date(iso);if(isNaN(d.getTime()))return "";try{const day=new Intl.DateTimeFormat("en-US",{timeZone:XC_TZ,month:"short",day:"numeric"}).format(d),t=new Intl.DateTimeFormat("en-US",{timeZone:XC_TZ,hour:"numeric",minute:"2-digit"}).format(d);return day+" \u00b7 "+t}catch{return ""}};
const rfInitial=(name:string,h:string)=>{const s=String(name||h||"X").trim();return (s.charAt(0)||"X").toUpperCase()};
// Dec 21, 2026 · HC-26b: Grok button moved to the top-right action row, breakdown in a sticky right panel (inline on narrow screens), X Dark / X White feed theme.
const RF_THEME_KEY="tanzim_drafts_reply-theme";
function ReplyDrafts({onCount,active}:{onCount?:(n:number)=>void;active?:boolean}){
  const [cards,setCards]=useState<RdCard[]|null>(null),[err,setErr]=useState(false),[st,setSt]=useState<RdState>(()=>rdRead());
  const [sel,setSel]=useState(""),[copied,setCopied]=useState(""),[drafts,setDrafts]=useState<Record<string,string>>({}),[txtOpen,setTxtOpen]=useState<Record<string,boolean>>({});
  const [xt,setXt]=useState<string>(()=>{try{return localStorage.getItem(RF_THEME_KEY)==="light"?"light":"dark"}catch{return "dark"}});
  const [leaving,setLeaving]=useState<Record<string,boolean>>({}),[undo,setUndo]=useState<{id:string;url:string}|null>(null);const undoT=useRef<any>(null),leaveT=useRef<Record<string,any>>({});
  useEffect(()=>{try{localStorage.setItem(RF_THEME_KEY,xt)}catch{}},[xt]);
  useEffect(()=>{const app=document.querySelector('.hg-app');if(!app)return;const on=!!active;app.classList.toggle('hg-rx',on);app.classList.toggle('hg-rx-light',on&&xt==='light');app.classList.toggle('hg-rx-dark',on&&xt!=='light');document.documentElement.classList.toggle('hg-rx-dark',on&&xt!=='light');document.documentElement.classList.toggle('hg-rx-light',on&&xt==='light');return()=>{app.classList.remove('hg-rx','hg-rx-light','hg-rx-dark');document.documentElement.classList.remove('hg-rx-dark','hg-rx-light')}},[active,xt]);
  useEffect(()=>{let alive=true;const load=()=>fetch(new URL(RD_FILE,location.href).href+"?v="+Date.now(),{cache:"no-store"}).then(r=>{if(r.status===404)return [];if(!r.ok)throw new Error(String(r.status));return r.json()}).then(j=>{if(!alive)return;const arr:any[]=Array.isArray(j)?j:(j&&Array.isArray(j.cards)?j.cards:[]);const seen=new Set<string>();const list:RdCard[]=[];arr.forEach(c=>{if(!c||typeof c!=="object")return;const id=rdIdOf(c);if(!id||seen.has(id))return;seen.add(id);list.push({id,url:String(c.xUrl||c.url||""),dateAdded:String(c.dateAdded||c.addedAt||""),post:c.post&&typeof c.post==="object"?c.post:undefined,breakdown:String(c.breakdown||"")})});setCards(list);setErr(false)}).catch(()=>{if(alive){setCards(c=>c||[]);setErr(true)}});
    load();const refresh=()=>{if(document.visibilityState==="visible"){load();rdPull().then(remote=>{if(!remote)return;const m=rdMerge(rdRead(),remote);if(rdCanon(m)!==rdCanon(rdRead())){try{localStorage.setItem(RD_KEY,JSON.stringify(m))}catch{}}setSt(rdRead())}).catch(()=>{})}};
    document.addEventListener("visibilitychange",refresh);const onSt=()=>setSt(rdRead());window.addEventListener("hg-replies",onSt);window.addEventListener("storage",(e:StorageEvent)=>{if(e.key===RD_KEY||e.key===null)onSt()});
    rdPull().then(remote=>{if(!remote)return;const local=rdRead(),m=rdMerge(local,remote);if(rdCanon(m)!==rdCanon(local)){try{localStorage.setItem(RD_KEY,JSON.stringify(m))}catch{}}setSt(rdRead());if(rdCanon(m)!==rdCanon(remote))rdSchedule(500)}).catch(()=>{});
    return()=>{alive=false;document.removeEventListener("visibilitychange",refresh);window.removeEventListener("hg-replies",onSt)}},[]);
  useEffect(()=>{if(!sel)return;const k=(e:KeyboardEvent)=>{if(e.key==="Escape")setSel("")};document.addEventListener("keydown",k);return()=>document.removeEventListener("keydown",k)},[sel]);
  const isRep=(id:string)=>!!(st.items[id]&&st.items[id].replied);
  const isDis=(id:string)=>!!(st.items[id]&&st.items[id].dismissed);
  const ts=(c:RdCard)=>{const t=Date.parse(c.dateAdded);return isNaN(t)?0:t};
  const shown=useMemo(()=>{const l=(cards||[]).filter(c=>!isDis(c.id)).sort((a,b)=>ts(b)-ts(a));return [...l.filter(c=>!isRep(c.id)),...l.filter(c=>isRep(c.id))].slice(0,RD_MAX)},[cards,st]);
  const dismiss=(c:RdCard)=>{if(leaving[c.id])return;setLeaving(l=>({...l,[c.id]:true}));clearTimeout(leaveT.current[c.id]);leaveT.current[c.id]=setTimeout(()=>{rdWrite(c.id,c.url,{dismissed:true,dismissedAt:Date.now()});setLeaving(l=>{const n={...l};delete n[c.id];return n});setSel(s=>s===c.id?"":s);setUndo({id:c.id,url:c.url});clearTimeout(undoT.current);undoT.current=setTimeout(()=>setUndo(null),5000)},240)};
  const undoDismiss=()=>{if(!undo)return;rdWrite(undo.id,undo.url,{dismissed:false,dismissedAt:Date.now()});clearTimeout(undoT.current);setUndo(null)};
  const copyBd=(c:RdCard)=>{const ok=()=>{setCopied(c.id);setTimeout(()=>setCopied(v=>v===c.id?"":v),1500)};try{navigator.clipboard.writeText(c.breakdown).then(ok,()=>rdFallback(c.breakdown,ok))}catch{rdFallback(c.breakdown,ok)}};
  const saveTxt=(c:RdCard)=>{const v=drafts[c.id];if(v===undefined)return;const cur=String((rdRead().items[c.id]||{}).replyText||"");if(v!==cur)rdWrite(c.id,c.url,{replyText:v,replyTextAt:Date.now()});setDrafts(d=>{const n={...d};delete n[c.id];return n})};
  saveTxtRef.current=(c,v)=>{const cur=String((rdRead().items[c.id]||{}).replyText||"");if(v!==cur)rdWrite(c.id,c.url,{replyText:v,replyTextAt:Date.now()})};
  const nRep=shown.filter(c=>isRep(c.id)).length,nOpen=shown.length-nRep;
  useEffect(()=>{if(onCount&&cards!==null)onCount(nOpen)},[nOpen,cards===null]);
  const firstRep=shown.findIndex(c=>isRep(c.id));
  const selCard=sel?shown.find(c=>c.id===sel):undefined;
  const hOf=(c:RdCard)=>String((c.post&&c.post.handle)||"").replace(/^@/,"");
  const panel=(c:RdCard)=>{const h=hOf(c),p:any=c.post||{},name=String(p.name||(h?"@"+h:"X post"));return <div className="rf-grok-panel rf-float" id={"rf-bd-"+c.id} role="dialog" aria-label={"Breakdown"+(h?" of @"+h+"'s post":"")}>
      <div className="rf-grok-head"><span className="rf-grok-mark" aria-hidden="true"><RfGrokIcon s={16}/></span><span className="rf-grok-title">Breakdown</span>{h?<span className="rf-grok-sub">{"\u00b7 @"+h}</span>:null}
        <span className="rf-grok-tools"><button type="button" className={"rf-copy"+(copied===c.id?" done":"")} aria-label={copied===c.id?"Copied breakdown":"Copy breakdown"} onClick={()=>copyBd(c)}><Ico n={copied===c.id?"Tick02":"Copy01"} s={14}/>{copied===c.id?"Copied":"Copy breakdown"}</button><button type="button" className="rf-icobtn rf-grok-close" aria-label="Close breakdown" title="Close" onClick={()=>setSel("")}><Ico n="Cancel01" s={16}/></button></span></div>
      <div className="rf-grok-body"><div className="rf-quote">{c.url?<a className="rf-quote-open" href={c.url} target="_blank" rel="noopener noreferrer" aria-label="Open post on X"><Ico n="LinkSquare02" s={14}/></a>:null}<div className="rf-quote-head"><span className="rf-quote-avatar" aria-hidden="true"><span>{rfInitial(name,h)}</span>{p.avatar?<img src={String(p.avatar).replace("_normal","_bigger")} alt="" loading="lazy" referrerPolicy="no-referrer" onError={(e:any)=>{e.currentTarget.style.display="none"}}/>:null}</span><span className="rf-quote-who"><span className="rf-quote-name">{name}</span>{p.verified?<svg className="rf-tick" viewBox="0 0 22 22" aria-label="Verified account" role="img"><path d={XC_TICK}/></svg>:null}{h?<span className="rf-quote-handle">{"@"+h}</span>:null}</span></div>{p.text?<div className="rf-quote-text">{String(p.text)}</div>:null}</div>
        <RdMarkdown text={c.breakdown}/></div>
    </div>};
  return <div className={"rf-workspace rf-xt"+(xt==="light"?" rf-xtlight":" rf-xtdark")+(selCard?" rf-open":"")} data-rf-theme={xt}>
  <section className="rf-section" aria-label="Reply drafts">
    <div className="rf-top"><span className="rf-top-title">Reply drafts</span><span className="rf-top-right"><span className="rf-top-count">{cards===null?"Loading\u2026":shown.length?nOpen+" to reply"+(nRep?" \u00b7 "+nRep+" replied":""):""}</span>
      <span className="rf-xtoggle" role="group" aria-label="Reply drafts appearance"><button type="button" className="rf-xt-btn" aria-pressed={xt==="dark"} title="X Dark mode" onClick={()=>setXt("dark")}><Ico n="Moon02" s={14}/><span>Dark</span></button><button type="button" className="rf-xt-btn" aria-pressed={xt==="light"} title="X White mode" onClick={()=>setXt("light")}><Ico n="Sun03" s={14}/><span>White</span></button></span></span></div>
    <div className="rf-hint">Tap the Grok button at the top-right of a post to read its breakdown, copy it into ChatGPT, pick a reply and post from @YOUR_X_HANDLE.</div>
    {cards!==null&&!shown.length&&<div className="rf-empty">{err?"Couldn't load reply drafts right now.":"No reply drafts yet. New cards show up here when they are added."}</div>}
    <div className="rf-list">{shown.map((c,idx)=>{const rep=isRep(c.id),ex=sel===c.id,saved=String((st.items[c.id]||{}).replyText||""),val=drafts[c.id]!==undefined?drafts[c.id]:saved,p:any=c.post||{},h=String(p.handle||"").replace(/^@/,""),name=String(p.name||(h?"@"+h:"X post")),when=rfWhen(p.postedAt),asOf=xcAsOf(p.asOf),href=c.url||"#";
      const metrics=(["replies","reposts","likes","bookmarks","views"] as const).map(k=>[k,xcNum(p[k])] as [string,string]).filter(m=>m[1]!=="");
      const showTxt=!!txtOpen[c.id]||!!saved||!!val;
      return <Fragment key={c.id}>{idx===firstRep&&firstRep>0?<div className="rf-group" aria-hidden="true">Replied</div>:null}
      <article className={"rf-item"+(rep?" rf-replied":"")+(ex?" rf-selected":"")+(leaving[c.id]?" rf-leaving":"")} data-rd-id={c.id} data-expanded={ex?"true":"false"}>
        <div className="rf-post">
          <div className="rf-avatar-col"><span className="rf-avatar" aria-hidden="true"><span>{rfInitial(name,h)}</span>{p.avatar?<img src={String(p.avatar).replace("_normal","_bigger")} alt="" loading="lazy" referrerPolicy="no-referrer" onError={(e:any)=>{e.currentTarget.style.display="none"}}/>:null}</span></div>
          <div className="rf-main">
            <div className="rf-head">
              <span className="rf-name">{name}</span>{p.verified?<svg className="rf-tick" viewBox="0 0 22 22" aria-label="Verified account" role="img"><path d={XC_TICK}/></svg>:null}
              {h?<span className="rf-handle">{"@"+h}</span>:null}
              {when?<><span className="rf-dot" aria-hidden="true">{"\u00b7"}</span>{c.url?<a className="rf-time" href={href} target="_blank" rel="noopener noreferrer" title={xcWhen(p.postedAt)}>{when}</a>:<span className="rf-time">{when}</span>}</>:null}
              <span className="rf-actions">
                <button type="button" className="rf-grok" aria-expanded={ex} aria-controls={"rf-bd-"+c.id} aria-label={(ex?"Hide":"Show")+" Grok breakdown"+(h?" for @"+h+"'s post":"")} title={ex?"Hide breakdown":"Explain this post (Grok breakdown)"} onClick={()=>setSel(s=>s===c.id?"":c.id)}><RfGrokIcon s={15}/></button>
                {c.url?<a className="rf-icobtn rf-open" href={href} target="_blank" rel="noopener noreferrer" title="Open on X" aria-label={"Open "+(h?"@"+h+"'s ":"")+"post on X"}><Ico n="LinkSquare02" s={15}/></a>:null}
                <button type="button" className={"rf-replied-btn"+(rep?" on":"")} aria-pressed={rep} title={rep?"Replied \u00b7 click to undo":"Mark as replied"} onClick={()=>rdWrite(c.id,c.url,{replied:!rep,repliedAt:Date.now()})}><HgIcon><Ico n="Tick02" s={13}/></HgIcon><span>Replied</span></button>
                <button type="button" className="rf-icobtn rf-x" title="Dismiss card" aria-label={"Dismiss reply draft"+(h?" by @"+h:"")} onClick={(e:RME<HTMLButtonElement>)=>{e.preventDefault();e.stopPropagation();dismiss(c)}}><Ico n="Cancel01" s={14}/></button>
              </span>
            </div>
            {p.text?<div className="rf-text">{String(p.text)}</div>:null}
            {p.photo?<a className="rf-photo-link" href={href} target="_blank" rel="noopener noreferrer"><img className="rf-photo" src={String(p.photo)} alt="Post image" loading="lazy" referrerPolicy="no-referrer" onError={(e:any)=>{const a=e.currentTarget.parentElement;if(a)a.style.display="none"}}/></a>:null}
            {metrics.length||asOf?<div className="rf-metrics">{metrics.map(([k,v])=><span className="rf-metric" key={k} title={v+" "+XC_LABEL[k]} aria-label={v+" "+XC_LABEL[k]}>{xcSvg(XC_ICON[k],"xc-ico")}<span>{v}</span></span>)}{asOf?<span className="rf-asof">{asOf}</span>:null}</div>:null}
            <div className="rf-replybox">{showTxt?<textarea className="hg-note-input rd-reply rf-reply" rows={2} value={val} placeholder="Optional: paste the reply you posted" aria-label="Reply you posted" onChange={(e:ChangeEvent<HTMLTextAreaElement>)=>{const v=e.target.value;setDrafts(d=>({...d,[c.id]:v}));clearTimeout(rdType[c.id]);rdType[c.id]=setTimeout(()=>saveTxtRef.current&&saveTxtRef.current(c,v),1200)}} onBlur={()=>saveTxt(c)}/>:<button type="button" className="rf-reply-toggle" onClick={()=>setTxtOpen(t=>({...t,[c.id]:true}))}><Ico n="Copy01" s={12}/>Paste your reply</button>}</div>
          </div>
        </div>
      </article></Fragment>})}</div>
    {undo&&<div className="rd-undo" role="status"><span>Card dismissed</span><button type="button" onClick={undoDismiss}>Undo</button></div>}
  </section>
  {selCard&&active!==false?<aside className="rf-float-wrap" aria-label="Breakdown panel">{panel(selCard)}</aside>:null}
  </div>}
// ===== Dec 23, 2026: HC-34 Icon previews/UIs tab. Reads Designer preview images straight from CONTEXT (imgs arrays, or a showcase-img single img),
// so each daily board fills this tab with no extra data. Slot 1's plugin image (plugin-img/...) is not a Designer preview and is skipped.
// Deleted previews are hidden per day in localStorage only (never Supabase).
type IpImg={slot:string;slotName:string;post:string;title:string;src:string;url:string;figma:string;text:string;accent:string;key:string;idx:number};
const IP_SLOT_LABEL:Record<string,string>={"2":"Showcase","3":"Category Icons","4":"Feature Spotlight","5":"Free Resource","11":"Bulk Standard","15":"Showcase"};
const IP_DEL_KEY="tanzim_drafts_iconpreviews-deleted-"+DATE;
const ipSlotName=(slot:string,row?:Row)=>{const nice=IP_SLOT_LABEL[slot]||String((row&&(row.Type||row.Post))||"Preview").split(" · ")[0];return "Slot "+slot+" · "+nice};
const ipFigmaFor=(text:string,src:string,given?:string)=>{if(given)return given;const file=(src||"").split("/").pop()||"";if(!file||!text)return "";const i=text.indexOf(file);if(i<0)return "";const m=text.slice(i,i+600).match(/https?:\/\/(?:www\.)?figma\.com\/[^\s)]+/);return m?m[0]:""};
const ipCollect=():IpImg[]=>{const out:IpImg[]=[],seen=new Set<string>();const rows:Row[]=ROWS.slice();Object.keys(CONTEXT).forEach(k=>{if(!rows.some(r=>r.Slot===k))rows.push({Slot:k,Type:"Preview"})});
  rows.forEach(r=>{const slot=r.Slot||"",cx:any=CONTEXT[slot];if(!cx)return;const add=(m:any,i:number)=>{const src=String(m.src||m.url||"");if(!src||seen.has(src))return;seen.add(src);out.push({slot,slotName:ipSlotName(slot,r),post:String(r.Post||""),title:String(m.name||("Preview "+(i+1))),src,url:String(m.url||src),figma:ipFigmaFor(String(cx.text||""),src,m.figma),text:String(cx.text||""),accent:ACCENT[slot]||"#1d9bf0",key:src,idx:out.length+1})};
    if(Array.isArray(cx.imgs)&&cx.imgs.length)cx.imgs.forEach(add);else if(cx.img&&String(cx.img).indexOf("showcase-img")>=0)add({src:cx.img,name:cx.imgName},0)});
  return out};
// HC-34b (Dec 23, 2026): slots that have Designer previews move out of Post drafts into Icon previews/UIs; their caption drafts live in each preview card's (i).
const ipPreviewSlots=():Set<string>=>new Set(ipCollect().map(it=>it.slot));
// HC-38 (Dec 24, 2026): SEO-friendly slots live in the new "SEO contents" tab (2nd tab) and are removed from Post drafts.
const SEO_SLOTS=new Set<string>(["1","3","4","5","12","13","14"]);
const isSeoSlot=(slot:string)=>SEO_SLOTS.has(String(slot));
// HC-38 (Dec 24, 2026): make plain URLs inside (i) context text clickable.
const ctxLinkify=(t:string)=>{const parts=String(t||"").split(/(https?:\/\/[^\s<>()]+)/g);return parts.map((p,i)=>/^https?:\/\//.test(p)?<a key={i} href={p} target="_blank" rel="noopener noreferrer" className="hg-ctx-link" style={{color:"#1d9bf0",textDecoration:"underline",overflowWrap:"anywhere"}} onMouseDown={(e:RME<HTMLAnchorElement>)=>e.stopPropagation()} onClick={(e:RME<HTMLAnchorElement>)=>e.stopPropagation()}>{p}</a>:p)};
const ipCaptions=(slot:string):{id:string;label:string;text:string;score?:number}[]=>{const r=ROWS.find(x=>String(x.Slot||"")===String(slot));if(!r)return [];return cardsFor(r).map(c=>{let text=c.text;try{const f=(window as any).__boardEditedText;if(typeof f==="function")text=String(f(c.id,c.text)||c.text)}catch{}const rt=RATINGS[c.id];const label=c.label==="Draft"?"Draft 1":c.label.replace(/^V(\d+)$/,"Variant $1");return {id:c.id,label,text,score:rt?rt.score:undefined}})};
// HC-34c (Dec 23, 2026): Posted toggle on Icon previews/UIs cards, saved per day in localStorage only (never Supabase).
const IP_POSTED_KEY="tanzim_drafts_iconpreviews-posted-"+DATE;
const ipReadPosted=():string[]=>{try{const v=JSON.parse(localStorage.getItem(IP_POSTED_KEY)||"[]");return Array.isArray(v)?v.filter(x=>typeof x==="string"):[]}catch{return []}};
const ipReadDeleted=():string[]=>{try{const v=JSON.parse(localStorage.getItem(IP_DEL_KEY)||"[]");return Array.isArray(v)?v.filter(x=>typeof x==="string"):[]}catch{return []}};
const ipLinkify=(text:string)=>{const parts=text.split(/(https?:\/\/[^\s<>"']+)/g);return parts.map((p,i)=>{if(!/^https?:\/\//.test(p))return p;const m=p.match(/[)\].,;:!?]+$/),tail=m?m[0]:"",href=tail?p.slice(0,p.length-tail.length):p;return <Fragment key={i}><a href={href} target="_blank" rel="noopener noreferrer">{href}</a>{tail}</Fragment>})};
const ipPad=(n:number)=>n<10?"0"+n:String(n);
// HC-39 (Dec 24, 2026): "Download all" for slide sets. Tiny zero-dependency uncompressed (STORE) ZIP builder with CRC32.
const ipCrcTable=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const ipCrc32=(b:Uint8Array)=>{let c=0xffffffff;for(let i=0;i<b.length;i++)c=ipCrcTable[(c^b[i])&0xff]^(c>>>8);return (c^0xffffffff)>>>0};
const ipZipStore=(files:{name:string;data:Uint8Array}[]):Blob=>{
  const enc=new TextEncoder(),parts:Uint8Array[]=[],central:Uint8Array[]=[];let offset=0;
  const hdr=(n:number,vals:[number,number][])=>{const a=new Uint8Array(n),v=new DataView(a.buffer);let p=0;vals.forEach(([size,val])=>{if(size===2)v.setUint16(p,val,true);else v.setUint32(p,val>>>0,true);p+=size});return a};
  files.forEach(f=>{const name=enc.encode(f.name),crc=ipCrc32(f.data),sz=f.data.length;
    const local=hdr(30,[[4,0x04034b50],[2,20],[2,0x0800],[2,0],[2,0],[2,0],[4,crc],[4,sz],[4,sz],[2,name.length],[2,0]]);
    const cd=hdr(46,[[4,0x02014b50],[2,20],[2,20],[2,0x0800],[2,0],[2,0],[2,0],[4,crc],[4,sz],[4,sz],[2,name.length],[2,0],[2,0],[2,0],[2,0],[4,0],[4,offset]]);
    parts.push(local,name,f.data);central.push(cd,name);offset+=local.length+name.length+f.data.length});
  const cdSize=central.reduce((n,a)=>n+a.length,0);
  const end=hdr(22,[[4,0x06054b50],[2,0],[2,0],[2,files.length],[2,files.length],[4,cdSize],[4,offset],[2,0]]);
  return new Blob([...parts,...central,end] as BlobPart[],{type:"application/zip"})};
const ipSlug=(t:string)=>String(t||"slides").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"slides";
const ipSaveBlob=(b:Blob,name:string)=>{const u=URL.createObjectURL(b),a=document.createElement("a");a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),8000)};
// HC-39 (Dec 24, 2026): left-click drag-to-slide on horizontal slide strips. A drag of more than 5px suppresses the click-to-expand that follows release.
type IpDrag={id:number;x:number;left:number;moved:boolean};
const ipDragStart=(e:any)=>{const el=e.currentTarget;if(e.button!==0||e.pointerType!=="mouse"){delete el.dataset.ipSuppress;return}const d:IpDrag={id:e.pointerId,x:e.clientX,left:el.scrollLeft,moved:false};(el as any).__ipDrag=d;delete el.dataset.ipSuppress};
const ipDragMove=(e:any)=>{const el=e.currentTarget,d=(el as any).__ipDrag as IpDrag|undefined;if(!d||d.id!==e.pointerId)return;if(!(e.buttons&1)){ipDragEnd(e);return}const dx=e.clientX-d.x;
  if(!d.moved){if(Math.abs(dx)<=5)return;d.moved=true;el.classList.add("hg-ip-dragging");try{el.setPointerCapture(e.pointerId)}catch{}}
  el.scrollLeft=d.left-dx;e.preventDefault()};
const ipDragEnd=(e:any)=>{const el=e.currentTarget,d=(el as any).__ipDrag as IpDrag|undefined;if(!d)return;(el as any).__ipDrag=undefined;el.classList.remove("hg-ip-dragging");try{if(el.hasPointerCapture(e.pointerId))el.releasePointerCapture(e.pointerId)}catch{}if(d.moved)el.dataset.ipSuppress="1"};
const ipDragClick=(e:RME<HTMLDivElement>)=>{const el=e.currentTarget;if(el.dataset.ipSuppress==="1"){delete el.dataset.ipSuppress;e.preventDefault();e.stopPropagation()}};
const ipNoGhost=(e:any)=>{e.preventDefault()};
// HC-37 (Dec 24, 2026): permanent cumulative Icon previews/UIs library. Loads showcase-img/previews-library.json (every Designer preview, UI and slide set
// since the beginning, newest first) and merges it with today's CONTEXT previews, so today's previews show instantly and the full library follows.
// Posted / Deleted are stored by stable item id in global localStorage keys (tanzim_drafts_ip-posted-v2 / tanzim_drafts_ip-deleted-v2), so they persist across daily boards. Never Supabase.
type IpCap={label:string;score?:number;text:string};
type IpSlide={index:number;title:string;src:string;url:string};
type IpLib={id:string;date:string;kind:string;slot:string;slotKey:string;title:string;src:string;url:string;figmaUrl:string;captions:IpCap[];context:string;slides?:IpSlide[];stripSrc?:string;stripUrl?:string;todaySlot?:string;accent:string;idx:number};
const IP_LIB_URL="./showcase-img/previews-library.json";
const IP_DEL_KEY2="tanzim_drafts_ip-deleted-v2";
const IP_POSTED_KEY2="tanzim_drafts_ip-posted-v2";
const ipRel=(s:string)=>String(s||"").replace(/^https?:\/\/[^/]+\/draft-posts\//,"").replace(/^\.\//,"");
const ipAbs=(s:string)=>{const r=ipRel(s);return /^https?:/.test(r)?r:"https://YOUR_GITHUB_USER.github.io/YOUR_REPO_NAME/"+r};
const ipDateLabel=(d:string)=>{const m=String(d||"").match(/^(\d{4})-(\d{2})-(\d{2})$/);if(!m)return d||"";const mon=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][Number(m[2])-1]||m[2];return mon+" "+Number(m[3])};
const ipTodayLib=():IpLib[]=>ipCollect().map(it=>{const src=ipRel(it.src);return {id:src,date:DATE,kind:"icon-preview",slot:it.slotName,slotKey:it.slotName,title:it.title,src,url:ipAbs(it.url||src),figmaUrl:it.figma||"",captions:[],context:it.text,todaySlot:it.slot,accent:it.accent,idx:0}});
const ipNormLib=(raw:any):IpLib[]=>{const arr:any[]=Array.isArray(raw)?raw:(raw&&Array.isArray(raw.items)?raw.items:[]);return arr.filter(x=>x&&x.id&&(x.src||x.url)).map(x=>{const src=ipRel(x.src||x.url);const slides:IpSlide[]|undefined=Array.isArray(x.slides)?x.slides.map((s:any,i:number)=>{const ss=ipRel(s.src||s.url);return {index:Number(s.index)||i+1,title:String(s.title||("Slide "+ipPad(i+1))),src:ss,url:ipAbs(s.url||ss)}}):undefined;
  const kind=x.kind==="slide-set"||(slides&&slides.length)?"slide-set":(x.kind==="ui"?"ui":"icon-preview");const strip=x.stripSrc||x.stripUrl;
  return {id:String(x.id),date:String(x.date||""),kind,slot:String(x.slot||"Preview"),slotKey:String(x.slotKey||x.slot||"Preview"),title:String(x.title||src.split("/").pop()),src,url:ipAbs(x.url||src),figmaUrl:String(x.figmaUrl||""),
    captions:Array.isArray(x.captions)?x.captions.filter((c:any)=>c&&c.text).map((c:any)=>({label:String(c.label||"Caption"),score:typeof c.score==="number"?c.score:undefined,text:String(c.text)})):[],context:String(x.context||""),
    slides:kind==="slide-set"?slides:undefined,stripSrc:strip?ipRel(strip):undefined,stripUrl:strip?ipAbs(strip):undefined,todaySlot:x.todaySlot?String(x.todaySlot):undefined,accent:"#1d9bf0",idx:0}})};
const ipMergeLib=(lib:IpLib[],today:IpLib[]):IpLib[]=>{const out:IpLib[]=[],seen=new Set<string>(),seenSrc=new Set<string>();
  const todayBySrc=new Map<string,IpLib>();today.forEach(t=>todayBySrc.set(t.src,t));
  lib.forEach(it=>{if(seen.has(it.id))return;seen.add(it.id);seenSrc.add(it.src);const t=todayBySrc.get(it.src);out.push(t?{...it,todaySlot:t.todaySlot||it.todaySlot,context:it.context||t.context,figmaUrl:it.figmaUrl||t.figmaUrl}:it)});
  const extra=today.filter(t=>!seenSrc.has(t.src)&&!seen.has(t.id));
  const all=[...extra,...out];all.sort((a,b)=>a.date===b.date?0:(a.date<b.date?1:-1));all.forEach((it,i)=>{it.idx=i+1});return all};
const ipReadList2=(key:string,legacyPrefix:string):string[]=>{const set=new Set<string>();const add=(v:any)=>{if(Array.isArray(v))v.forEach(x=>{if(typeof x==="string")set.add(ipRel(x))})};
  try{add(JSON.parse(localStorage.getItem(key)||"[]"))}catch{}
  // one-time merge of the older per-day keys (Dec 23-24) so earlier Posted / Deleted marks carry over
  try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i)||"";if(k.indexOf(legacyPrefix)===0){try{add(JSON.parse(localStorage.getItem(k)||"[]"))}catch{}}}}catch{}
  return [...set]};
function IconPreviews({onCount}:{onCount?:(n:number)=>void}){
  const today=useMemo(()=>ipTodayLib(),[]);
  const [lib,setLib]=useState<IpLib[]|null>(null);
  const items=useMemo(()=>ipMergeLib(lib||[],today),[lib,today]);
  useEffect(()=>{let alive=true;fetch(IP_LIB_URL+"?v="+Date.now(),{cache:"no-store"}).then(r=>{if(!r.ok)throw new Error("lib "+r.status);return r.json()}).then(j=>{if(alive)setLib(ipNormLib(j))}).catch(()=>{});return()=>{alive=false}},[]);
  const [deleted,setDeleted]=useState<string[]>(()=>ipReadList2(IP_DEL_KEY2,"tanzim_drafts_iconpreviews-deleted-"));
  const [posted,setPosted]=useState<string[]>(()=>ipReadList2(IP_POSTED_KEY2,"tanzim_drafts_iconpreviews-posted-"));
  const [slotF,setSlotF]=useState("all"),[q,setQ]=useState(""),[typeF,setTypeF]=useState("all"),[dateF,setDateF]=useState("all");
  const [open,setOpen]=useState<Record<string,boolean>>({});
  const [gridAll,setGridAll]=useState<Record<string,boolean>>({});
  const [zipProg,setZipProg]=useState<Record<string,string>>({});
  const [copied,setCopiedIp]=useState("");
  const [lb,setLb]=useState<{list:{src:string;cap:string}[];i:number}|null>(null);
  const [toast,setToast]=useState<{key:string;title:string}|null>(null);const toastT=useRef<any>(null);
  const saveDeleted=(next:string[])=>{setDeleted(next);try{localStorage.setItem(IP_DEL_KEY2,JSON.stringify(next))}catch{}};
  const alive=items.filter(it=>!deleted.includes(it.id));
  useEffect(()=>{onCount&&onCount(alive.length)},[alive.length]);
  useEffect(()=>{const f=()=>setDeleted(ipReadList2(IP_DEL_KEY2,"tanzim_drafts_iconpreviews-deleted-"));const g=()=>setPosted(ipReadList2(IP_POSTED_KEY2,"tanzim_drafts_iconpreviews-posted-"));window.addEventListener("storage",f);window.addEventListener("storage",g);return()=>{window.removeEventListener("storage",f);window.removeEventListener("storage",g)}},[]);
  const lbRef=useRef(lb);lbRef.current=lb;
  useEffect(()=>{if(!lb)return;const k=(e:KeyboardEvent)=>{const cur=lbRef.current;if(!cur)return;if(e.key==="Escape"){e.preventDefault();setLb(null)}else if(e.key==="ArrowRight"&&cur.list.length>1){e.preventDefault();setLb({...cur,i:(cur.i+1)%cur.list.length})}else if(e.key==="ArrowLeft"&&cur.list.length>1){e.preventDefault();setLb({...cur,i:(cur.i-1+cur.list.length)%cur.list.length})}};document.addEventListener("keydown",k);const prev=document.body.style.overflow;document.body.style.overflow="hidden";return()=>{document.removeEventListener("keydown",k);document.body.style.overflow=prev}},[!!lb]);
  useEffect(()=>()=>{if(toastT.current)clearTimeout(toastT.current)},[]);
  const flash=(id:string)=>{setCopiedIp(id);setTimeout(()=>setCopiedIp(v=>v===id?"":v),1500)};
  const copySrc=(src:string,url:string,id:string)=>{const afterFail=()=>{sharePluginImg(src,src.split("/").pop()).then(()=>{}).catch(()=>{openImageTab(url)})};try{copyPluginImg(src).then(()=>{flash(id);hgToast("Image copied, press Ctrl+V in X")},afterFail)}catch{afterFail()}};
  const saveSrc=(src:string,url:string)=>{const name=(src.split("/").pop()||"preview.png").split("?")[0];fetch(src,{cache:"force-cache"}).then(r=>{if(!r.ok)throw new Error("img "+r.status);return r.blob()}).then(b=>{const u=URL.createObjectURL(b),a=document.createElement("a");a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}).catch(()=>{openImageTab(url)})};
  const downloadAllSlides=async(it:IpLib)=>{if(zipProg[it.id])return;const sl=it.slides||[];
    if(!sl.length){saveSrc(it.stripSrc||it.src,it.stripUrl||it.url);return}
    const setP=(v:string)=>setZipProg(z=>{const n={...z};if(v)n[it.id]=v;else delete n[it.id];return n});
    setP("Zipping 0/"+sl.length+"…");
    try{const files:{name:string;data:Uint8Array}[]=[];
      for(let i=0;i<sl.length;i++){const s=sl[i];const r=await fetch(s.src,{cache:"force-cache"});if(!r.ok)throw new Error("slide "+r.status);
        const base=((s.src.split("/").pop()||"slide.png").split("?")[0])||"slide.png";files.push({name:ipPad(s.index||i+1)+"-"+base,data:new Uint8Array(await r.arrayBuffer())});setP("Zipping "+(i+1)+"/"+sl.length+"…")}
      ipSaveBlob(ipZipStore(files),ipSlug(it.title)+"-slides.zip")}
    catch{hgToast("Could not download all slides",true)}
    finally{setP("")}};
  // HC-42: per-preview instant feedback, stored in the same synced "tanzim_drafts_uinotes" notes as the UI/UX notes box.
  type IpFbNote={id:string;text:string;ts:number;status:string;reply?:string};
  const IPFBK="tanzim_drafts_uinotes";
  const readFb=():IpFbNote[]=>{try{const v=JSON.parse(localStorage.getItem(IPFBK)||"[]");return Array.isArray(v)?v:[]}catch{return []}};
  const [fbNotes,setFbNotes]=useState<IpFbNote[]>(()=>readFb());
  const [fbDraft,setFbDraft]=useState<Record<string,string>>({});
  const [fbFlash,setFbFlash]=useState("");
  const writeFb=(n:IpFbNote[])=>{setFbNotes(n);try{localStorage.setItem(IPFBK,JSON.stringify(n))}catch{};try{window.dispatchEvent(new Event("hg-uinotes-local"))}catch{}};
  useEffect(()=>{const load=()=>setFbNotes(readFb());const t=setInterval(load,15000);window.addEventListener("focus",load);window.addEventListener("storage",load);window.addEventListener("hg-uinotes-local",load);return()=>{clearInterval(t);window.removeEventListener("focus",load);window.removeEventListener("storage",load);window.removeEventListener("hg-uinotes-local",load)}},[]);
  const fbTag=(it:IpLib)=>"[Icon Preview · "+it.title+" · "+ipDateLabel(it.date)+"] ";
  const fbWhen=(ts:number)=>new Date(ts).toLocaleString("en-GB",{timeZone:"Asia/Dhaka",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit",hour12:false})+" (Dhaka)";
  const addFb=(it:IpLib)=>{const t=(fbDraft[it.id]||"").trim();if(!t)return;const n=[...readFb(),{id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),text:fbTag(it)+t,ts:Date.now(),status:"New"}];writeFb(n);setFbDraft(d=>({...d,[it.id]:""}));setFbFlash(it.id);setTimeout(()=>setFbFlash(v=>v===it.id?"":v),2200)};
  const delFb=(id:string)=>{writeFb(readFb().map(x=>x.id===id?{...x,status:"Deleted"}:x))};
  const fbBox=(it:IpLib)=>{const tag=fbTag(it),mine=fbNotes.filter(n=>n&&n.status!=="Deleted"&&typeof n.text==="string"&&n.text.startsWith(tag)).reverse();const val=fbDraft[it.id]||"";
    return <div className="hg-ip-fb" data-ip-fb={it.id}>
      <div className="hg-ip-fb-row">
        <input type="text" className="hg-ip-fb-in" value={val} placeholder="Quick feedback on this preview…" aria-label={"Quick feedback on "+it.title} autoComplete="off" onChange={(e:ChangeEvent<HTMLInputElement>)=>{const v=e.target.value;setFbDraft(d=>({...d,[it.id]:v}))}} onKeyDown={(e:any)=>{if(e.key==="Enter"&&!e.nativeEvent?.isComposing){e.preventDefault();addFb(it)}}}/>
        <button type="button" className="hg-ip-fb-send" disabled={!val.trim()} aria-label={"Send feedback on "+it.title} title="Send feedback (Enter)" onClick={()=>addFb(it)}><Ico n="Tick02" s={14}/><span>Send</span></button>
        {fbFlash===it.id&&<span className="hg-ip-fb-ok" role="status">Saved ✓</span>}
      </div>
      {mine.length>0&&<ul className="hg-ip-fb-list" aria-label={"Feedback on "+it.title}>{mine.map(n=><li className="hg-ip-fb-note" key={n.id}>
        <span className="hg-ip-fb-status" style={{color:n.status==="Done"?"#4ADE80":"#F5B544"}}>{n.status||"New"}</span>
        <div className="hg-ip-fb-body"><div className="hg-ip-fb-text">{n.text.slice(tag.length)}</div>{n.reply&&<div className="hg-ip-fb-reply"><Ico n="Tick02" s={13}/><span><b>Reply: </b>{n.reply}</span></div>}<div className="hg-ip-fb-time">{fbWhen(n.ts)}</div></div>
        <button type="button" className="hg-ip-fb-del" title="Delete feedback" aria-label={"Delete feedback on "+it.title} onClick={()=>delFb(n.id)}><Ico n="Cancel01" s={13}/></button>
      </li>)}</ul>}
    </div>};
  const copyCap=(text:string,id:string)=>{try{navigator.clipboard.writeText(text).then(()=>flash(id),()=>hgToast("Could not copy",true))}catch{}};
  const copyCtx=(it:IpLib)=>{const id=it.id+"-ctx";try{navigator.clipboard.writeText(it.context).then(()=>flash(id),()=>{})}catch{}};
  const togglePosted=(it:IpLib)=>{const next=posted.includes(it.id)?posted.filter(x=>x!==it.id):[...posted,it.id];setPosted(next);try{localStorage.setItem(IP_POSTED_KEY2,JSON.stringify(next))}catch{}};
  const nPosted=alive.filter(it=>posted.includes(it.id)).length;
  const del=(it:IpLib)=>{if(deleted.includes(it.id))return;saveDeleted([...deleted,it.id]);setToast({key:it.id,title:it.title});if(toastT.current)clearTimeout(toastT.current);toastT.current=setTimeout(()=>setToast(null),7000)};
  const undoOne=(key?:string)=>{if(!deleted.length)return;const k=key&&deleted.includes(key)?key:deleted[deleted.length-1];saveDeleted(deleted.filter(x=>x!==k));setToast(null)};
  const restoreAll=()=>{saveDeleted([]);setToast(null)};
  const capsOf=(it:IpLib):{id:string;label:string;text:string;score?:number}[]=>{if(it.captions&&it.captions.length)return it.captions.map((c,i)=>({id:"c"+i,label:c.label,text:c.text,score:c.score}));if(it.todaySlot)return ipCaptions(it.todaySlot);return []};
  const slotNames:{key:string;name:string}[]=[];items.forEach(it=>{if(!slotNames.some(s=>s.key===it.slotKey))slotNames.push({key:it.slotKey,name:it.slot})});
  const dates:string[]=[];items.forEach(it=>{if(it.date&&!dates.includes(it.date))dates.push(it.date)});dates.sort((a,b)=>a<b?1:-1);
  const ql=q.trim().toLowerCase();
  const shown=alive.filter(it=>(slotF==="all"||it.slotKey===slotF)&&(typeF==="all"||it.kind===typeF)&&(dateF==="all"||it.date===dateF)&&(!ql||(it.title+" "+it.slot+" "+it.date+" "+ipDateLabel(it.date)+" "+it.context+" "+capsOf(it).map(c=>c.label+" "+c.text).join(" ")+" "+(it.slides||[]).map(s=>s.title).join(" ")).toLowerCase().includes(ql)));
  const nDel=deleted.filter(k=>items.some(it=>it.id===k)).length;
  const openSingle=(it:IpLib)=>setLb({list:[{src:it.src,cap:ipPad(it.idx)+" · "+it.title+" · "+it.slot+" · "+ipDateLabel(it.date)}],i:0});
  const openSlide=(it:IpLib,i:number)=>setLb({list:(it.slides||[]).map(s=>({src:s.src,cap:it.title+" · "+s.title+" / "+(it.slides||[]).length+" · "+ipDateLabel(it.date)})),i});
  const openStrip=(it:IpLib)=>it.stripSrc&&setLb({list:[{src:it.stripSrc,cap:it.title+" · full strip"}],i:0});
  if(!items.length)return <div className="hg-ip"><div className="hg-ip-empty"><b>No preview images yet</b>Designer's preview images will show up here automatically once they are added to a slot's (i) panel.</div></div>;
  const expandSvg=<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14 4H20V10" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/><path d="M20 4L13 11" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/><path d="M10 20H4V14" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/><path d="M4 20L11 13" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg>;
  const ctxPanel=(it:IpLib,cid:string)=>{const caps=capsOf(it);return <div className="hg-ip-ctx" id={cid} role="region" aria-label={"Caption drafts and context for "+it.slot}>
    {caps.length>0&&<div className="hg-ip-caps"><div className="hg-ip-ctx-title">{it.slot+" · Caption drafts"}</div><ol className="hg-ip-cap-list">{caps.map(cp=>{const cid2=it.id+"-cap-"+cp.id;return <li className="hg-ip-cap" key={cp.id}><div className="hg-ip-cap-head"><span className="hg-ip-cap-label">{cp.label}</span>{cp.score!==undefined&&<span className="hg-ip-cap-score" style={{color:tierColor(cp.score)}}>{cp.score+"/10"}</span>}<button type="button" className="hg-ip-cap-copy" aria-label={"Copy "+cp.label+" of "+it.slot} onClick={()=>copyCap(cp.text,cid2)}><Ico n={copied===cid2?"Tick02":"Copy01"} s={14}/>{copied===cid2?"Copied":"Copy"}</button></div><div className="hg-ip-cap-text">{ipLinkify(cp.text)}</div></li>})}</ol></div>}
    <div className="hg-ip-ctx-title">{it.slot+" · Context & links"}{it.date?" · "+ipDateLabel(it.date):""}</div><div className="hg-ip-ctx-text">{it.context?ipLinkify(it.context):"No extra context for this preview."}{it.kind==="slide-set"&&it.stripUrl?<>{"\n"}Full strip: <a href={it.stripUrl} target="_blank" rel="noopener noreferrer">{it.stripUrl}</a></>:null}</div>
    <div className="hg-ip-ctx-actions"><button type="button" className="hg-button hg-copy-button" onClick={()=>copyCtx(it)}><HgIcon><Ico n={copied===it.id+"-ctx"?"Tick02":"Copy01"}/></HgIcon>{copied===it.id+"-ctx"?"Copied":"Copy context"}</button>{it.figmaUrl&&<a className="hg-button hg-ip-figma" href={it.figmaUrl} target="_blank" rel="noopener noreferrer"><HgIcon><Ico n="LinkSquare02"/></HgIcon>Open in Figma</a>}{it.kind==="slide-set"&&it.stripSrc&&<><button type="button" className="hg-button" onClick={()=>openStrip(it)}><HgIcon>{expandSvg}</HgIcon>View full strip</button><button type="button" className="hg-button" onClick={()=>saveSrc(it.stripSrc!,it.stripUrl||it.stripSrc!)}><HgIcon><Ico n="ArrowDown01"/></HgIcon>Download strip</button></>}{it.kind!=="slide-set"&&<a className="hg-button" href={it.url} target="_blank" rel="noopener noreferrer"><HgIcon><Ico n="LinkSquare02"/></HgIcon>Open image</a>}</div></div>};
  const headTools=(it:IpLib,isOpen:boolean,cid:string,isPosted:boolean)=><span className="hg-ip-tools">
          <button type="button" className={"hg-ip-postedbtn"+(isPosted?" hg-ip-postedbtn-on":"")} aria-pressed={isPosted} aria-label={(isPosted?"Unmark posted: ":"Mark as posted: ")+it.title} title={isPosted?"Posted · click to unmark":"Mark as posted"} onClick={()=>togglePosted(it)}><Ico n="Tick02" s={15}/><span>Posted</span></button>
          <button type="button" className="hg-ip-del" aria-label={"Delete "+it.title} title="Delete (you can undo)" onClick={()=>del(it)}><Ico n="Delete02" s={15}/><span>Delete</span></button>
          <button type="button" className={"hg-ip-iconbtn"+(isOpen?" hg-ip-open":"")} aria-expanded={isOpen} aria-controls={cid} aria-label={"Context for "+it.slot+": "+it.title} title="Captions & context" onClick={()=>setOpen(o=>({...o,[it.id]:!o[it.id]}))}><Ico n="AlertCircle" s={16}/></button>
          {it.kind!=="slide-set"&&<><button type="button" className={"hg-ip-iconbtn hg-ip-copy"+(copied===it.id+"-copy"?" hg-ip-done":"")} aria-label={"Copy image "+it.title} title={copied===it.id+"-copy"?"Image copied":"Copy image"} onClick={()=>copySrc(it.src,it.url,it.id+"-copy")}><Ico n={copied===it.id+"-copy"?"Tick02":"Copy01"} s={16}/></button>
          <button type="button" className="hg-ip-iconbtn hg-ip-dl" aria-label={"Download "+it.title} title="Download PNG" onClick={()=>saveSrc(it.src,it.url)}><Ico n="ArrowDown01" s={16}/></button>
          <button type="button" className="hg-ip-iconbtn hg-ip-expand" aria-label={"View "+it.title+" full screen"} title="Expand" onClick={()=>openSingle(it)}>{expandSvg}</button></>}
          {it.kind==="slide-set"&&it.stripSrc&&<><button type="button" className={"hg-ip-iconbtn hg-ip-copy"+(copied===it.id+"-strip"?" hg-ip-done":"")} aria-label={"Copy full strip of "+it.title} title="Copy full strip" onClick={()=>copySrc(it.stripSrc!,it.stripUrl||it.stripSrc!,it.id+"-strip")}><Ico n={copied===it.id+"-strip"?"Tick02":"Copy01"} s={16}/></button>
          <button type="button" className="hg-ip-iconbtn hg-ip-dl" aria-label={"Download full strip of "+it.title} title="Download full strip" onClick={()=>saveSrc(it.stripSrc!,it.stripUrl||it.stripSrc!)}><Ico n="ArrowDown01" s={16}/></button>
          <button type="button" className="hg-ip-iconbtn hg-ip-expand" aria-label={"View full strip of "+it.title} title="Expand full strip" onClick={()=>openStrip(it)}>{expandSvg}</button></>}
        </span>;
  return <div className="hg-ip">
    <div className="hg-ip-bar">
      <div className="hg-ip-bar-left"><span className="hg-ip-bar-title">Icon previews/UIs</span><span className="hg-ip-bar-count" aria-live="polite">{shown.length+" of "+items.length}</span>{nPosted>0&&<span className="hg-ip-bar-posted" aria-live="polite">{"· "+nPosted+" posted"}</span>}</div>
      <div className="hg-ip-bar-right">
        {nDel>0&&<button type="button" className="hg-ip-ctl hg-ip-undo" onClick={()=>undoOne()} title="Restore the last deleted preview"><Ico n="Undo" s={15}/>Undo</button>}
        {nDel>1&&<button type="button" className="hg-ip-ctl hg-ip-restore" onClick={restoreAll}>{"Restore all ("+nDel+")"}</button>}
        <label className="hg-ip-select"><select aria-label="Filter by type" value={typeF} onChange={(e:ChangeEvent<HTMLSelectElement>)=>setTypeF(e.target.value)}><option value="all">All types</option><option value="icon-preview">Icon previews</option><option value="slide-set">Slides</option><option value="ui">UIs</option></select><span className="hg-ip-chev" aria-hidden="true"><Ico n="ArrowDown01" s={14}/></span></label>
        <label className="hg-ip-select"><select aria-label="Filter by date" value={dateF} onChange={(e:ChangeEvent<HTMLSelectElement>)=>setDateF(e.target.value)}><option value="all">All dates</option>{dates.map(d=><option key={d} value={d}>{ipDateLabel(d)}</option>)}</select><span className="hg-ip-chev" aria-hidden="true"><Ico n="ArrowDown01" s={14}/></span></label>
        <label className="hg-ip-select"><select aria-label="Filter by slot" value={slotF} onChange={(e:ChangeEvent<HTMLSelectElement>)=>setSlotF(e.target.value)}><option value="all">All slots</option>{slotNames.map(s=><option key={s.key} value={s.key}>{s.name}</option>)}</select><span className="hg-ip-chev" aria-hidden="true"><Ico n="ArrowDown01" s={14}/></span></label>
        <label className="hg-ip-search"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.7"/><path d="M20 20L16.2 16.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg><input type="search" placeholder="Search previews" aria-label="Search previews" value={q} onChange={(e:ChangeEvent<HTMLInputElement>)=>setQ(e.target.value)}/></label>
      </div>
    </div>
    {shown.length===0?<div className="hg-ip-empty"><b>{alive.length===0?"All previews are deleted":"No previews match"}</b>{alive.length===0?"Use Undo or Restore all to bring them back.":"Try another type, date, slot or search word."}{alive.length===0&&<div><button type="button" className="hg-ip-ctl" onClick={restoreAll}><Ico n="Undo" s={15}/>Restore all</button></div>}</div>
    :<div className="hg-ip-grid">{shown.map((it,si)=>{const isOpen=!!open[it.id],cid="ip-ctx-"+it.idx;const isPosted=posted.includes(it.id);
      if(it.kind==="slide-set"){const sl=it.slides||[],asGrid=!!gridAll[it.id];return <article className={"hg-ip-item hg-ip-slideset"+(isPosted?" hg-ip-posted":"")} key={it.id} data-ip-posted={isPosted?"1":"0"} data-ip-kind="slide-set" data-ip-date={it.date} data-ip-key={it.id} style={{["--ip-ac" as string]:it.accent} as CSSProperties}>
        <div className="hg-ip-head">
          <span className="hg-ip-idx" aria-hidden="true">{ipPad(si+1)}</span>
          <span className="hg-ip-title" title={it.title}>{it.title}</span>
          <span className="hg-ip-pill">{it.slot+" · "+sl.length+" slides"}</span>
          <span className="hg-ip-pill hg-ip-date">{ipDateLabel(it.date)}</span>
          <button type="button" className="hg-ip-ctl hg-ip-gridtoggle" aria-pressed={asGrid} onClick={()=>setGridAll(g=>({...g,[it.id]:!g[it.id]}))}>{asGrid?"Show as strip":"Show all "+sl.length+" in grid"}</button>
          <button type="button" className="hg-ip-ctl hg-ip-dlall" disabled={!!zipProg[it.id]} aria-label={"Download all slides of "+it.title} title={sl.length?"Download all "+sl.length+" slides as one ZIP":"Download preview"} onClick={()=>downloadAllSlides(it)}><Ico n="ArrowDown01" s={14}/>{zipProg[it.id]||"Download all"}</button>
          {headTools(it,isOpen,cid,isPosted)}
        </div>
        {isOpen&&ctxPanel(it,cid)}
        <div className={asGrid?"hg-ip-slidegrid":"hg-ip-slidestrip"} role="list" aria-label={it.title+" slides"} onPointerDown={asGrid?undefined:ipDragStart} onPointerMove={asGrid?undefined:ipDragMove} onPointerUp={asGrid?undefined:ipDragEnd} onPointerCancel={asGrid?undefined:ipDragEnd} onClickCapture={asGrid?undefined:ipDragClick}>{sl.map((s,i)=><div className="hg-ip-slide" role="listitem" key={s.index} data-ip-slide={s.index}>
            <button type="button" className="hg-ip-slidebtn" aria-label={"View "+it.title+" "+s.title+" full screen"} onClick={()=>openSlide(it,i)}><img src={s.src} alt={it.title+" · "+s.title} loading="lazy" decoding="async" draggable={false} onDragStart={ipNoGhost}/>{isPosted&&<span className="hg-ip-posted-badge" aria-label="Posted"><Ico n="Tick02" s={14}/>Posted</span>}</button>
            <div className="hg-ip-slidebar"><span className="hg-ip-slideno">{ipPad(s.index)}</span><span className="hg-ip-slideacts">
              <button type="button" className={"hg-ip-iconbtn"+(copied===it.id+"-s"+s.index?" hg-ip-done":"")} aria-label={"Copy "+it.title+" "+s.title} title="Copy slide" onClick={()=>copySrc(s.src,s.url,it.id+"-s"+s.index)}><Ico n={copied===it.id+"-s"+s.index?"Tick02":"Copy01"} s={15}/></button>
              <button type="button" className="hg-ip-iconbtn" aria-label={"Download "+it.title+" "+s.title} title="Download slide" onClick={()=>saveSrc(s.src,s.url)}><Ico n="ArrowDown01" s={15}/></button>
              <button type="button" className="hg-ip-iconbtn" aria-label={"Expand "+it.title+" "+s.title} title="Expand" onClick={()=>openSlide(it,i)}>{expandSvg}</button>
            </span></div>
          </div>)}</div>
        {fbBox(it)}
      </article>}
      return <article className={"hg-ip-item"+(isPosted?" hg-ip-posted":"")+(it.kind==="ui"?" hg-ip-ui":"")} key={it.id} data-ip-posted={isPosted?"1":"0"} data-ip-kind={it.kind} data-ip-date={it.date} data-ip-slot={it.slot} data-ip-key={it.id} style={{["--ip-ac" as string]:it.accent} as CSSProperties}>
      <div className="hg-ip-head">
        <span className="hg-ip-idx" aria-hidden="true">{ipPad(si+1)}</span>
        <span className="hg-ip-title" title={it.title}>{it.title}</span>
        <span className="hg-ip-pill">{it.slot}</span>
        <span className="hg-ip-pill hg-ip-date">{ipDateLabel(it.date)}</span>
        {headTools(it,isOpen,cid,isPosted)}
      </div>
      {isOpen&&ctxPanel(it,cid)}
      <button type="button" className="hg-ip-imgbtn" aria-label={"View "+it.title+" full screen"} onClick={()=>openSingle(it)}><img className="hg-ip-img" src={it.src} alt={it.title} loading="lazy" decoding="async" draggable={false}/>{isPosted&&<span className="hg-ip-posted-badge" aria-label="Posted"><Ico n="Tick02" s={14}/>Posted</span>}</button>
      {fbBox(it)}
    </article>})}</div>}
    {toast&&<div className="hg-ip-toast" role="status"><span className="hg-ip-toast-txt">{"Removed \u201c"+toast.title+"\u201d"}</span><button type="button" className="hg-ip-toast-undo" onClick={()=>undoOne(toast.key)}><Ico n="Undo" s={15}/>Undo</button><button type="button" className="hg-ip-toast-x" aria-label="Dismiss" onClick={()=>setToast(null)}><Ico n="Cancel01" s={14}/></button></div>}
    {lb&&<div className="hg-ip-lb" role="dialog" aria-modal="true" aria-label={lb.list[lb.i].cap} onClick={()=>setLb(null)}>
      {lb.list.length>1&&<button type="button" className="hg-ip-lb-nav hg-ip-lb-prev" aria-label="Previous slide" onClick={(e:RME<HTMLButtonElement>)=>{e.stopPropagation();setLb(c=>c?{...c,i:(c.i-1+c.list.length)%c.list.length}:c)}}><Ico n="ArrowLeft01" s={22}/></button>}
      <img src={lb.list[lb.i].src} alt={lb.list[lb.i].cap} onClick={(e:RME<HTMLImageElement>)=>e.stopPropagation()}/>
      {lb.list.length>1&&<button type="button" className="hg-ip-lb-nav hg-ip-lb-next" aria-label="Next slide" onClick={(e:RME<HTMLButtonElement>)=>{e.stopPropagation();setLb(c=>c?{...c,i:(c.i+1)%c.list.length}:c)}}><Ico n="ArrowRight01" s={22}/></button>}
      <button type="button" className="hg-ip-lb-close" aria-label="Close full screen image" onClick={()=>setLb(null)}><Ico n="Cancel01" s={18}/></button><div className="hg-ip-lb-cap">{lb.list[lb.i].cap+(lb.list.length>1?"  ·  ← → to move":"")}</div></div>}
  </div>;
}
export default function App(){
const [hidden,setHidden]=useState<string[]>([]),[hist,setHist]=useState<Record<string,SH>>({}),[lastSlot,setLastSlot]=useState("");
const [drafts,setDrafts]=useState<Record<string,string>>({}),[nStat,setNStat]=useState<Record<string,string>>({}),[flash,setFlash]=useState<Record<string,boolean>>({}),[focN,setFocN]=useState("");
const [showHidden,setShowHidden]=useState(false),[type,setType]=useState("All"),[q,setQ]=useState(""),[copied,setCopied]=useState(""),[done,setDone]=useState<string[]>([]),[tip,setTip]=useState("");
const ctxRef=useRef<{t:any}>({t:0});
useEffect(()=>{const down=(e:PointerEvent)=>{const t=e.target as HTMLElement|null;if(t&&t.closest&&t.closest("[data-ctx-wrap]"))return;setTip(v=>String(v).startsWith("ctx-")?"":v)};
  const key=(e:KeyboardEvent)=>{if(e.key==="Escape")setTip(v=>String(v).startsWith("ctx-")?"":v)};
  document.addEventListener("pointerdown",down);document.addEventListener("keydown",key);
  return()=>{document.removeEventListener("pointerdown",down);document.removeEventListener("keydown",key)}},[]);
const placeCtxPop=(el:HTMLElement|null)=>{if(!el)return;el.style.left="0";el.style.right="auto";const r=el.getBoundingClientRect();let dx=0;if(r.right>innerWidth-12)dx=innerWidth-12-r.right;if(r.left+dx<12)dx=12-r.left;if(dx)el.style.left=dx+"px"};
const [fb,setFb]=useState<Record<string,Fb>>({}),[fbCopied,setFbCopied]=useState(false),[copiedFp,setCopiedFp]=useState(""),[hoverStar,setHoverStar]=useState<Record<string,number>>({}),[confirmClear,setConfirmClear]=useState(false);
const [reveal,setReveal]=useState<Record<string,boolean>>({});
const [tipsOpen,setTipsOpen]=useState(false),[tipPage,setTipPage]=useState(0),[tipStep,setTipStep]=useState(0),[tipDay,setTipDay]=useState(()=>tipDhakaDay());
const tipBarRef=useRef<HTMLDivElement|null>(null),tipMainRef=useRef<HTMLButtonElement|null>(null);
const [boardView,setBoardView]=useState<string>("posts"),[rdCount,setRdCount]=useState(0);
const IP_MOVED=useMemo(()=>ipPreviewSlots(),[]);
const seoCount=ROWS.filter(r=>isSeoSlot(r.Slot||"")).length;
const [ipCount,setIpCount]=useState(()=>{const d=ipReadList2(IP_DEL_KEY2,"tanzim_drafts_iconpreviews-deleted-");return ipTodayLib().filter(it=>!d.includes(it.id)).length});
useEffect(()=>{const f=()=>setTipDay(tipDhakaDay());const t=setInterval(f,60000);window.addEventListener("focus",f);document.addEventListener("visibilitychange",f);return()=>{clearInterval(t);window.removeEventListener("focus",f);document.removeEventListener("visibilitychange",f)}},[]);
useEffect(()=>{if(!tipsOpen)return;const d=(e:PointerEvent)=>{if(tipBarRef.current&&!tipBarRef.current.contains(e.target as Node))setTipsOpen(false)};const k=(e:KeyboardEvent)=>{if(e.key==="Escape"){e.preventDefault();setTipsOpen(false);if(tipMainRef.current)tipMainRef.current.focus()}};document.addEventListener("pointerdown",d,true);document.addEventListener("keydown",k);return()=>{document.removeEventListener("pointerdown",d,true);document.removeEventListener("keydown",k)}},[tipsOpen]);
const tipToday=tipDailySet(tipDay),tipAllPages=tipPages(tipDay),tipN=tipToday.length||1,tipCur=tipToday.length?tipToday[((tipStep%tipN)+tipN)%tipN]:null;
const tipToggle=()=>{setTipsOpen(o=>!o);setTipPage(0)};
const tipLink=(t:TipItem)=>t.url?<a className="hg-tip-link" href={t.url} target="_blank" rel="noopener noreferrer" title="View post on X" aria-label={"View post on X for tip "+t.n} onClick={(e:RME<HTMLAnchorElement>)=>e.stopPropagation()}><Ico n="LinkSquare02" s={13}/><span>view post</span></a>:null;
const [theme,setTheme]=useState<string>(()=>{try{return localStorage.getItem("tanzim_drafts_theme")==="light"?"light":"dark"}catch{return "dark"}});
useEffect(()=>{try{localStorage.setItem("tanzim_drafts_theme",theme)}catch{}},[theme]);
// Themes (Nov 27): White / Green are the glass theme at brightness 100 / 0 (sync-layer owns --hgb); Metallic adds .hg-metal.
// Device-only key (no date suffix, so sync-layer never uploads it).
const THEME_KEY="tanzim_drafts_board-theme";
const THEMES=[{id:"white",name:"White",sub:"Light frosted glass"},{id:"green",name:"Green",sub:"Dark sage glass"},{id:"metallic",name:"Metallic",sub:"Brushed silver tiles"},{id:"silver",name:"Silver Glass",sub:"Frosted silver \u00b7 blue when approved"}];
const [skin,setSkin]=useState<string>(()=>{try{return (()=>{const v=localStorage.getItem("tanzim_drafts_board-theme");return v==="metallic"||v==="silver"?v:""})()}catch{return ""}});
const [themesOpen,setThemesOpen]=useState(false);
const themesRef=useRef<HTMLDivElement|null>(null),themesBtn=useRef<HTMLButtonElement|null>(null),holdRef=useRef<any>({t:0,held:false,x:0,y:0});
const brightApi=():any=>(typeof window!=="undefined"?(window as any).__hgBrightness:null);
const activeTheme=()=>{if(skin)return skin;const B=brightApi();if(B&&typeof B.get==="function")return B.get()>=50?"white":"green";return theme==="light"?"white":"green"};
const pickTheme=(id:string)=>{setThemesOpen(false);setSkin(id==="metallic"||id==="silver"?id:"");try{localStorage.setItem(THEME_KEY,id)}catch{}const want=id==="green"?0:100,B=brightApi();if(B&&typeof B.set==="function"){if(B.get()!==want)B.set(want)}else setTheme(id==="green"?"dark":"light");if(themesBtn.current)themesBtn.current.focus()};
const openBrightness=()=>{const B=brightApi();if(!B||typeof B.open!=="function"||!!skin)return;setThemesOpen(false);B.open();const p=document.querySelector(".hg-bright-pop") as HTMLElement|null,b=themesBtn.current;if(!p||!b)return;const r=b.getBoundingClientRect(),vw=document.documentElement.clientWidth;p.style.left=Math.round(Math.max(8,Math.min(r.right-p.offsetWidth,vw-p.offsetWidth-8)))+"px";p.style.top=Math.round(r.bottom+8)+"px"};
useEffect(()=>{if(!themesOpen)return;const d=(e:PointerEvent)=>{if(themesRef.current&&!themesRef.current.contains(e.target as Node))setThemesOpen(false)};const k=(e:KeyboardEvent)=>{if(e.key==="Escape"){e.preventDefault();setThemesOpen(false);if(themesBtn.current)themesBtn.current.focus()}};document.addEventListener("pointerdown",d,true);document.addEventListener("keydown",k);const f=setTimeout(()=>{const el=themesRef.current&&themesRef.current.querySelector('[aria-checked="true"]') as HTMLElement|null;if(el)el.focus({preventScroll:true} as any)},0);return()=>{document.removeEventListener("pointerdown",d,true);document.removeEventListener("keydown",k);clearTimeout(f)}},[themesOpen]);
const menuKeys=(e:RKE<HTMLDivElement>)=>{if(!["ArrowDown","ArrowUp","Home","End"].includes(e.key))return;e.preventDefault();const it=Array.from(e.currentTarget.querySelectorAll('[role^="menuitem"]:not(:disabled)')) as HTMLElement[];if(!it.length)return;const i=it.indexOf(document.activeElement as HTMLElement);const n=e.key==="Home"?0:e.key==="End"?it.length-1:e.key==="ArrowDown"?(i+1)%it.length:(i-1+it.length)%it.length;it[n].focus()};
const holdEnd=()=>{const h=holdRef.current;clearTimeout(h.t);h.t=0};
const delUi=(id:string)=>{let cur:{id:string;status:string}[]=[];try{cur=JSON.parse(localStorage.getItem("tanzim_drafts_uinotes")||"[]")}catch{}const n=cur.map(x=>x.id===id?{...x,status:"Deleted"}:x);setUiNotes(n as any);try{localStorage.setItem("tanzim_drafts_uinotes",JSON.stringify(n))}catch{}};
const UIK="tanzim_drafts_uinotes";type UN={id:string;text:string;ts:number;status:string;reply?:string};
const [uiNotes,setUiNotes]=useState<UN[]>([]),[uiDraft,setUiDraft]=useState(""),[uiStat,setUiStat]=useState("");
useEffect(()=>{const load=()=>{try{const v=localStorage.getItem(UIK);if(v)setUiNotes(JSON.parse(v))}catch{}};load();window.addEventListener("focus",load);window.addEventListener("hg-uinotes-local",load);const t=setInterval(load,20000);return()=>{window.removeEventListener("focus",load);window.removeEventListener("hg-uinotes-local",load);clearInterval(t)}},[]);
const saveUi=()=>{const t=uiDraft.trim();if(!t)return;let cur:UN[]=[];try{cur=JSON.parse(localStorage.getItem(UIK)||"[]")}catch{}const n=[...cur,{id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),text:t,ts:Date.now(),status:"New"}];setUiNotes(n);try{localStorage.setItem(UIK,JSON.stringify(n))}catch{}setUiDraft("");setUiStat("saved");setTimeout(()=>setUiStat(""),2500)};
const dhaka=(ts:number)=>new Date(ts).toLocaleString("en-GB",{timeZone:"Asia/Dhaka",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit",hour12:false})+" (Dhaka)";
const noteRef=useRef<Record<string,number>>({}),inRef=useRef<Record<string,HTMLInputElement|null>>({});
const dropDraft=(slot:string)=>{const d={...drafts};delete d[slot];setDrafts(d)};
useEffect(()=>{if(!confirmClear)return;const t=setTimeout(()=>setConfirmClear(false),5000);const k=(e:KeyboardEvent)=>{if(e.key==="Escape")setConfirmClear(false)};window.addEventListener("keydown",k);return()=>{clearTimeout(t);window.removeEventListener("keydown",k)}},[confirmClear]);
const saveFb=(n:Record<string,Fb>)=>{setFb(n);try{localStorage.setItem(FB_KEY,JSON.stringify(n))}catch{}};
const saveHist=(h:Record<string,SH>)=>{setHist(h);try{localStorage.setItem(HIST_KEY,JSON.stringify(h))}catch{}};
const snapOf=(slot:string,f:Record<string,Fb>,h:string[],d:string[]):Snap=>{const o:Record<string,Fb>={};Object.keys(f).forEach(k=>{if(slotOf(k)===slot)o[k]=f[k]});return{fb:o,hidden:h.filter(x=>slotOf(x)===slot),done:d.includes(slot)}};
const writeAll=(nf:Record<string,Fb>,nh:string[],nd:string[])=>{saveFb(nf);setHidden(nh);try{localStorage.setItem(KEY,JSON.stringify(nh))}catch{}setDone(nd);try{localStorage.setItem(DONE_KEY,JSON.stringify(nd))}catch{}};
const commit=(slot:string,label:string,nf:Record<string,Fb>,nh:string[],nd:string[],merge?:boolean)=>{const cur=hist[slot]||{u:[],r:[]};const top=cur.u[cur.u.length-1];const u=merge&&top&&top.label===label?cur.u:[...cur.u,{label,ts:Date.now(),snap:snapOf(slot,fb,hidden,done)}].slice(-CAP);saveHist({...hist,[slot]:{u,r:[]}});setLastSlot(slot);writeAll(nf,nh,nd)};
const restore=(slot:string,s:Snap)=>{const nf:Record<string,Fb>={};Object.keys(fb).forEach(k=>{if(slotOf(k)!==slot)nf[k]=fb[k]});Object.keys(s.fb).forEach(k=>{nf[k]=s.fb[k]});const nh=hidden.filter(x=>slotOf(x)!==slot).concat(s.hidden);const nd=done.filter(x=>x!==slot);if(s.done)nd.push(slot);writeAll(nf,nh,nd)};
const undoSlot=(slot:string)=>flipGrid(slot,()=>{const cur=hist[slot];if(!cur||!cur.u.length)return;const st=cur.u[cur.u.length-1];saveHist({...hist,[slot]:{u:cur.u.slice(0,-1),r:[...cur.r,{label:st.label,ts:st.ts,snap:snapOf(slot,fb,hidden,done)}].slice(-CAP)}});noteRef.current[slot]=0;dropDraft(slot);setLastSlot(slot);restore(slot,st.snap)});
const redoSlot=(slot:string)=>flipGrid(slot,()=>{const cur=hist[slot];if(!cur||!cur.r.length)return;const st=cur.r[cur.r.length-1];saveHist({...hist,[slot]:{u:[...cur.u,{label:st.label,ts:Date.now(),snap:snapOf(slot,fb,hidden,done)}].slice(-CAP),r:cur.r.slice(0,-1)}});noteRef.current[slot]=0;dropDraft(slot);setLastSlot(slot);restore(slot,st.snap)});
const mark=(id:string,f:Flag,v:boolean,label:string)=>{if(!!(fb[id]&&fb[id][f])===v)return;commit(slotOf(id),label,markN(fb,id,f,v),hidden,done)};
const saveNote=(slot:string)=>{const id="slot-"+slot;if(!fb[id])return;const d=drafts[slot];if(d===undefined||d===fb[id].note){dropDraft(slot);return}commit(slot,"note",{...fb,[id]:{...fb[id],note:d}},hidden,done,false);dropDraft(slot);setNStat(p=>({...p,[slot]:"saving"}));setFlash(p=>({...p,[slot]:true}));setTimeout(()=>setNStat(p=>({...p,[slot]:"saved"})),400);setTimeout(()=>setFlash(p=>({...p,[slot]:false})),600);setTimeout(()=>setNStat(p=>p[slot]==="saved"?{...p,[slot]:""}:p),3000)};
const latestSlot=()=>{let best="",ts=-1;Object.keys(hist).forEach(s=>{const u=hist[s].u;if(u.length&&u[u.length-1].ts>ts){ts=u[u.length-1].ts;best=s}});return best};
useEffect(()=>{const k=(e:KeyboardEvent)=>{if(!(e.ctrlKey||e.metaKey)||e.key.toLowerCase()!=="z")return;const t=e.target as HTMLElement|null;if(t&&["INPUT","TEXTAREA","SELECT"].includes(t.tagName))return;const s=lastSlot||latestSlot();if(!s)return;e.preventDefault();if(e.shiftKey)redoSlot(s);else undoSlot(s)};window.addEventListener("keydown",k);return()=>window.removeEventListener("keydown",k)});
const allCards=useMemo(()=>ROWS.flatMap(r=>cardsFor(r).map(c=>({slot:r.Slot||"",c}))),[]);type X={slot:string;c:Card};
const gemList=allCards.filter(x=>fb[x.c.id]?.gem),copiedList=allCards.filter(x=>fb[x.c.id]?.copied&&!fb[x.c.id]?.gem),postedList=allCards.filter(x=>fb[x.c.id]?.posted&&!fb[x.c.id]?.copied&&!fb[x.c.id]?.gem),skippedList=allCards.filter(x=>fb[x.c.id]?.hidden&&(fb[x.c.id]?.copied||fb[x.c.id]?.posted)&&!fb[x.c.id]?.gem),nwList=allCards.filter(x=>fb[x.c.id]?.needsWork),disliked=allCards.filter(x=>fb[x.c.id]?.hidden&&!fb[x.c.id]?.copied&&!fb[x.c.id]?.posted&&!fb[x.c.id]?.gem);
const ratedSlots=ROWS.filter(r=>(fb["slot-"+r.Slot]?.stars||0)>=1),fbCount=gemList.length+copiedList.length+postedList.length+skippedList.length+disliked.length+ratedSlots.length,curFp=fpOf(fb),dirty=Object.keys(fb).length>0&&curFp!==copiedFp;
const rateSlot=(slot:string,s:number)=>{const k="slot-"+slot,n={...fb},clear=n[k]?.stars===s;if(clear)delete n[k];else n[k]={stars:s,note:n[k]?.note||""};const nd=!clear&&!done.includes(slot)?[...done,slot]:done;commit(slot,clear?"clear rating":"rate "+s+"★",n,hidden,nd)};

const fallback=(t:string,ok:()=>void)=>{const ta=document.createElement("textarea");ta.value=t;document.body.appendChild(ta);ta.select();try{document.execCommand("copy");ok()}catch{}document.body.removeChild(ta)};
const copyFeedback=()=>{const item=(x:X)=>"- Slot "+x.slot+" "+x.c.label+": \""+x.c.text+"\"",lines=["Hugeicons feedback "+DATE,"POSTED (★):"];gemList.forEach(x=>lines.push(item(x)));lines.push("COPIED (good, small refinement):");const lx=(x:X)=>item(x)+(fb[x.c.id]?.hidden?" (later ×)":"");copiedList.forEach(x=>lines.push(lx(x)));lines.push("OPENED IN X (almost good):");postedList.forEach(x=>lines.push(lx(x)));lines.push("RATED GOOD BUT NOT POSTED (copied/opened then ×):");skippedList.forEach(x=>lines.push(item(x)));lines.push("DISLIKED (× without copy/open):");disliked.forEach(x=>lines.push(item(x)));lines.push("SLOT RATINGS:");ratedSlots.forEach(r=>{const e=fb["slot-"+r.Slot],s=e.stars as number,n=e.note.trim();lines.push("- Slot "+r.Slot+" (Type: "+r.Type+", \""+r.Post+"\"): "+s+"/5 — "+STAR_MEANING[s]+(n?" — why: "+n:""))});const t=lines.join("\n"),snap=curFp,ok=()=>{setFbCopied(true);setTimeout(()=>setFbCopied(false),1500);setCopiedFp(snap);try{localStorage.setItem(COPIED_KEY,snap)}catch{}};try{navigator.clipboard.writeText(t).then(ok,()=>fallback(t,ok))}catch{fallback(t,ok)}};
useEffect(()=>{try{const v=localStorage.getItem(KEY);if(v)setHidden(JSON.parse(v));const d=localStorage.getItem(DONE_KEY);if(d)setDone(JSON.parse(d));const f=localStorage.getItem(FB_KEY);if(f){const raw=JSON.parse(f) as Record<string,Fb>,m:Record<string,Fb>={};Object.keys(raw).forEach(k=>{const e=raw[k];if(k.startsWith("slot-")){if(e&&typeof e.stars==="number"&&e.stars>=1&&e.stars<=5)m[k]={stars:e.stars,note:e.note||""}}else if(e&&(e.copied||e.posted||e.hidden||e.gem||e.needsWork)){m[k]={note:"",needsWork:e.needsWork,gem:e.gem,copied:e.copied,posted:e.posted,hidden:e.hidden}}});setFb(m)}const cf=localStorage.getItem(COPIED_KEY);if(cf)setCopiedFp(cf);const hs=localStorage.getItem(HIST_KEY);if(hs)setHist(JSON.parse(hs))}catch{}},[]);
const toggleDone=(slot:string)=>{const was=done.includes(slot);commit(slot,was?"reopen":"done",fb,hidden,was?done.filter(x=>x!==slot):[...done,slot])};
const hide=(id:string)=>flipGrid(slotOf(id),()=>commit(slotOf(id),"hide "+labelOf(id),markN(fb,id,"hidden",true),hidden.includes(id)?hidden:[...hidden,id],done));
const unhide=(id:string)=>flipGrid(slotOf(id),()=>commit(slotOf(id),"unhide "+labelOf(id),markN(fb,id,"hidden",false),hidden.filter(x=>x!==id),done));
const unhideSlot=(slot:string)=>{const ids=hidden.filter(x=>slotOf(x)===slot);if(!ids.length)return;let nf=fb;ids.forEach(id=>{nf=markN(nf,id,"hidden",false)});flipGrid(slot,()=>commit(slot,"unhide all",nf,hidden.filter(x=>slotOf(x)!==slot),done))};
const anyUndo=Object.keys(hist).some(s=>hist[s].u.length>0),undo=()=>{const s=latestSlot();if(s)undoSlot(s)};
const copy=(c:Card)=>{mark(c.id,"copied",true,"copy "+c.label);const ok=()=>{setCopied(c.id);setTimeout(()=>setCopied(""),1500)};try{navigator.clipboard.writeText(c.text).then(ok,()=>fallback(c.text,ok))}catch{fallback(c.text,ok)}};
useEffect(()=>{Object.keys(CONTEXT).forEach(k=>{const u=(CONTEXT as any)[k].img;if(u)loadPluginImg(u).catch(()=>{});const ims=(CONTEXT as any)[k].imgs;if(Array.isArray(ims))ims.forEach((m:any)=>{if(m&&m.src)loadPluginImg(m.src).catch(()=>{})})})},[]);
const copyImg=(cx:any,id:string)=>{const url=cx.img,name=cx.imgName;const ok=()=>{setCopied(id+"-img");hgToast("Image copied, press Ctrl+V in X");setTimeout(()=>setCopied(""),1500)};const afterFail=()=>{sharePluginImg(url,name).then(()=>{}).catch(()=>{openImageTab(url)})};try{copyPluginImg(url).then(ok,afterFail)}catch{afterFail()}};
const copyOneImg=(url:string,name:string|undefined,id:string)=>{const ok=()=>{setCopied(id);hgToast("Image copied, press Ctrl+V in X");setTimeout(()=>setCopied(""),1500)};const afterFail=()=>{sharePluginImg(url,name).then(()=>{}).catch(()=>{openImageTab(url)})};try{copyPluginImg(url).then(ok,afterFail)}catch{afterFail()}};
const copyContext=(cx:Ctx,id:string)=>{const t=cx.text+((cx.xUrl||cx.prevUrl)?"\n"+(cx.xUrl||cx.prevUrl):"");const ok=()=>{setCopied(id);setTimeout(()=>setCopied(""),1500)};try{navigator.clipboard.writeText(t).then(ok,()=>fallback(t,ok))}catch{fallback(t,ok)}};
// Drag-and-drop (Silver Glass package): handle-only, primary pointer, 6px threshold, same-slot reorder, red "Can't drop here"
// over other slots, For later drop = bookmark. Order is saved per board day under a synced board key.
const LAYOUT_KEY="tanzim_drafts_layout-"+DATE;
const [layout,setLayout]=useState<Record<string,{slot:string;rank:number}>>(()=>{try{return JSON.parse(localStorage.getItem(LAYOUT_KEY)||"{}")||{}}catch{return {}}});
const [approvals,setApprovals]=useState<Record<string,boolean>>(()=>cardApproval.read());
useEffect(()=>{const f=()=>setApprovals(cardApproval.read());window.addEventListener("hg-approval",f);return()=>window.removeEventListener("hg-approval",f)},[]);
useEffect(()=>installForLater(),[]);useEffect(()=>installApprovalLight(),[]);
const drag=useRef<any>(null);
useEffect(()=>()=>{if(drag.current)drag.current.end({type:"cancel"})},[]);
const orderCards=(list:Card[])=>list.map((c,i)=>{const v=layout[c.id];return [c,v&&typeof v.rank==="number"?v.rank:1000+i] as [Card,number]}).sort((a,b)=>a[1]-b[1]).map(x=>x[0]);
const slotIds=(slot:string)=>{const r=ROWS.find(x=>(x.Slot||"")===slot);return r?orderCards(cardsFor(r)).map(c=>c.id):[]};
const saveOrder=(slot:string,ids:string[])=>setLayout(old=>{const n={...old};ids.forEach((id,rank)=>{n[id]={slot,rank}});try{localStorage.setItem(LAYOUT_KEY,JSON.stringify(n))}catch{}return n});
const gripKey=(e:any,c:Card,slot:string)=>{const k=e.key,d=k==="ArrowLeft"||k==="ArrowUp"?-1:k==="ArrowRight"||k==="ArrowDown"?1:0;if(!d)return;e.preventDefault();
  const ids=slotIds(slot),i=ids.indexOf(c.id),j=i+d;if(i<0||j<0||j>=ids.length)return;ids.splice(i,1);ids.splice(j,0,c.id);saveOrder(slot,ids);
  requestAnimationFrame(()=>{const g=document.querySelector('[data-card-id="'+c.id+'"] .hg-grip') as HTMLElement|null;if(g)g.focus()})};
const beginDrag=(e:any,c:Card,slot:string)=>{
  if(drag.current||!e.isPrimary||e.button!==0)return;
  const tg=e.target as HTMLElement,viaGrip=!!tg.closest(".hg-grip");
  if(!viaGrip&&tg.closest("button,a,input,textarea,select,label,[contenteditable],.hg-card-text,.hg-is-editing,.hg-card-editor-actions,.hg-note,.hg-card-tip"))return;
  const touchHold=e.pointerType==="touch"&&!viaGrip,pressAt=Date.now();
  const tmove=(te:TouchEvent)=>{if(active||(touchHold&&Date.now()-pressAt>=300))te.preventDefault()};window.addEventListener("touchmove",tmove,{passive:false});
  const node=e.currentTarget as HTMLElement,grid=node.parentElement as HTMLElement,pointer=e.pointerId,sourceSlot=c.id.split("-")[0];
  const ids=slotIds(sourceSlot);let x=e.clientX,y=e.clientY;const startX=x,startY=y;
  let hotDay:HTMLElement|null=null,active=false,marker:HTMLElement|null=null,frame=0,hover:HTMLElement|null=null,preview=ids.slice(),transientDrawer:HTMLElement|null=null,blockedSlot:HTMLElement|null=null;
  const pickup=node.getBoundingClientRect(),grabX=startX-pickup.left,grabY=startY-pickup.top,reduced=reducedMotion(),FL=()=>(window as any).__hgForLater;
  const lift=()=>{
    marker=document.createElement("div");marker.className="floating-draft";(marker as any).inert=true;marker.setAttribute("aria-hidden","true");marker.style.width=pickup.width+"px";
    const face=node.cloneNode(true) as HTMLElement;face.removeAttribute("data-card-id");face.dataset.floatingFace="";face.querySelectorAll("[id]").forEach(ch=>ch.removeAttribute("id"));
    face.style.cssText="";face.style.height=pickup.height+"px";face.style.setProperty("--slot-accent",getComputedStyle(node).getPropertyValue("--slot-accent"));
    marker.append(face);(node.closest(".hg-app")||document.body).append(marker);
    if(!reduced)face.animate([{transform:"scale(1)"},{transform:"scale(1.035) rotate(-2deg)"},{transform:"scale(1.035) rotate(1.6deg)"},{transform:"scale(1.025) rotate(-.6deg)"}],{duration:310,fill:"forwards"})};
  const settle=(destination:HTMLElement|null,shrink:boolean)=>{
    const m=marker;if(!m)return;marker=null;if(reduced||!destination){m.remove();return}
    const from=m.getBoundingClientRect(),to=destination.getBoundingClientRect();
    const ratio=shrink?Math.min(.16,to.width/from.width,to.height/from.height):1;
    const left=shrink?to.left+(to.width-from.width*ratio)/2:to.left,top=shrink?to.top+(to.height-from.height*ratio)/2:to.top;
    m.animate([{transform:m.style.transform,opacity:1},{transform:"translate("+left+"px,"+top+"px) scale("+ratio+")",opacity:shrink?0:1}],{duration:shrink?340:190,easing:"cubic-bezier(.22,.72,.25,1)",fill:"forwards"}).finished.then(()=>m.remove(),()=>m.remove())};
  const update=()=>{
    const hit=document.elementFromPoint(x,y) as HTMLElement|null,zone=hit?(hit.closest(".hg-forlater") as HTMLElement|null):null,sl=hit?(hit.closest("[data-slot-id]") as HTMLElement|null):null;
    const blocked=!zone&&sl&&sl.dataset.slotId!==sourceSlot?sl:null;
    if(blocked!==blockedSlot){if(blockedSlot)blockedSlot.classList.remove("drop-blocked");blockedSlot=blocked;if(blockedSlot)blockedSlot.classList.add("drop-blocked");if(marker)marker.classList.toggle("over-blocked-slot",!!blocked)}
    if(hover!==zone){if(hover)hover.classList.remove("drop-target");hover=zone;if(hover)hover.classList.add("drop-target")}
    if(zone)planPeek(hit);const dz=zone&&hit?(hit.closest("[data-plan-day]") as HTMLElement|null):null;if(dz!==hotDay){if(hotDay)hotDay.classList.remove("plan-over");hotDay=dz;if(hotDay)hotDay.classList.add("plan-over")}
    if(transientDrawer&&zone!==transientDrawer){const F=FL();if(F&&F.open)F.open(false);transientDrawer=null}
    if(zone&&zone.matches('.hg-forlater[data-open="false"]')){const F=FL();if(F&&F.open){transientDrawer=zone;F.open(true)}}
    if(zone||!hit||!grid.contains(hit))return;
    const origin=grid.getBoundingClientRect(),cells=(Array.from(grid.children) as HTMLElement[]).filter(n=>n.dataset.cardId&&n.offsetWidth&&getComputedStyle(n).visibility!=="hidden");
    let nearest:HTMLElement|null=null,best=Infinity;
    for(const cell of cells){const dx=x-origin.left-cell.offsetLeft-cell.offsetWidth/2,dy=y-origin.top-cell.offsetTop-cell.offsetHeight/2,dist=dx*dx+dy*dy;if(dist<best){nearest=cell;best=dist}}
    if(!nearest||nearest===node)return;
    const next=preview.slice(),dest=next.indexOf(nearest.dataset.cardId||"");if(dest<0)return;next.splice(next.indexOf(c.id),1);next.splice(dest,0,c.id);
    const before=cells.map(n=>[n,n.offsetLeft,n.offsetTop] as [HTMLElement,number,number]);preview=next;
    for(const cell of cells)cell.style.order=String(next.indexOf(cell.dataset.cardId||""));
    if(!reducedMotion())for(const [cell,l,t] of before){const dx=l-cell.offsetLeft,dy=t-cell.offsetTop;if(cell!==node&&(dx||dy))cell.animate([{translate:dx+"px "+dy+"px"},{translate:"0 0"}],{duration:155,easing:"ease-out"})}};
  const scrollEdge=()=>{const speed=y<55?-12:y>innerHeight-55?12:0;let moved=planEdgeX(x,y);if(speed){const prev=scrollY;window.scrollBy(0,speed);if(prev!==scrollY)moved=true}if(moved)update();frame=requestAnimationFrame(scrollEdge)};
  const move=(ev:PointerEvent)=>{
    if(ev.pointerId!==pointer)return;x=ev.clientX;y=ev.clientY;
    if(!active&&Math.hypot(x-startX,y-startY)<6)return;
    if(!active&&touchHold&&Date.now()-pressAt<300)return;
    if(!active){active=true;const sel=window.getSelection();if(sel)sel.removeAllRanges();lift();node.classList.add("drop-placeholder");document.body.classList.add("hg-dragging");frame=requestAnimationFrame(scrollEdge)}
    ev.preventDefault();if(marker)marker.style.transform="translate("+(x-grabX)+"px,"+(y-grabY)+"px)";update()};
  const end=(ev:any)=>{
    if(ev.pointerId!==undefined&&ev.pointerId!==pointer)return;
    const drop=active&&ev.type==="pointerup";
    const t0=drop?(document.elementFromPoint(ev.clientX,ev.clientY) as HTMLElement|null):null,target=t0?(t0.closest(".hg-forlater,[data-slot-id]") as HTMLElement|null):null;
    const external=!!(target&&target.matches(".hg-forlater")),valid=drop&&!external&&!!target&&target.dataset.slotId===sourceSlot;
    if(blockedSlot)blockedSlot.classList.remove("drop-blocked");if(marker)marker.classList.remove("over-blocked-slot");
    const dayEl=external&&t0?(t0.closest("[data-plan-day]") as HTMLElement|null):null,day=dayEl?dayEl.dataset.planDay:undefined;if(hotDay){hotDay.classList.remove("plan-over");hotDay=null}
    cancelAnimationFrame(frame);settle(external&&target?(dayEl||(target.querySelector(".hg-forlater-toggle") as HTMLElement|null)||target):node,external);
    if(hover)hover.classList.remove("drop-target");node.classList.remove("drop-placeholder");document.body.classList.remove("hg-dragging");
    for(const cell of Array.from(grid.children) as HTMLElement[])if(cell.dataset.cardId)cell.style.removeProperty("order");
    window.removeEventListener("pointermove",move);window.removeEventListener("pointerup",end);window.removeEventListener("pointercancel",end);window.removeEventListener("blur",end);window.removeEventListener("keydown",escape);window.removeEventListener("touchmove",tmove);
    drag.current=null;
    if(transientDrawer){const F=FL();if(F&&F.open)F.open(false);transientDrawer=null}
    if(!drop)return;
    if(external){const lb=node.querySelector(".hg-later-button") as HTMLElement|null;if(lb&&lb.getAttribute("aria-pressed")!=="true")lb.click();if(day!==undefined)flAssignDay(DATE+":"+c.id,day||"");return}
    if(!valid)return;
    const b=grid.getBoundingClientRect();if(ev.clientX>=b.left&&ev.clientX<=b.right&&ev.clientY>=b.top&&ev.clientY<=b.bottom)saveOrder(sourceSlot,preview)};
  const escape=(ev:KeyboardEvent)=>{if(ev.key==="Escape"){ev.preventDefault();end(ev)}};
  drag.current={end};window.addEventListener("pointermove",move,{passive:false});window.addEventListener("pointerup",end);window.addEventListener("pointercancel",end);window.addEventListener("blur",end);window.addEventListener("keydown",escape)};
const types=useMemo(()=>["All",...Array.from(new Set(ROWS.map(r=>r.Type||"")))],[]),ql=q.trim().toLowerCase(),total=ROWS.reduce((n,r)=>n+cardsFor(r).length,0);
const tipStyle=(ac:string):CSSProperties=>({background:"transparent",color:"var(--hg-muted)",border:"1px solid transparent",borderRadius:999,width:20,height:20,padding:0,fontSize:11,fontWeight:700,cursor:"pointer",display:"inline-flex",alignItems:"center",justifyContent:"center",textDecoration:"none",boxSizing:"border-box",["--hg-ac" as string]:ac});
const trendingPanel=<section className="hg-trending" aria-label="Trending today"><div className="hg-trending-title">{"Trending today · "+DATE_LABEL}</div><div className="hg-trend-grid">{TRENDING.items.map((t,i)=>t.xUrl?<XPostCard key={i} post={(t as any).post} href={t.xUrl} handle={t.xBy} fallbackText={t.title} note={(t as any).post?t.title:t.context}/>:<div className="hg-trend-card" key={i}><div className="hg-trend-title">{t.title}</div><div className="hg-trend-context">{t.context}</div></div>)}</div><div className="hg-trend-takeaways"><span>Study takeaways: </span>Specific and true beats dramatic (FB creator study: "R.I.P CapCut" 1.7K vs "R.I.P Premiere, Photoshop & 5 more" 18); the visual is the first hook. Short emotional one-liners work (<a href="https://x.com/theo/status/2118465321032106235" target="_blank" rel="noopener noreferrer">theo</a>, 671 likes / 29.8k views), lived UX gripes (<a href="https://x.com/robj3d3/status/2118271500151333237" target="_blank" rel="noopener noreferrer">robj3d3</a>, 54k views), concrete enumerated lists.</div></section>;
const renderSlotList=(seoView:boolean)=>ROWS.filter(r=>seoView?isSeoSlot(r.Slot||""):(type==="All"||r.Type===type||r.Slot==="3")&&!isSeoSlot(r.Slot||"")).map(r=>{const ipMoved=!seoView&&IP_MOVED.has(r.Slot||"");const cards=orderCards(cardsFor(r)).filter(c=>!ql||c.text.toLowerCase().includes(ql)),slot=r.Slot||"";if(slot==="3"&&TRENDING.items.length&&type!=="All"&&r.Type!==type)return <div key="trending">{trendingPanel}</div>;if(ipMoved)return slot==="3"&&TRENDING.items.length?<div key="trending">{trendingPanel}</div>:null;const isDone=done.includes(slot),ac=ACCENT[slot]||"#EA9A62";const h=hist[slot]||{u:[],r:[]},tu=h.u[h.u.length-1],tr=h.r[h.r.length-1],cur=fb["slot-"+slot]?.stars||0,hv=hoverStar[slot]||0,shown=hv||cur;const hidN=cards.filter(c=>hidden.includes(c.id)).length,revealed=showHidden||!!reveal[slot],allGone=cards.length>0&&cards.every(c=>hidden.includes(c.id)||!!fb[c.id]?.needsWork);
const slotNode=<div key={slot} className="hg-slot" data-slot-id={slot} style={{["--slot-accent" as string]:ac} as CSSProperties}><div className="hg-slot-history"><button className="hg-history-button" disabled={!tu} title={tu?"Undo: "+tu.label+" ("+h.u.length+")":"Nothing to undo"} onClick={()=>undoSlot(slot)}><HgIcon><Ico n="Undo"/></HgIcon>Undo</button><button className="hg-history-button" disabled={!tr} title={tr?"Redo: "+tr.label+" ("+h.r.length+")":"Nothing to redo"} onClick={()=>redoSlot(slot)}><HgIcon><Ico n="Redo"/></HgIcon>Redo</button></div><div className="hg-slot-header"><div className="hg-slot-title-group"><span className="hg-slot-num">{slot}</span><span className="hg-slot-heading">{"Slot "+slot+" · "+r.Post}</span>{isDone&&<span className="hg-rated">Rated ✓</span>}</div><div className="hg-slot-controls"><div className="hg-rate" style={{display:"flex",flexDirection:"row",alignItems:"center",gap:8}}><div className="hg-star-group" role="radiogroup" aria-label={"Rate slot "+slot+" type"} onMouseLeave={()=>setHoverStar({...hoverStar,[slot]:0})}>{[1,2,3,4,5].map(s=><button key={s} className="hg-star" role="radio" aria-checked={cur===s} aria-label={s+" star"+(s>1?"s":"")+": "+STAR_MEANING[s]} title={s+"/5 — "+STAR_MEANING[s]} onMouseEnter={()=>setHoverStar({...hoverStar,[slot]:s})} onFocus={()=>setHoverStar({...hoverStar,[slot]:s})} onBlur={()=>setHoverStar({...hoverStar,[slot]:0})} onClick={()=>rateSlot(slot,s)} style={{color:s<=shown?ac:undefined}}><Ico n="Star" s={16} fill={s<=shown?"currentColor":"none"}/></button>)}</div><span className="hg-star-hint" style={{color:shown?ac:undefined}}>{shown?shown+"/5 · "+STAR_MEANING[shown]:"Rate this type"}</span>{cur&&fb["slot-"+slot].note.trim()?<span className="hg-note-preview">{"““"[0]+fb["slot-"+slot].note.trim()+"” · "}<button onClick={()=>inRef.current[slot]?.focus()} style={{background:"transparent",border:0,padding:0,color:ac,cursor:"pointer",textDecoration:"underline"}}>edit</button></span>:null}</div>{hidN>0&&!showHidden&&!allGone&&!isDone&&<button type="button" className="hg-button hg-show-hidden-row" aria-pressed={!!reveal[slot]} title={reveal[slot]?"Hide the hidden cards again":"Show this slot's hidden cards (dimmed) so you can unhide them"} onClick={()=>flipGrid(slot,()=>setReveal({...reveal,[slot]:!reveal[slot]}))}>{(reveal[slot]?"Hide hidden (":"Show hidden (")+hidN+")"}</button>}{isDone&&<button className="hg-button" style={{borderColor:ac,color:ac}} title="Expand this slot's drafts" onClick={()=>toggleDone(slot)}>Reopen</button>}</div></div>
{fb["slot-"+slot]?.stars?(()=>{const saved=fb["slot-"+slot].note,val=drafts[slot]!==undefined?drafts[slot]:saved,unsaved=val!==saved,st=unsaved?"unsaved":nStat[slot]||"";return <div className="hg-note-row"><input ref={el=>{inRef.current[slot]=el}} className="hg-note-input" value={val} placeholder="why? (optional)" onChange={(e:ChangeEvent<HTMLInputElement>)=>setDrafts({...drafts,[slot]:e.target.value})} onKeyDown={(e:RKE<HTMLInputElement>)=>{if(e.key==="Enter"&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();e.currentTarget.blur()}}} onFocus={()=>setFocN(slot)} onBlur={()=>{setFocN("");saveNote(slot)}} style={{cursor:"text",border:"1px solid "+(flash[slot]?ac:ac+"80"),boxShadow:flash[slot]?"0 0 0 2px "+ac+"66":"none",transition:"border-color .2s,box-shadow .2s,width .25s,max-width .25s,height .25s,font-size .25s,padding .25s",...(saved.trim()&&!unsaved&&focN!==slot?{fontSize:12,height:28,padding:"0 8px",width:240,maxWidth:260}:{fontSize:13,height:36,width:520,maxWidth:"100%"}),flex:"0 1 auto",boxSizing:"border-box"}}/><button className="hg-notes-save" onMouseDown={(e:RME<HTMLButtonElement>)=>e.preventDefault()} onClick={()=>{const el=inRef.current[slot];if(el&&document.activeElement===el)el.blur();else saveNote(slot)}} disabled={!unsaved} aria-hidden={!unsaved} tabIndex={unsaved?0:-1} style={{border:"1px solid "+ac,color:"#0b0e13",background:ac,fontSize:12,height:28,padding:"0 10px",visibility:unsaved?"visible":"hidden",cursor:"pointer"}}>Save</button><span className="hg-note-status" aria-live="polite" style={{display:"inline-block",width:84,fontSize:12}}>{st==="unsaved"&&<span style={{opacity:.7}}>Unsaved</span>}{st==="saving"&&"Saving…"}{st==="saved"&&<span style={{display:"inline-block",color:"#0b0e13",background:ac,borderRadius:999,padding:"1px 8px",animation:"hgPulse .45s ease-out"}}>✓ Saved</span>}</span></div>})():null}
<div className="hg-slot-meta"><span>{r.Type}</span>{CONTEXT[slot]&&(()=>{const cx=CONTEXT[slot],kid="ctx-"+slot,hasPost=!!((cx as any).post&&((cx as any).post.text||(cx as any).post.name));
  return <span data-ctx-wrap={kid} style={{position:"relative",display:"inline-block",width:20,height:20}}>
    <button type="button" className="hg-bang hg-context-trigger" aria-expanded={tip===kid} aria-controls={"tip-"+kid}
      aria-label={hasPost?("Source post"+(cx.xBy?" by @"+cx.xBy:"")):cx.prevUrl?"Previous post on X":"News context: "+cx.text}
      onClick={(e:RME<HTMLButtonElement>)=>{e.preventDefault();e.stopPropagation();setTip(t=>t===kid?"":kid)}}
      style={{...tipStyle(ac),display:"inline-flex",alignItems:"center",justifyContent:"center"}}><Ico n="AlertCircle" s={14}/></button>
    {tip===kid&&<div className={"hg-tooltip hg-ctx-tip"+(hasPost?" hg-ctx-tip--xcard":"")+((cx as any).imgs&&(cx as any).imgs.length?" hg-ctx-tip--imgs":"")} id={"tip-"+kid} role="dialog" aria-label={hasPost?"Source post":"News context"} style={hasPost?undefined:{borderTopColor:ac}}
      ref={placeCtxPop} onMouseDown={(e:RME<HTMLDivElement>)=>e.stopPropagation()} onClick={(e:RME<HTMLDivElement>)=>e.stopPropagation()}>
      {hasPost?<XPostCard post={(cx as any).post} href={cx.xUrl||cx.prevUrl||"#"} handle={cx.xBy} fallbackText={cx.text} note={((cx as any).post&&cx.text===(cx as any).post.text)?undefined:cx.text}/>:cx.prevUrl?<>
        <div style={{color:"var(--hg-ink)",fontWeight:700,marginBottom:4}}>Previous post on X</div>
        <div style={{whiteSpace:"pre-wrap"}}>{ctxLinkify(cx.text)}</div>
        <div style={{display:"flex",flexWrap:"wrap",gap:8,marginTop:8}}><a className="hg-button hg-prev-post" style={{textDecoration:"none"}} href={cx.prevUrl} target="_blank" rel="noopener noreferrer" onMouseDown={(e:RME<HTMLAnchorElement>)=>e.stopPropagation()} onClick={(e:RME<HTMLAnchorElement>)=>e.stopPropagation()}><HgIcon><Ico n="LinkSquare02"/></HgIcon>Open on X</a>
        {cx.img&&<button type="button" className="hg-button hg-copy-image" aria-label="Copy image" onMouseDown={(e:RME<HTMLButtonElement>)=>{e.preventDefault();e.stopPropagation()}} onClick={(e:RME<HTMLButtonElement>)=>{e.preventDefault();e.stopPropagation();copyImg(cx,kid)}}><HgIcon><Ico n={copied===kid+"-img"?"Tick02":"Copy01"}/></HgIcon>{copied===kid+"-img"?"Image copied":"Copy image"}</button>}</div>
      </>:<>
        <div style={{color:"var(--hg-ink)",fontWeight:700,marginBottom:4}}>News context</div>
        <div style={{whiteSpace:"pre-wrap"}}>{ctxLinkify(cx.text)}</div>
        {cx.media&&<div style={{marginTop:8,color:"var(--hg-muted)",fontSize:12}}><span style={{color:"var(--hg-ink)",fontWeight:600}}>Media: </span>{cx.media}</div>}
      </>}
      {cx.img&&<button type="button" className="hg-button hg-copy-image" style={{marginTop:8,marginRight:8}} aria-label="Copy image" onMouseDown={(e:RME<HTMLButtonElement>)=>{e.preventDefault();e.stopPropagation()}} onClick={(e:RME<HTMLButtonElement>)=>{e.preventDefault();e.stopPropagation();copyImg(cx,kid)}}><HgIcon><Ico n={copied===kid+"-img"?"Tick02":"Copy01"}/></HgIcon>{copied===kid+"-img"?"Image copied":"Copy image"}</button>}
      {Array.isArray((cx as any).imgs)&&(cx as any).imgs.length>0&&<div className="hg-imgs" aria-label="Showcase images">{(cx as any).imgs.map((m:any,mi:number)=>{const iid=kid+"-img-"+mi;return <div className="hg-imgs-item" key={iid}>
        <img className={"hg-imgs-img"+(m.wide?" hg-imgs-img--wide":"")} src={m.src} alt={m.name||("Image "+(mi+1))} loading="lazy" draggable={false}/>
        {m.name&&(m.url?<a className="hg-imgs-name hg-imgs-namelink" href={m.url} target="_blank" rel="noopener noreferrer" onMouseDown={(e:RME<HTMLAnchorElement>)=>e.stopPropagation()} onClick={(e:RME<HTMLAnchorElement>)=>e.stopPropagation()}>{m.name}</a>:<div className="hg-imgs-name">{m.name}</div>)}
        <div className="hg-imgs-actions"><button type="button" className="hg-button hg-copy-image" aria-label={"Copy image "+(m.name||mi+1)} onMouseDown={(e:RME<HTMLButtonElement>)=>{e.preventDefault();e.stopPropagation()}} onClick={(e:RME<HTMLButtonElement>)=>{e.preventDefault();e.stopPropagation();copyOneImg(m.src,m.name,iid)}}><HgIcon><Ico n={copied===iid?"Tick02":"Copy01"}/></HgIcon>{copied===iid?"Image copied":"Copy image"}</button>
        {m.url&&<a className="hg-button hg-imgs-open" href={m.url} target="_blank" rel="noopener noreferrer" onMouseDown={(e:RME<HTMLAnchorElement>)=>e.stopPropagation()} onClick={(e:RME<HTMLAnchorElement>)=>e.stopPropagation()}><HgIcon><Ico n="LinkSquare02"/></HgIcon>Open</a>}{m.figma&&<a className="hg-button hg-imgs-figma" href={m.figma} target="_blank" rel="noopener noreferrer" onMouseDown={(e:RME<HTMLAnchorElement>)=>e.stopPropagation()} onClick={(e:RME<HTMLAnchorElement>)=>e.stopPropagation()}><HgIcon><Ico n="LinkSquare02"/></HgIcon>Figma</a>}</div>
      </div>})}</div>}
      <button type="button" className="hg-button hg-copy-button" style={{marginTop:8}} aria-label={copied===kid?"Copied context":"Copy context"}
        onMouseDown={(e:RME<HTMLButtonElement>)=>{e.preventDefault();e.stopPropagation()}}
        onClick={(e:RME<HTMLButtonElement>)=>{e.preventDefault();e.stopPropagation();copyContext(cx,kid)}}>
        <HgIcon><Ico n={copied===kid?"Tick02":"Copy01"}/></HgIcon>{copied===kid?"Copied":"Copy"}</button>
    </div>}
  </span>})()}<span>{" · "+r.Status+" · "+DATE_LABEL}</span></div>
{!isDone&&<div>{r.Feedback&&<div style={{marginTop:6}}><span style={{color:"#8e98aa"}}>Feedback: </span><span style={{whiteSpace:"pre-wrap"}}>{r.Feedback}</span></div>}<div className="hg-card-grid">{cards.map(c=>{const isHidden=hidden.includes(c.id),ghost=isHidden&&!revealed,g=!!fb[c.id]?.gem,rt=RATINGS[c.id],tc=rt?tierColor(rt.score):"";if(ghost&&!allGone)return null;if(fb[c.id]?.needsWork&&!ghost)return <div key={c.id} data-card-id={c.id} className={"hg-card hg-card--nw"+(isHidden?" is-hidden":"")}><span className="hg-card-label" style={{margin:0}}>{c.label}</span><span className="hg-nw-label">Needs work</span><span className="hg-nw-preview" title={c.text}>{c.text}</span><button className="hg-hide-button hg-nw-button" aria-pressed={true} title="Expand (clear needs work)" aria-label="Expand card" onClick={()=>mark(c.id,"needsWork",false,"expand "+c.label)}><Ico n="ViewOffSlash"/></button></div>;return <div key={c.id} data-card-id={c.id} data-finish={approvals[DATE+":"+c.id]?"blue":"silver"} onPointerDown={(e:any)=>beginDrag(e,c,slot)} className={"hg-card"+(c.label==="Draft"?" hg-card--draft":"")+(isHidden&&!ghost?" is-hidden":"")} style={{visibility:ghost?"hidden":"visible"}}>{!ghost&&<button type="button" className="hg-grip" title="Drag to reorder (arrow keys also move it)" aria-label={"Drag "+c.label+" to reorder"} aria-roledescription="drag handle" onKeyDown={(e:any)=>gripKey(e,c,slot)}><span className="hg-grip-bar" aria-hidden="true"/></button>}{ghost&&<div className="hg-hidden-placeholder"><span>{c.label+" · hidden"}</span><button className="hg-button" onClick={()=>unhideSlot(slot)}><HgIcon><Ico n="Reload"/></HgIcon>Unhide all</button></div>}<div className="hg-card-head"><div className="hg-card-id"><span className="hg-card-label">{c.label}</span>{fb[c.id]?.copied&&<span className="hg-card-status" style={{color:PICK_C,border:"1px solid "+PICK_C+"80"}}>Copied</span>}{fb[c.id]?.posted&&<span className="hg-card-status" style={{color:"#60A5FA",border:"1px solid #60A5FA80"}}>Opened in X</span>}{g&&<span className="hg-card-status" style={{color:GEM_C,border:"1px solid "+GEM_C}}>Posted ✓</span>}{rt&&<span style={{position:"relative",display:"inline-block"}} onMouseEnter={()=>setTip(c.id)} onMouseLeave={()=>setTip("")}><button className="hg-score" aria-label={"Engagement "+rt.score+" out of 10. "+rt.why} onFocus={()=>setTip(c.id)} onBlur={()=>setTip("")} style={{color:tc,display:"inline-flex",alignItems:"center",gap:3}}><Ico n="Star" s={11} fill="currentColor"/>{rt.score+"/10"}</button>{tip===c.id&&<div className="hg-tooltip" role="tooltip" style={{width:260,borderTopColor:ac}}><div style={{color:tc,fontWeight:700,marginBottom:4}}>{tierName(rt.score)+" engagement · "+rt.score+"/10"}</div>{rt.why}</div>}</span>}</div><div className="hg-card-controls"><button className="hg-gem-button" title={g?"Posted (click to unmark)":"I posted this"} aria-pressed={g} aria-label="Mark as posted" onClick={()=>mark(c.id,"gem",!g,(g?"unmark posted ":"posted ")+c.label)} style={{boxShadow:g?"0 0 10px "+GEM_C+",0 0 22px "+ac+"99":"none",animation:g?"gemPulse 2s ease-in-out infinite":"none",opacity:g?1:.6,color:g?GEM_C:undefined}}><Ico n="Star" fill={g?"currentColor":"none"}/></button><button className="hg-hide-button hg-nw-button" aria-pressed={false} title="Needs improvement (not disliked) — collapse" aria-label="Needs work: collapse card" onClick={()=>mark(c.id,"needsWork",true,"needs work "+c.label)}><Ico n="View"/></button><button className="hg-hide-button" title={isHidden?"Unhide":"Hide"} onClick={()=>isHidden?unhide(c.id):hide(c.id)}><Ico n={isHidden?"Reload":"Cancel01"} s={18}/></button></div></div><div className="hg-card-text">{c.text}</div><div className="hg-card-footer"><a className="hg-post-link" href={c.url} target="_blank" rel="noopener noreferrer" onClick={(e:RME<HTMLAnchorElement>)=>{mark(c.id,"posted",true,"open in X "+c.label);const px:any=(CONTEXT as any)[slotOf(c.id)];if(px&&px.img)pluginPost(c.text,c.url,px.img,px.imgName)}} onAuxClick={()=>mark(c.id,"posted",true,"open in X "+c.label)}><HgIcon><Ico n="LinkSquare02"/></HgIcon>Post on X</a><button className="hg-button hg-copy-button" onClick={()=>copy(c)}><HgIcon><Ico n={copied===c.id?"Tick02":"Copy01"}/></HgIcon>{copied===c.id?"Copied":"Copy"}</button>{(()=>{const uid=DATE+":"+c.id,ap=!!approvals[uid];return <button type="button" className="hg-button hg-approve-button hg-approve-gem" aria-pressed={ap} aria-label={ap?"Approved":"Approve"} title={ap?"Approved \u00b7 click to unapprove":"Approve this draft"} onClick={()=>cardApproval.toggle(uid)}><HgIcon><Ico n="Sketch"/></HgIcon></button>})()}</div></div>})}</div></div>}</div>;
return slot==="3"&&TRENDING.items.length?<div key="3-wrap">{slotNode}{trendingPanel}</div>:slotNode});
return <div className={"hg-app"+(theme==="light"?" hg-light":"")+(skin?" hg-metal":"")+(skin==="silver"?" hg-silver":"")} data-approval-light={skin==="silver"?"on":undefined}><div className="approval-light-layer" aria-hidden="true"/><style>{CSS}</style><div className="hg-container"><div className="hg-themes" ref={themesRef}><button ref={themesBtn} type="button" className="hg-button hg-themes-btn" aria-haspopup="menu" aria-expanded={themesOpen} title={brightApi()&&!skin?"Themes · hold for brightness":"Themes"} onPointerDown={(e:any)=>{if(e.button!==0)return;const h=holdRef.current;h.held=false;h.x=e.clientX;h.y=e.clientY;clearTimeout(h.t);h.t=0;if(themesOpen||!!skin||!brightApi())return;h.t=setTimeout(()=>{h.t=0;h.held=true;openBrightness()},450)}} onPointerMove={(e:any)=>{const h=holdRef.current;if(h.t&&Math.hypot(e.clientX-h.x,e.clientY-h.y)>10)holdEnd()}} onPointerUp={holdEnd} onPointerCancel={holdEnd} onPointerLeave={holdEnd} onContextMenu={(e:any)=>e.preventDefault()} onClick={()=>{const h=holdRef.current;if(h.held){h.held=false;return}setThemesOpen(o=>!o)}}><span className="hg-themes-dots" aria-hidden="true"><i className="hg-tsw--white"/><i className="hg-tsw--green"/><i className="hg-tsw--metallic"/><i className="hg-tsw--silver"/></span>Themes<span className="hg-themes-chev" aria-hidden="true"/></button>{themesOpen&&(()=>{const act=activeTheme();return <div className="hg-themes-menu" role="menu" aria-label="Themes" onKeyDown={menuKeys}><div className="hg-themes-head" aria-hidden="true">Themes</div>{THEMES.map(t=><button key={t.id} type="button" role="menuitemradio" aria-checked={act===t.id} className="hg-themes-item" onClick={()=>pickTheme(t.id)}><span className={"hg-tsw hg-tsw--"+t.id} aria-hidden="true"/><span className="hg-themes-txt"><span className="hg-themes-name">{t.name}</span><span className="hg-themes-sub">{t.sub}</span></span>{act===t.id?<span className="hg-themes-check" aria-hidden="true"><Ico n="Tick02" s={16}/></span>:null}</button>)}{brightApi()?<><div className="hg-themes-sep" role="separator"/><button type="button" role="menuitem" className="hg-themes-item" disabled={!!skin} onClick={openBrightness}><span className="hg-tsw hg-tsw--bright" aria-hidden="true"><Ico n="Sun03" s={15}/></span><span className="hg-themes-txt"><span className="hg-themes-name">Brightness</span><span className="hg-themes-sub">{!!skin?"For White and Green only":"Or hold the Themes button"}</span></span></button></>:null}</div>})()}</div><h1 className="hg-title hg-title-tabs" style={{display:"flex",alignItems:"center",gap:10}}><svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{flexShrink:0}}><path d="M2 9.5H22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5"/><path d="M20.5 9.5H3.5L4.23353 15.3682C4.59849 18.2879 4.78097 19.7477 5.77343 20.6239C6.76589 21.5 8.23708 21.5 11.1795 21.5H12.8205C15.7629 21.5 17.2341 21.5 18.2266 20.6239C19.219 19.7477 19.4015 18.2879 19.7665 15.3682L20.5 9.5Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5"/><path d="M5 9C5 5.41015 8.13401 2.5 12 2.5C15.866 2.5 19 5.41015 19 9" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5"/></svg><span className="hg-brand-name">Hugeicons</span><span className="hg-view-tabs" role="tablist" aria-label="Hugeicons drafts view"><button type="button" role="tab" id="hg-tab-previews" className="hg-view-tab" aria-selected={boardView==="previews"} aria-controls="hg-view-previews" onClick={()=>setBoardView("previews")}>Icon previews/UIs{ipCount?<span className="hg-view-badge" aria-label={ipCount+" preview images"}>{ipCount}</span>:null}</button><button type="button" role="tab" id="hg-tab-seo" className="hg-view-tab" aria-selected={boardView==="seo"} aria-controls="hg-view-seo" onClick={()=>setBoardView("seo")}>SEO contents{seoCount?<span className="hg-view-badge" aria-label={seoCount+" SEO slots"}>{seoCount}</span>:null}</button><button type="button" role="tab" id="hg-tab-posts" className="hg-view-tab" aria-selected={boardView==="posts"} aria-controls="hg-view-posts" onClick={()=>setBoardView("posts")}>Post drafts</button><button type="button" role="tab" id="hg-tab-replies" className="hg-view-tab" aria-selected={boardView==="replies"} aria-controls="hg-view-replies" onClick={()=>setBoardView("replies")}>Reply drafts{rdCount?<span className="hg-view-badge" aria-label={rdCount+" to reply"}>{rdCount}</span>:null}</button></span></h1><div className="hg-subtitle">{boardView==="seo"?DATE_LABEL+" ("+DATE+") · SEO contents · "+seoCount+(seoCount===1?" SEO slot":" SEO slots")+" · "+ROWS.filter(r=>isSeoSlot(r.Slot||"")).reduce((n,r)=>n+cardsFor(r).length,0)+" drafts and variants":boardView==="previews"?DATE_LABEL+" ("+DATE+") · Icon previews/UIs · "+ipCount+(ipCount===1?" preview image":" preview images")+" from Designer":boardView==="replies"?DATE_LABEL+" ("+DATE+") · Reply drafts · tap the Grok button on a post to see its breakdown":DATE_LABEL+" ("+DATE+") · "+ROWS.filter(r=>!IP_MOVED.has(r.Slot||"")&&!isSeoSlot(r.Slot||"")).length+" posts · "+ROWS.filter(r=>!IP_MOVED.has(r.Slot||"")&&!isSeoSlot(r.Slot||"")).reduce((n,r)=>n+cardsFor(r).length,0)+" drafts and variants · "+hidden.length+" hidden"}</div>
<div className="hg-post-view" id="hg-view-posts" role="tabpanel" aria-labelledby="hg-tab-posts" hidden={boardView!=="posts"}><div className="hg-toolbar-primary hg-tipbar" ref={tipBarRef}><button className="hg-button hg-theme-btn" title={theme==="light"?"Switch to dark mode":"Switch to light mode"} aria-label="Toggle dark/light mode" aria-pressed={theme==="light"} onClick={()=>setTheme(theme==="light"?"dark":"light")}><span className="hg-theme-swap"><span className="hg-theme-face hg-theme-face-dark"><HgIcon><Ico n="Sun03"/></HgIcon>Light</span><span className="hg-theme-face hg-theme-face-light"><HgIcon><Ico n="Moon02"/></HgIcon>Dark</span></span></button><button type="button" className="hg-tipbar-main" ref={tipMainRef} aria-expanded={tipsOpen} aria-controls="hg-tips-panel" title={tipCur?tipCur.text:undefined} onClick={tipToggle}><span className="hg-tipbar-bulb" aria-hidden="true"><Ico n="Idea01" s={18}/></span><span className="hg-tipbar-label">Tip of the day</span><span className="hg-tipbar-text">{tipCur?tipCur.text:""}</span></button>{tipCur&&tipCur.url?<a className="hg-tip-link hg-tipbar-link" href={tipCur.url} target="_blank" rel="noopener noreferrer" title="View post on X" aria-label={"View post on X for tip "+tipCur.n}><Ico n="LinkSquare02" s={14}/><span>view post</span></a>:null}<span className="hg-tipbar-nav"><button type="button" className="hg-tipbar-btn" aria-label="Previous tip" title="Previous tip" onClick={()=>setTipStep(s=>s-1)}><Ico n="ArrowLeft01" s={16}/></button><button type="button" className="hg-tipbar-btn" aria-label="Next tip" title="Next tip" onClick={()=>setTipStep(s=>s+1)}><Ico n="ArrowRight01" s={16}/></button></span><button type="button" className="hg-tipbar-btn hg-tipbar-more" aria-expanded={tipsOpen} aria-controls="hg-tips-panel" aria-label={tipsOpen?"Hide tips":"More tips"} title={tipsOpen?"Hide tips":"More tips"} onClick={tipToggle}><span>{"Today's "+tipN}</span><Ico n={tipsOpen?"ArrowUp01":"ArrowDown01"} s={16}/></button>{tipsOpen&&(()=>{const pg=tipAllPages.length,pi=((tipPage%pg)+pg)%pg,list=tipAllPages[pi]||[],todayN=tipToday.length?tipToday[0].n:-1,groups:{cat:string;items:TipItem[]}[]=[];list.forEach(t=>{const g=groups.find(x=>x.cat===t.cat);if(g)g.items.push(t);else groups.push({cat:t.cat,items:[t]})});const row=(t:TipItem,top?:boolean)=><li key={(top?"top-":"")+t.n} className={"hg-tip-item"+(t.n===todayN?" is-today":"")}><span className="hg-tip-num">{t.n}</span><span className="hg-tip-txt">{t.text}{tipLink(t)}</span></li>;const topTip=TIPS.find(t=>t.n===todayN);return <div className="hg-tips-panel" id="hg-tips-panel" role="dialog" aria-label="Engagement tips"><div className="hg-tips-head"><span className="hg-tips-title"><Ico n="Idea01" s={16}/>{pi===0?"Today's tips":"More tips"}</span><span className="hg-tips-count">{list.length+" tips · page "+(pi+1)+" of "+pg}</span><button type="button" className="hg-tipbar-btn hg-tips-close" aria-label="Close tips" title="Close" onClick={()=>{setTipsOpen(false);if(tipMainRef.current)tipMainRef.current.focus()}}><Ico n="Cancel01" s={15}/></button></div><div className="hg-tips-scroll">{pi===0&&topTip?<div className="hg-tips-top"><div className="hg-tips-cat">Tip of the day</div><ul className="hg-tips-list">{row(topTip,true)}</ul></div>:null}{groups.map(g=><div key={g.cat} className="hg-tips-group"><div className="hg-tips-cat">{g.cat}</div><ul className="hg-tips-list">{g.items.filter(t=>!(pi===0&&t.n===todayN)).map(t=>row(t))}</ul></div>).filter((g,i)=>groups[i].items.some(t=>!(pi===0&&t.n===todayN)))}</div><div className="hg-tips-foot"><button type="button" className="hg-button hg-tips-page" onClick={()=>setTipPage(pi-1)}><Ico n="ArrowLeft01" s={15}/>Prev</button><span className="hg-tips-pageno">{(pi+1)+" / "+pg}</span><button type="button" className="hg-button hg-tips-page" onClick={()=>setTipPage(pi+1)}>Next<Ico n="ArrowRight01" s={15}/></button></div></div>})()}</div>
<div className="hg-toolbar-secondary">{confirmClear&&fbCount?<span style={{display:"inline-flex",flexWrap:"wrap",gap:8,alignItems:"center"}}><span className="hg-confirm-text">Clear all feedback?</span><button className="hg-button hg-danger-button" onClick={()=>{const n:Record<string,Fb>={};Object.keys(fb).forEach(k=>{if(fb[k].hidden)n[k]={hidden:true,note:""}});saveFb(n);setConfirmClear(false)}}>Yes, clear</button><button className="hg-button" onClick={()=>setConfirmClear(false)}>Cancel</button></span>:<button className="hg-button" disabled={!fbCount} onClick={()=>setConfirmClear(true)}><HgIcon><Ico n="Delete02"/></HgIcon>Clear</button>}<span className="hg-counters"><span style={{color:GEM_C,display:"inline-flex",alignItems:"center",gap:3,verticalAlign:"-2px"}}>{gemList.length+" posted"}<Ico n="Star" s={12} fill="currentColor"/></span>{" · "}<span style={{color:PICK_C}}>{copiedList.length+" copied"}</span>{" · "}<span style={{color:"#60A5FA"}}>{postedList.length+" opened in X"}</span>{" · "}<span style={{color:"#EA9A62"}}>{skippedList.length+" skipped"}</span>{" · "}<span style={{color:DIS_C}}>{disliked.length+" disliked"}</span>{" · "}<span style={{color:"#F5B544"}}>{nwList.length+" needs work"}</span>{" · "}<span style={{color:"#FACC15"}}>{ratedSlots.length+" slots rated"}</span></span></div>
{renderSlotList(false)}<div className="hg-trending" style={{marginTop:60}}><div className="hg-trending-title">UI/UX notes for the site</div><textarea className="hg-note-input" value={uiDraft} placeholder="Write UI/UX changes you want on this site…" onChange={(e:ChangeEvent<HTMLTextAreaElement>)=>setUiDraft(e.target.value)} onBlur={saveUi} rows={4} style={{width:"100%",border:"1px solid #323a46",padding:"10px 12px",resize:"vertical",fontFamily:"inherit"}}/><div style={{display:"flex",gap:8,alignItems:"center",marginTop:8}}><button className="hg-button" disabled={!uiDraft.trim()} onMouseDown={(e:RME<HTMLButtonElement>)=>e.preventDefault()} onClick={saveUi}><HgIcon><Ico n="Tick02"/></HgIcon>Save</button>{uiDraft&&<button className="hg-button" onMouseDown={(e:RME<HTMLButtonElement>)=>e.preventDefault()} onClick={()=>setUiDraft("")}><HgIcon><Ico n="Delete02"/></HgIcon>Discard draft</button>}{uiStat==="saved"&&<span style={{color:"#57C4A8",fontSize:12}}>Saved ✓</span>}</div>{uiNotes.some(n=>n.status!=="Deleted")&&<div style={{marginTop:14,display:"flex",flexDirection:"column",gap:8}}>{[...uiNotes].filter(n=>n.status!=="Deleted").reverse().map(n=><div key={n.id} className="hg-trend-card hg-uinote" style={{display:"flex",gap:10,alignItems:"flex-start"}}><button className="hg-uinote-del" title="Delete note" aria-label="Delete note" onClick={()=>delUi(n.id)}><Ico n="Cancel01" s={14}/></button><span className="hg-card-status" style={{color:n.status==="Done"?"#4ADE80":"#F5B544",border:"1px solid currentColor",whiteSpace:"nowrap"}}>{n.status}</span><div style={{flex:1,minWidth:0}}><div style={{whiteSpace:"pre-wrap",color:"#dce2eb",fontSize:13}}>{n.text}</div>{n.reply&&<div className="hg-trend-context" style={{display:"flex",alignItems:"flex-start",gap:6,whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}><Ico n="Tick02" s={14}/><span><span style={{fontWeight:600}}>Reply: </span>{n.reply}</span></div>}<div className="hg-trend-context">{dhaka(n.ts)}</div></div></div>)}</div>}</div></div><div className="hg-post-view hg-seo-view" id="hg-view-seo" role="tabpanel" aria-labelledby="hg-tab-seo" hidden={boardView!=="seo"}><div className="hg-seo-intro"><span className="hg-seo-intro-title">SEO contents</span><span className="hg-seo-intro-text">SEO-friendly drafts: plugin, category, feature, free resource, and SEO/Blog/Article posts (release, category, single icon). Same copy can be cross-posted on X, Threads, LinkedIn, Facebook, and YouTube.</span></div>{renderSlotList(true)}</div><div className="hg-reply-view" id="hg-view-replies" role="tabpanel" aria-labelledby="hg-tab-replies" hidden={boardView!=="replies"}><ReplyDrafts onCount={setRdCount} active={boardView==="replies"}/></div><div className="hg-ip-view" id="hg-view-previews" role="tabpanel" aria-labelledby="hg-tab-previews" hidden={boardView!=="previews"}><IconPreviews onCount={setIpCount}/></div></div></div>;
}
