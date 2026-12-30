# Ethnos Atlas

Explore the peoples, lineages, and nations of Scripture.

Mobile-first, dependency-free biblical reference PWA. Initial edition: searchable starter profiles, interactive textual genealogy, schematic geographic locator, reference index, comparison, bookmarks, guided tour, responsive layout, and system/light/dark themes.

## Run
Serve this directory using `python3 -m http.server 8080` and open http://localhost:8080. Run `npm test` with Node 20+; no packages are required. HTTPS (or localhost) enables the service worker and installation. No account or paid API is required. External references need internet access.

## GitHub Pages
After merging, configure Settings → Pages → Build and deployment → Deploy from a branch → main / (root). The app uses relative paths and hash routes for project-site compatibility.

## Scope
Version 0.1.0 is a foundation, not a complete Bible concordance or a historically validated atlas. Schematic markers are approximate, and modern regional comparisons without independent sources are labeled provisional. The genealogy is a selected textual register, not genetic ancestry. See [research methodology](docs/RESEARCH_METHODOLOGY.md).

## License
Source code: PolyForm Noncommercial 1.0.0, see LICENSE. Original authored reference content: CC BY-NC 4.0, see CONTENT_LICENSE.md. Third-party material retains its own terms; see THIRD_PARTY_NOTICES.md.
