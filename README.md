# OTV The Menu — Concept Preview

Big Cory / OTV Agency digital product storefront for solopreneurs and AI beginners.

## Current experience

One full-viewport wall is fixed behind the entire page. The wall paints automatically once in about eight seconds, then the finished 4K mural drifts gently in a seamless 18-second loop. Scrolling adds a small pan and a smooth pullback from 116% to 100%; scrolling up moves back in. Desktop plays muted inline HD video; touch/narrow screens use the existing bounded HD image-frame renderer with neighboring-frame blending, so iPhone Safari does not need to start a background video. Reduced motion and media errors use a static finished wall. The original 4K finishing master and existing HD exports remain preserved.

Four matching printed 7g packs: AI Kickstart, Offer Ready, Content Unlocked and Client Ready. The approved fronts and unified Product Facts backs retain their brush lettering, realistic foil and color accents. Each approved opening animation starts from its current front, progressively tears the top strip, releases aroma wisps and reveals resource cards. The lettering is integrated into the generated foil motion. Web versions are eight seconds, 1080 x 1440 at 24fps, H.264/AAC with progressive playback support.

Click/tap/Enter/Space opens a pack with its approved tear and air-release sound. Sound on/off preserves the visitor's choice across packs and replays. After opening, Flip to back turns the pouch over to its existing approved back in the same view; Back to front returns to the opened front. Read the label also shows the physical back photograph plus readable HTML Product Facts. Pause, replay, skip, native dialogs, Escape/focus restoration and still fallbacks are retained. Reduced motion skips the animation and uses an opened still. Whole Zip includes all four and 28 prompts.

The four pack names are approved. Final downloads and prices remain under development. Signup has no endpoint or storage and sends nothing; checkout is not connected.

## Local preview and hosting

Buildless HTML/CSS/JavaScript; no runtime dependency or installation. No package manager, configured lint or test suite. Use a byte-range-capable static server for local media seeking checks.

GitHub Pages serves main from the repository root. Relative assets; no custom domain.

https://otvagency.github.io/otv-the-menu/

## Media and production records

Fronts use names-v4 filenames, backs use back-unified-v6, and opening movies and opened stills use aroma-v7. Wall media is unchanged. Earlier assets remain preserved. Full-size PNG front/back art, approved source movies, generation records and publication checks are saved in the OTV Agency product folder.

Copyright 2026 On The Verge LLC. All rights reserved.

## Mobile presentation

The scroll instruction is removed. Pouch photographs use the existing website-only SVG silhouette on all screen sizes, removing the rectangular studio backdrop without changing the approved printed art. Natural edge shadows and diffuse strain-color glows add depth. Captions remain transparent. On mobile, product names, descriptions and actions are centered on compact translucent panels. Keyboard focus and opening/flip interactions remain. The mobile frame renderer loads at most three images concurrently and retains nearby decoded frames; WebP has a JPEG fallback. No new dependency or artwork generation.
