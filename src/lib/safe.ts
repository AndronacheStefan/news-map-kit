/**
 * TikTok / Reels / Shorts safe zone for a 1080 x 1920 frame.
 *
 * The apps draw their own UI over the video: tabs and search at the top, the like / comment / share
 * column on the right, and the account name, description and music line at the bottom. Tall phones
 * also scale the video to fill the screen and crop a little from each side. Anything the viewer must
 * read (cards, captions, titles, faces, labels) stays inside SAFE; the map itself may run under the UI.
 */
export const SAFE = {
  top: 160,
  bottom: 1490,
  left: 90,
  right: 930,
} as const;

export const SAFE_W = SAFE.right - SAFE.left;

/** Keep a label that starts at x and is w px wide inside the safe columns (returns the corrected x). */
export const clampX = (x: number, w: number) => Math.max(SAFE.left, Math.min(SAFE.right - w, x));
