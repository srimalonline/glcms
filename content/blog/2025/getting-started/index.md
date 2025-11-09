---
title: "Getting Started with GLCMS"
description: "Learn how to set up and use GLCMS for your project"
author: ""
published: true
tags: ["tutorial", "getting-started"]
featuredImage: ""
createdAt: "2025-01-09T10:00:00Z"
updatedAt: "2025-01-09T10:00:00Z"
---

# Getting Started with GLCMS

GLCMS is a lightweight, Git-based headless CMS perfect for small-scale content systems.

## Key Features

- 📝 Markdown-driven content
- 🔧 Schema-based validation
- ⚡ GraphQL endpoints
- 🚀 Fast rebuilds (< 1 second)
- 📁 Folder-based organization with co-located assets

## Content Structure

Each content item gets its own folder:

```
content/
├── blog/
│   └── 2025/          # Year folder (optional)
│       └── getting-started/
│           ├── index.md
│           ├── image.png
│           └── data.json
└── portfolio/
    └── my-project/
        ├── index.md
        └── assets/
```

## Creating Content

Use the CLI:

```bash
npx glcms create blog my-first-post
npx glcms create portfolio awesome-project
```

Edit existing content:

```bash
npx glcms update getting-started
```

## Next Steps

1. Review the schema in `content/schema/`
2. Create new content with CLI
3. Add assets in the content folder
4. Query via GraphQL
