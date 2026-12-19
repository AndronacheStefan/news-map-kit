// All times are in seconds from the start of the episode.
export type LonLat = [number, number];

/** One spoken word with real timestamps (from the Jay MP3 transcript). */
export type Word = {text: string; start: number; end: number; key?: boolean};

/** Camera keyframe. span = degrees (great-circle) across the 1080 px width; smaller = closer. `globe` is ignored (kept for old episodes). */
export type CameraKey = {t: number; lon: number; lat: number; span: number; globe?: number};

type Timed = {at: number; until?: number};

export type IconName =
  | 'radiation'
  | 'missile'
  | 'plane'
  | 'alert'
  | 'bolt'
  | 'water'
  | 'train'
  | 'bank'
  | 'cart'
  | 'mail'
  | 'ship'
  | 'network'
  | 'people'
  | 'lock';

/** A face on the map. Without src it shows initials (use for tests or when no licensed photo exists). */
export type Portrait = {name: string; role?: string; src?: string};

export type Marker = Timed &
  (
    | {type: 'flagCountry'; iso: string}
    | {type: 'redCountry'; iso: string}
    /** Plain colour fill for a block of countries (alliances, affected states). */
    | {type: 'tintCountry'; iso: string; color?: 'blue' | 'grey' | 'red' | 'gold'}
    | {type: 'flagPlaque'; iso: string; pos: LonLat; label: string}
    /** Two-tier pin. `update` swaps the top tag to red text on a later word (NSA → NETWORK DOWN). */
    | {type: 'pin'; pos: LonLat; title: string; city?: string; side?: 'left' | 'right'; update?: {at: number; title: string}}
    | {type: 'badge'; pos: LonLat; text?: string; image?: string}
    | {type: 'icon'; pos: LonLat; icon: IconName}
    /** Deadline clock on the map: the minute hand sweeps to 12 (midnight deadlines, ultimatums). */
    | {type: 'clock'; pos: LonLat; label: string}
    /** Big red number that counts up on the map (700 KM, 1,700 INJURED), then bumps. */
    | {type: 'counter'; pos: LonLat; from?: number; to: number; dur?: number; prefix?: string; suffix?: string; label: string}
    /** Icons pop one after another (one per spoken word: energy, water, transport). */
    | {type: 'iconRow'; pos: LonLat; icons: IconName[]; step?: number; vertical?: boolean}
    /** Round flags pop one after another. */
    | {type: 'flagRow'; pos: LonLat; isos: string[]; step?: number; label?: string}
    /** Portrait on the map; `greyAt` turns it grey with a red stamp (ousted, fired, dead). */
    | {type: 'portrait'; pos: LonLat; person: Portrait; greyAt?: number; stamp?: string}
    /** Dots spreading through a country from `origin` (outbreaks, hacked sites, strikes). */
    | {type: 'dots'; iso: string; origin: LonLat; count?: number; dur?: number; seed?: number}
    /** Gauge (needle) or thermometer, value animates from→to over dur. */
    | {type: 'meter'; pos: LonLat; kind: 'gauge' | 'thermo'; label: string; from: number; to: number; min: number; max: number; unit?: string; dur?: number}
    | {type: 'arc'; from: LonLat; to: LonLat; dur?: number; color?: 'white' | 'red'; dashed?: boolean; icon?: IconName}
    | {type: 'pulse'; pos: LonLat; color?: 'white' | 'red'}
    | {type: 'area'; center: LonLat; rx: number; ry: number}
    | {type: 'flash'}
    /** Missiles or drones fly from→to (one per target), then explode; the map shakes on impact. */
    | {type: 'strike'; from: LonLat; to: LonLat[]; weapon?: 'missile' | 'drone'; dur?: number; stagger?: number; label?: string; /** explosion size, 1 = default */ boom?: number}
    /** War-map arrow that grows along a path; tanks or troops roll behind the tip. */
    | {type: 'advance'; path: LonLat[]; dur?: number; units?: 'tank' | 'troops' | 'none'; color?: 'red' | 'blue'}
    /** A plane, ship or drone travelling along a path with a trail. */
    | {type: 'move'; path: LonLat[]; vehicle: 'plane' | 'ship' | 'drone' | 'tank'; dur?: number; trail?: 'dashed' | 'solid' | 'none'}
    /** Region outline (oblast, province, occupied zone): the border draws, then the area fills. */
    | {type: 'region'; rings: LonLat[][]; label?: string; labelPos?: LonLat; color?: 'red' | 'blue' | 'white'}
    /** Held red wash from the edges, stronger than a flash (air-raid alerts, war declarations). */
    | {type: 'wash'}
  );

/** Full-screen graphics that sit above the map, outside any story. */
export type Overlay = Timed &
  (
    | {type: 'hookTitle'; line1: string; block?: string; sub: string; note?: string; faces?: (Portrait & {iso?: string})[]; /** Two faces only: big cut-outs slide in from the sides and face each other (photos only). */ faceOff?: boolean; /** Red digital clock racing down from N:00:00 under the title ("IN JUST 24 HOURS"). */ countdown?: number}
    | {type: 'stat'; from: number; to: number; label: string; sub?: string; dur?: number}
    | {type: 'banner'; text: string; sub?: string}
    | {type: 'interstitial'; lines: string[]}
    | {type: 'recap'; cards: HeadlineCardData[]}
  );

export type Highlight = {start: number; end: number; chars?: number};

export type HeadlineCardData = {
  outlet: string;
  date: string;
  text: string; // exact published headline
  /** statement: official quote (ministry, Kremlin, White House) shown in quotation marks. */
  variant?: 'white' | 'dark' | 'statement';
  highlight?: Highlight;
  at?: number; // defaults to story start (used for stacked reaction cards)
  /** Counter-claim: the other side's denial, shown dimmed with a tag. */
  counter?: boolean;
};

export type MediaItem = {
  from: number;
  to: number;
  label: string; // what is shown, e.g. "ZELENSKY AT DOWNING STREET"
  tag: string; // REPORT / FILE / POOL / TODAY / ARCHIVE / SOCIAL MEDIA VIDEO
} & (
  | {kind: 'image'; src: string}
  | {kind: 'video'; src: string; startFrom?: number; vertical?: boolean; muted?: boolean}
  | {kind: 'person'; src: string; name: string; role: string}
);

export type Story = {
  id: string;
  start: number;
  end: number;
  headline: HeadlineCardData;
  reaction?: HeadlineCardData;
  media?: MediaItem[];
};

export type Episode = {
  title: string;
  date: string; // shown in the opener, e.g. "11 DEC 2026"
  duration: number; // seconds
  audio?: string; // file in public/, Jay narration
  /** Seconds of silence prepended to `audio`: every other time in the episode is on the voice clock, so it is shifted by this much. */
  audioDelay?: number;
  reviewCut?: boolean; // true when there is no final voice
  words: Word[];
  openerEnd: number; // seconds, <= 2.5
  openerPins: LonLat[];
  outroStart: number;
  camera: CameraKey[];
  markers: Marker[];
  overlays?: Overlay[];
  /** Replace the standard opener title (e.g. when a hookTitle overlay opens the episode). */
  hideOpenerTitle?: boolean;
  stories: Story[];
};
