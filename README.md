# My Welcome Page

Matias Pirez's portfolio: a single page with his projects, a short introduction and contact links. It is plain HTML, CSS and JavaScript, with nothing to install or build.

Live at https://rodacorr.github.io/MyWelcomePage/

## View it

Double-click `index.html`.

## Add a project

Add an entry to the list in `projects.js`. The cards appear in the same order as the list.

```js
{
  id: "my-project",
  title: "My project",
  summary: "One sentence that says what it does.",
  technologies: ["Java", "MySQL"],
  featured: true,
  isPrivate: false,
  details: "One or two more sentences.",
  credit: "University team project",
  links: [{ label: "GitHub", url: "https://github.com/user/repository" }],
  image: "images/my-project.jpg",
  imageAlt: "What the image shows, for people who can't see it.",
},
```

- **Required:** `id`, `title`, `summary` and `technologies`. Each `id` must be unique, and it should never change, because saved likes use it.
- **Optional:** everything else. `featured` puts the card in the large section at the top, and `isPrivate` shows a "Private repository" label.
- **Images:** put them in `images/`, 1200x675 pixels and under 150 KB. Always write an `imageAlt` with an `image`. Without an image, the card shows its title in a panel.
- **Movement:** `imageMoving` is an optional second version of the image, with movement. It replaces `image` unless the visitor pauses it or prefers reduced motion, so both should look the same at the start.

This repository is public, and so is everything in it. Before adding a private project, check that its description and image show nothing that should stay private.

## Publish

GitHub Pages serves the root of the `main` branch. There is no build step: a push to `main` updates the site.
