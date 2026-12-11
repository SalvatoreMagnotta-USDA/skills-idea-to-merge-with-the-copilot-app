# Idea to Merge with the Copilot App

<img src="https://octodex.github.com/images/Professortocat_v2.png" align="right" height="200px" />

Hey SalvatoreMagnotta-USDA!

Mona here. I'm done preparing your exercise. Hope you enjoy! 💚

Remember, it's self-paced so feel free to take a break! ☕️

[![](https://img.shields.io/badge/Go%20to%20Exercise-%E2%86%92-1f883d?style=for-the-badge&logo=github&labelColor=197935)](https://github.com/SalvatoreMagnotta-USDA/skills-idea-to-merge-with-the-copilot-app/issues/1)

## Bookmark manager

Save an HTTP or HTTPS website URL, with or without its scheme. Each bookmark
displays its normalized original URL and a locally generated base62 slug, separated
by ` :: `. Slugs identify local bookmarks; they are not public redirect links.
Use **Copy slug** to copy one, or **Clear all** to remove saved bookmarks after confirmation.

Bookmarks stay in this browser under the `mona-bookmarks` localStorage key.
Invalid stored entries are ignored with a visible warning. Storage errors leave
the URL in the form so it can be retried. All browser API access runs inside the
component's client-side script, not during Astro's static build.

Use Node.js 22.23.4 or newer. Install dependencies with `npm ci`, run the
browser-free unit tests with `npm test`, and build the static site with
`npm run build`.

