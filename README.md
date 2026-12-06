# April Fresh Touch — V6 immersive redesign

This is a draft design proposal, not a client-ready release. The previous version is retained in Git history and as legacy-preview.html (with its original portfolio.js).

## Changes
- Dark editorial luxury identity, full-height 3D hero, transparent viewer stage, six beauty service groups, appointment simulation.
- True WebGL GLB camera controls via pinned Google model-viewer 4.4.0. The external Mint African Woman Head sample is a real 3D mesh (CC0), not a portrait transform. It is SHORT HAIR, not a finished salon-quality braided model. No hairstyle change is falsely shown; selected treatments feed booking only.
- BDS-inspired spherical gimbal with three spatial rails and photo panels distributed at different elevations/azimuths. Four unique inspiration images, repeated decoratively; no salon-work attribution. Original photos pending. Drag/tap/keyboard/auto-spin, accessible flat photo list, filters and modal.
- Visibility and reduced-motion handling, real model load/error state, no payments or customer data.

## Sources and blockers
Model: https://mint.gg/free-3d-models/african-woman-head (CC0; AI-generated, 18,808 triangles, one combined mesh, three textures). CDN GLB and viewer script are remote, runtime loading not verified. Source reference image links/credits appear in the gallery. Prior portrait is low-resolution generated inspiration only; not actual salon work. Do not present the demo as owner-approved until the custom braided, knotless, French curl and weave GLBs and approved salon photos are available and reviewed.

## Acceptance gate
JS syntax, catalogue and spatial-layout unit checks passed. Browser and physical phone checks, actual rendering and visual review, asset loading, consent, licence verification for commercial photo use, performance and live deployment remain outstanding. Do not merge or present to the owner until reviewed. No spending authorized or incurred.

## Custom asset integration
Obtain a web-optimized textured GLB per hairstyle (or shared head + separately textured interchangeable hair meshes); check identity consistency, hairline, material/texture realism, all 360 degrees, model scale and mobile load performance. Replace the sample model URL with locally hosted approved assets; wire treatment changes to verified asset mapping only. Do not substitute a CSS-rotated image for a real model.

## V7 — Multipage experience
Home now uses the photo sculpture and a compact service directory, without loading model-viewer. My Lookbook contains photo filters, two-look comparison, local saved looks, and the compact 3D reference viewer with front/side/back presets and immediate auto-rotate start. Services has its own directory and six separate category pages. Appointments and contact have their own pages, with preselected service URLs and demo-only booking. All navigation uses relative routes for GitHub Pages. No new paid assets, no customer data. Existing source and photos remain; real hairstyle GLBs and salon-approved photos are still pending. Browser/device validation remains required.

## V8 — Visible-hair 3D reference and service editorials
Replaces the short-haired head in My Lookbook with Mint's CC0 Realistic Young Black Woman GLB (1.5 MB, 19,550 triangles, 3 embedded textures, long straight black hair). Source: https://mint.gg/free-3d-models/realistic-young-black-woman. The camera is configured to frame the upper body based on model dimensions, while retaining the compact viewer, orbit and zoom. The asset is a generic full-body reference, not a bespoke salon model; visual framing and remote load require browser review. All six service pages now have individual editorial introductions, service-specific image galleries, treatment descriptions and an appointment handoff at the end. Nine new Wikimedia reference images with author and licence links, not salon work; verify image loads and likeness permissions prior to commercial presentation. Lookbook supports lashes and spa filters; home orbit is curated to eight images. No real bookings or paid services. Later: capture a consenting staff member from multiple angles for an approved custom model and obtain owner-approved salon portfolio photos.

## V9 — My Lookbook design lab
Creates editable hairstyle consultation briefs (base style, length, colour, texture, parting, volume, finish and notes), local saved designs, side-by-side preference comparison and session-local appointment handoff. No free-text URL parameters, accounts, or network transmission. Current long-hair GLB remains a fixed reference; custom choices deliberately do not claim to modify its mesh. True visual try-on remains a release blocker: use a common textured head/shoulders base with separately fitted hair meshes, verified scalp attachment, material groups, compatible geometry/LODs and asset provenance. Research candidates: MakeHuman system assets CC0 (https://static.makehumancommunity.org/assets/assetpacks.html), Code My Crown (https://github.com/dove-us/code-my-crown; confirm asset-specific redistribution terms before use). Do not treat whole-body GLB swaps as same-person hairstyle previews. Original salon images and physical device verification remain pending. No new paid generation or dependencies.
