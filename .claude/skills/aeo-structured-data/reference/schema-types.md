# Schema types for this site

Every example is one node in the page's `@graph`. `https://example.com` stands for `Astro.site`. Names and URLs come from `src/consts.ts` and frontmatter; the values here are placeholders. Leave out any property that has no real value.

"Must" means our tests require it. "Should" means add it when the data exists.

## WebSite (every page)

```json
{
  "@type": "WebSite",
  "@id": "https://example.com/#website",
  "url": "https://example.com/",
  "name": "Site name",
  "description": "One sentence on what the site is.",
  "inLanguage": "en",
  "publisher": { "@id": "https://example.com/#person" }
}
```

Must: `@id`, `url`, `name`. Do not add a `SearchAction`; the site has no search.

## Person (every page; full form on home and about)

```json
{
  "@type": "Person",
  "@id": "https://example.com/#person",
  "name": "Full Name",
  "alternateName": ["Other spelling", "Short name"],
  "url": "https://example.com/about/",
  "image": {
    "@type": "ImageObject",
    "@id": "https://example.com/#person-image",
    "url": "https://example.com/_astro/portrait.hash.jpg",
    "width": 800,
    "height": 800
  },
  "jobTitle": "Front-end engineer",
  "description": "Two sentences that match the visible bio.",
  "sameAs": [
    "https://www.linkedin.com/in/example",
    "https://github.com/example",
    "https://x.com/example"
  ],
  "knowsAbout": ["Web accessibility", "Astro", "TypeScript", "Web performance"],
  "hasCredential": [
    {
      "@type": "EducationalOccupationalCredential",
      "name": "Name of the certificate",
      "credentialCategory": "certificate",
      "recognizedBy": { "@type": "Organization", "name": "Issuer" },
      "url": "https://issuer.example/verify/123",
      "dateCreated": "2025-03-01"
    }
  ],
  "alumniOf": { "@type": "CollegeOrUniversity", "name": "School" },
  "worksFor": { "@type": "Organization", "name": "Employer", "url": "https://employer.example/" }
}
```

Must: `@id`, `name`, `url`. Should: `sameAs`, `image`, `jobTitle`, `knowsAbout`.

- On pages other than home and about, emit the short form: `@type`, `@id`, `name`, `url`.
- `alternateName` holds real other spellings of the name. It helps engines join the profiles.
- `sameAs` lists only profiles the author controls. They should link back to the site.
- `knowsAbout` lists topics the site really covers. Keep it under about ten.
- `hasCredential` lists only credentials shown on the about page, each with the issuer and, where one exists, the public verification URL.

## ProfilePage (about)

```json
{
  "@type": "ProfilePage",
  "@id": "https://example.com/about/#webpage",
  "url": "https://example.com/about/",
  "name": "About Full Name",
  "isPartOf": { "@id": "https://example.com/#website" },
  "mainEntity": { "@id": "https://example.com/#person" },
  "breadcrumb": { "@id": "https://example.com/about/#breadcrumb" },
  "dateCreated": "2026-12-01",
  "dateModified": "2026-12-20"
}
```

Must: `mainEntity`. The home page may be a plain `WebPage` with `about` pointing at the person.

## WebPage (pages with no more specific type)

```json
{
  "@type": "WebPage",
  "@id": "https://example.com/projects/#webpage",
  "url": "https://example.com/projects/",
  "name": "Projects",
  "description": "Same text as the meta description.",
  "isPartOf": { "@id": "https://example.com/#website" },
  "breadcrumb": { "@id": "https://example.com/projects/#breadcrumb" },
  "inLanguage": "en"
}
```

## Blog (blog index)

```json
{
  "@type": "Blog",
  "@id": "https://example.com/blog/#blog",
  "url": "https://example.com/blog/",
  "name": "Blog name",
  "description": "What the blog covers.",
  "inLanguage": "en",
  "author": { "@id": "https://example.com/#person" },
  "publisher": { "@id": "https://example.com/#person" }
}
```

On a post page, refer to it by id only.

## BlogPosting (each post)

```json
{
  "@type": "BlogPosting",
  "@id": "https://example.com/blog/post-id/#article",
  "mainEntityOfPage": { "@id": "https://example.com/blog/post-id/#webpage" },
  "isPartOf": { "@id": "https://example.com/blog/#blog" },
  "headline": "Same text as the h1",
  "description": "Same text as the meta description.",
  "abstract": "The summary block, as plain text.",
  "datePublished": "2026-11-02",
  "dateModified": "2026-12-18",
  "author": { "@id": "https://example.com/#person" },
  "publisher": { "@id": "https://example.com/#person" },
  "image": {
    "@type": "ImageObject",
    "url": "https://example.com/_astro/cover.hash.jpg",
    "width": 1200,
    "height": 630
  },
  "articleSection": "Category name",
  "keywords": ["tag one", "tag two"],
  "wordCount": 1240,
  "inLanguage": "en",
  "about": { "@id": "https://example.com/projects/#project-id" }
}
```

Must: `headline`, `datePublished`, `author`, `mainEntityOfPage`, and `image` when the post has a cover. Should: `dateModified` (only when updated), `abstract`, `articleSection`, `keywords`.

- `headline` is the title, without the site name.
- `image` is the built file URL of the cover, at least 1200 px wide. A post with no cover has no `image`: the schema must not name a picture the page does not show. Such a post cannot get an image-rich result, so give a post a cover when that matters.
- `articleSection` is the one category. `keywords` are the tags.
- `about` links a post to the project it describes. Leave it out for other posts.
- The post page also holds a `WebPage` node with the id used in `mainEntityOfPage`.

## BreadcrumbList (every page below home)

```json
{
  "@type": "BreadcrumbList",
  "@id": "https://example.com/blog/post-id/#breadcrumb",
  "itemListElement": [
    { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://example.com/" },
    { "@type": "ListItem", "position": 2, "name": "Blog", "item": "https://example.com/blog/" },
    { "@type": "ListItem", "position": 3, "name": "Post title" }
  ]
}
```

Positions start at 1 and have no gaps. The last item is the current page and may leave out `item`. The list matches the visible breadcrumb.

## CollectionPage (category and tag pages, projects index)

```json
{
  "@type": "CollectionPage",
  "@id": "https://example.com/blog/tag/accessibility/#webpage",
  "url": "https://example.com/blog/tag/accessibility/",
  "name": "Posts tagged accessibility",
  "isPartOf": { "@id": "https://example.com/#website" },
  "breadcrumb": { "@id": "https://example.com/blog/tag/accessibility/#breadcrumb" },
  "mainEntity": {
    "@type": "ItemList",
    "numberOfItems": 2,
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "url": "https://example.com/blog/first/", "name": "First post" },
      { "@type": "ListItem", "position": 2, "url": "https://example.com/blog/second/", "name": "Second post" }
    ]
  }
}
```

The list holds the items the page shows, in the same order.

## Projects

An open-source repository:

```json
{
  "@type": "SoftwareSourceCode",
  "@id": "https://example.com/projects/#project-id",
  "name": "Project name",
  "description": "What it does, in one sentence.",
  "url": "https://project.example/",
  "codeRepository": "https://github.com/example/project",
  "programmingLanguage": ["TypeScript", "CSS"],
  "author": { "@id": "https://example.com/#person" },
  "subjectOf": { "@id": "https://example.com/blog/post-about-it/#article" }
}
```

Client or agency work:

```json
{
  "@type": "CreativeWork",
  "@id": "https://example.com/projects/#client-project-id",
  "name": "Client name: kind of project",
  "description": "What was built and the author's role in it.",
  "contributor": { "@id": "https://example.com/#person" },
  "producer": { "@type": "Organization", "name": "Agency name" },
  "dateCreated": "2021",
  "subjectOf": { "@id": "https://example.com/blog/post-about-it/#article" }
}
```

- Use `contributor`, not `author` or `creator`, for work done as part of a team. Do not claim ownership of a client's product.
- Name a client only where the page names it. Add no `url` to a client site unless the page links to it.
- `subjectOf` links a project to the post about it; the post links back with `about`.

## FAQPage (only when the page shows questions and answers)

```json
{
  "@type": "FAQPage",
  "@id": "https://example.com/blog/post-id/#faq",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "The question, word for word as shown",
      "acceptedAnswer": { "@type": "Answer", "text": "The answer, as shown, in plain text." }
    }
  ]
}
```

Each question and answer is visible on the page with the same words. Google shows FAQ rich results rarely or not at all, so add this only because it describes the content.
