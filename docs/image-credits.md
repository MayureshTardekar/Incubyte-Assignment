# Image Credits & Asset Pipeline

All editorial banners, venue scenes, and category posters shipped in `apps/web/public/images/` are self-hosted local assets served under the same origin (`img-src 'self' data:`) so zero external image requests can break or leak user metadata.

## Source Assets & Provenance

Every photographic asset was bespoke-composed for this showcase using Google Nano Banana / editorial photography prompts (architectural interiors, silhouetted crowds, spotlights, and instruments without close-up faces or synthetic signage) and resized/compressed via Python Pillow (`Lanczos` downsampling, EXIF orientation normalization, progressive JPEG + WebP `method=6`).

| Asset Key | Target Use | Responsive Widths | Focal Point (`object-position`) | Notes |
| --- | --- | --- | --- | --- |
| `hero` | Landing hero amphitheatre & dusk lighting | `1600w`, `800w` WebP + `1600w` JPG | `50% 42%` | Warm dusk amphitheatre balcony perspective |
| `auth` | Login / Register side foyer panel | `1200w`, `600w` WebP + `1200w` JPG | `55% 45%` | Travertine limestone arches & velvet auditorium curtain |
| `concert` | `concert` category & `NEON-2026` | `800w`, `400w` WebP + `800w` JPG | `50% 44%` | Arena truss stage lights & back-lit crowd silhouettes |
| `music` | `music` category & `JAZZ-01` | `800w`, `400w` WebP + `800w` JPG | `36% 24%` | Saxophonist under terrace string lights (left-subject focal crop) |
| `sunset` | `SUNSET-04` outdoor acoustic sessions | `800w`, `400w` WebP + `800w` JPG | `50% 58%` | Coastal courtyard stage, acoustic guitar & twilight horizon |
| `conference` | `conference` category & `REACT-IND` | `800w`, `400w` WebP + `800w` JPG | `46% 52%` | Minimal auditorium stage & lectern |
| `founders` | `FOUNDERS-01` fireside talks | `800w`, `400w` WebP + `800w` JPG | `50% 56%` | Walnut-slat hall & cognac lounge armchairs under amber beams |
| `comedy` | `comedy` category & `COMEDY-UNF` | `800w`, `400w` WebP + `800w` JPG | `50% 44%` | Exposed brick cellar stage, wooden stool & vintage mic |
| `sports` | `sports` category & `MI-VS-CSK` | `800w`, `400w` WebP + `800w` JPG | `50% 58%` | Floodlit night stadium bowl |
| `theatre` | `theatre` category & `HAMLET-MOD` | `800w`, `400w` WebP + `800w` JPG | `50% 56%` | Crimson velvet curtains & timber proscenium spotlight |
| `og-cover` | OpenGraph / Twitter preview card | `1200x630` JPG | `50% 50%` | Derived from `hero` editorial asset |
