/**
 * Case study copy for the project pages. Every fact comes from docs/CONTENT.md or the X-Ray README it names
 * (sources per fact: docs/reports/project-pages.md). First person, plain, no wit.
 */
import type { ProjectId } from './projects';

/** One real image on a case study page. `src` is under `public/`. */
export interface CaseMedia {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
}

/** A titled paragraph in the "How it works" section. */
export interface CaseIdea {
  title: string;
  body: string;
}

/** Everything a project page shows beyond what `projects.ts` already holds (title, stack, links, status). */
export interface CaseStudy {
  id: ProjectId;
  /** The page's meta description, 40 to 160 characters. */
  metaDescription: string;
  /** Paragraphs of the problem. */
  problem: string[];
  /** What I built, one item each. */
  built: string[];
  how: CaseIdea[];
  numbers?: { value: string; label: string }[];
  /** Real screenshots. A project without any shows its live rig instead. */
  media?: CaseMedia[];
  /** A caveat shown under the numbers or the stack. */
  note?: string;
}

/** The two case studies, in page order: SafeSurf, X-Ray Lens. */
export const caseStudies: CaseStudy[] = [
  {
    id: 'safesurf',
    metaDescription:
      'SafeSurf and SafeGuard: a live Android browser and device-owner app. 22+ releases, 50+ active users. Kotlin, Firebase, on-device ML.',
    problem: [
      'Every Android filter I tried was either easy to bypass or too strict to use.',
      'So I built one, end to end. It has been live since May 2026 with 50+ active users, some on paid subscriptions.',
    ],
    built: [
      'A GeckoView-based Android browser with global and per-site content rules.',
      'SafeGuard, a device-owner app that blocks bypass at the OS level: in-app browsers, WebViews and settings.',
      'On-device image and text models that I trained. They run inside the browser without slowing it down.',
      'A React dashboard where a parent or sponsor changes rules in real time, with delayed-unlock and password gates.',
      'A Firebase backend of 60+ Cloud Functions (Node.js) with Firestore and Remote Config, PostHog monitoring and scripted releases.',
      'GitHub Actions that build, test and lint on every PR merge and deploy the website, Cloud Functions and APK releases, with unit and UI tests behind them.',
      'A Chrome and Firefox extension port of the same filter engine.',
    ],
    how: [
      {
        title: 'Block images, not sites.',
        body: 'Sites keep working: bank, news, school. Images and video are not loaded until you allow them for a site, a page or a single video.',
      },
      {
        title: 'Tighten instantly, loosen after a delay.',
        body: 'Adding protection applies at once. Removing it waits for the delay you set earlier (hour, day, week), or until a sponsor approves it.',
      },
      {
        title: 'SafeGuard locks the device around the browser.',
        body: 'It hides other browsers, closes in-app browsers, suspends any newly installed app and locks the system settings that allow bypass, such as VPN and private DNS.',
      },
      {
        title: 'Filtering runs on the device.',
        body: 'No VPN and no proxy server. An on-device text filter and a page-level step that combines text and image results sit next to the image models.',
      },
    ],
    numbers: [
      { value: '50+', label: 'active users since the May 2026 launch, some on paid subscriptions' },
      {
        value: '14.2%',
        label:
          'false blocks from the on-device image model in the strict tier, down from 36.6%, with recall kept. Inference runs at 7.6 ms median on arm64',
      },
      {
        value: '22+',
        label: 'releases through a scripted build, checksum, upload and rollout pipeline',
      },
      { value: '60+', label: 'Firebase Cloud Functions (Node.js)' },
    ],
  },
  {
    id: 'xray',
    metaDescription:
      'X-Ray Lens: Python, OpenCV and FastAPI. Sending only the changed regions to a vision model cut image tokens by about 95%.',
    problem: [
      'Asking a vision model about a whole image is slow and costly, and most of the image has not changed.',
      'I wanted to find what changed between a baseline and a target image, then have a model say what it is.',
    ],
    built: [
      'A computer vision stage with OpenCV that finds where something changed, in about 10 ms.',
      'A FastAPI backend with Pydantic validation that streams the diagnosis over Server-Sent Events.',
      'A pluggable model stage: a free demo rule engine, a local server, or a cloud model.',
      'A React and Canvas lens: a split slides over the target on a knob and a rail, flagged regions lock on with corner brackets, and the diagnosis fills in field by field.',
    ],
    how: [
      {
        title: 'Find where first.',
        body: 'Grayscale and blur, an absolute difference, an adaptive threshold, a morphological close and dilate, then contours become boxes. Overlapping boxes merge and tiny noise is dropped.',
      },
      {
        title: 'Ask what only on the regions.',
        body: 'The browser crops each region and sends one composite: baseline, a gray gap, target. Side by side, the model can compare. A target-only crop cannot show what is missing.',
      },
      {
        title: 'Small crops get upscaled.',
        body: 'A crop with a short side under 75 px is upscaled, up to 4x. Tiny crops starve the model of pixels, so it guesses.',
      },
      {
        title: 'Deterministic localization, probabilistic interpretation.',
        body: 'Do the cheap thing first. The model answers in a structured report that Pydantic validates before it reaches the page.',
      },
    ],
    numbers: [
      {
        value: '~95%',
        label: 'fewer image bytes and tokens (2,460 tokens full frame vs 117-121 for region crops)',
      },
      { value: '43.7%', label: 'lower cloud latency (17,838 ms to 10,034 ms)' },
      { value: '4/4', label: 'regions right with Claude Haiku 5.5 and small-crop upscaling' },
    ],
    media: [
      {
        src: '/images/projects/xray-lens-ui.webp',
        alt: 'The X-Ray Lens on a circuit board: a split lens on a knob shows the CV diff on the left half, two flagged regions have corner brackets, and a diagnosis panel lists category, severity and confidence.',
        caption:
          'The lens in demo mode. The diagnosis is simulated; the latency bars are the measured benchmark.',
        width: 1440,
        height: 900,
      },
      {
        src: '/images/projects/xray-haiku-u2.webp',
        alt: 'A live run with the cloud engine: a solder bridge on a circuit board, with the model diagnosis and an 82 percent confidence figure beside it.',
        caption: 'A live Claude Haiku 5.5 run: a solder bridge found from a 242x75 px composite.',
        width: 1277,
        height: 700,
      },
    ],
    note: 'Locally, cropping barely helps time: latency is dominated by fixed per-call overhead. A 7B local model got 3 of 4 regions right, and Claude Haiku 5.5 got 4 of 4.',
  },
];

/** The case study for a project. */
export function caseStudyOf(id: ProjectId): CaseStudy {
  const found = caseStudies.find((c) => c.id === id);
  if (!found) throw new Error(`No case study for ${id}`);
  return found;
}
