# GLCMS - Git-based, Markdown-driven Headless CMS

A lightweight, Git-based headless CMS perfect for small-scale content systems like portfolios and blogs. Define content types with simple JSON schemas, write content in Markdown, and query everything via GraphQL.

## Features

- 📝 **Markdown-driven** - Write content in Markdown with YAML frontmatter
- 🔧 **Schema-based** - Define content types with simple JSON schema files
- ⚡ **Fast rebuilds** - Rebuild entire content in seconds (100-200 items)
- 🚀 **GraphQL API** - Query all content via GraphQL endpoints
- 📦 **No database** - Everything is version controlled in Git
- 🎯 **CLI tools** - Create, edit, and generate content with simple commands
- 🤖 **AI-powered bulk generation** - Generate dozens of content items from a simple prompt
- 🔀 **Folder-based assets** - Keep assets alongside content in the same folder

## Project Structure

Each content item lives in its own folder with co-located assets:

```
content/
├── schema/                          # Content type definitions
│   ├── blog.json
│   └── portfolio.json
├── blog/
│   └── 2025/                        # Optional year nesting
│       ├── getting-started/
│       │   ├── index.md
│       │   ├── image.png
│       │   └── data.json
│       └── another-post/
│           └── index.md
└── portfolio/
    ├── ecommerce-platform/
    │   ├── index.md
    │   ├── screenshot.png
    │   └── demo-video.mp4
    └── saas-dashboard/
        └── index.md
```

**Benefits of this structure:**
- Assets stay with their content
- Easy to manage and organize
- Version control everything together
- Optional year-based organization for blogs

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Create schemas

Define your content types in `content/schema/`:

```json
{
  "name": "blog",
  "displayName": "Blog Post",
  "fields": [
    {
      "name": "title",
      "type": "string",
      "required": true
    },
    {
      "name": "description",
      "type": "string",
      "required": true
    },
    {
      "name": "published",
      "type": "boolean",
      "default": false
    },
    {
      "name": "tags",
      "type": "array"
    }
  ]
}
```

### 3. Create content

Use the CLI to create and open content:

```bash
# Create new blog post (opens in VS Code)
npx glcms create blog my-first-post

# Create new portfolio item
npx glcms create portfolio awesome-project

# Edit existing content
npx glcms update my-first-post
```

This creates a folder structure:
```
content/blog/2025/my-first-post/
├── index.md         # Your markdown content
├── image.png        # Add assets here
└── data.json        # Any supporting files
```

The `index.md` is pre-populated with all schema fields set to their defaults.

### 4. Generate bulk content with AI (optional)

No API keys needed! The generator uses CLI tools you already have installed.

```bash
# Generate 10 blog posts with one command
npx glcms generate blog "10 web development tutorials for beginners" 10

# Generate portfolio projects
npx glcms generate portfolio "SaaS and startup projects I've built" 5
```

Requires Claude Code or Cline to be installed for real AI generation.

### 5. Start the server

```bash
npm run dev
```

Server starts at `http://localhost:4000`

## AI Content Generation

The `generate` command uses installed CLI AI tools (Claude Code, Cline, etc.) to create high-quality, schema-compliant content in bulk. **No API keys or configuration needed!**

### How it works:

1. **Simple prompt** → Your installed AI tool generates content
2. **Auto-detection** → Finds Claude Code, Cline, or other CLI tools
3. **Schema-aware** → All fields validated against your content schema
4. **Auto-structured** → Creates proper folder structure automatically
5. **Ready to publish** → All items immediately queryable via GraphQL

### Example workflow:

```bash
# Generate 20 blog posts
npx glcms generate blog "comprehensive guide to JavaScript async/await with examples" 20

# Server rebuilds automatically
npm run build

# All 20 posts are now available via GraphQL
```

### What gets generated:

Each item includes:
- All required schema fields pre-filled
- Diverse, realistic content (no duplicates)
- Proper markdown formatting
- Correct timestamps
- Follows your content structure exactly

### Supported tools:

The generator auto-detects and uses:
- **Claude Code** - Official Claude CLI
- **Cline** - VS Code AI assistant
- **Mock mode** - Falls back to sample data if no tools detected

Just have one of these tools installed and the generator works instantly!

## GraphQL API

Once running, visit `http://localhost:4000/graphql` to explore the API.

### Example Queries

**Get all blog posts:**
```graphql
query {
  content(type: "blog") {
    metadata {
      id
      slug
      createdAt
      updatedAt
    }
    frontmatter
    content
  }
}
```

**Get a single item:**
```graphql
query {
  contentById(id: "blog--my-first-post") {
    metadata {
      slug
      title
    }
    frontmatter
  }
}
```

**Get all content types:**
```graphql
query {
  contentTypes
}
```

**Get schemas:**
```graphql
query {
  schemas {
    name
    displayName
    fields {
      name
      type
      required
    }
  }
}
```

**Trigger a rebuild:**
```graphql
mutation {
  rebuild {
    success
    timestamp
    itemsProcessed
    errors
  }
}
```

## Endpoints

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/graphql` | POST | GraphQL endpoint |
| `/health` | GET | Health check |
| `/rebuild` | POST | Trigger rebuild (for CI/CD) |

## Content Types Schema

### Supported Field Types

- `string` - Text field
- `number` - Numeric field
- `boolean` - True/false field
- `date` - ISO date field
- `array` - Array of items
- `object` - Nested object

### Field Properties

```json
{
  "name": "fieldName",          // Required
  "type": "string",              // Required
  "required": true,              // Optional
  "description": "...",          // Optional
  "default": "value"             // Optional
}
```

## CLI Commands

### Create new content

```bash
npx glcms create <type> <slug>
```

Creates a new content item with all schema fields pre-filled.

Examples:
```bash
npx glcms create blog my-first-post
npx glcms create portfolio awesome-project
```

The file opens automatically in VS Code (if installed).

### Edit existing content

```bash
npx glcms update <slug>
```

Finds and opens existing content for editing.

Examples:
```bash
npx glcms update my-first-post
npx glcms update awesome-project
```

### Generate bulk content with AI

```bash
npx glcms generate <type> <prompt> [count]
```

Generate multiple content items from a natural language prompt using your installed CLI AI tools. Perfect for quickly populating your site with diverse, high-quality content.

Examples:
```bash
# Generate 5 blog posts
npx glcms generate blog "5 tips for TypeScript beginners" 5

# Generate 3 portfolio projects
npx glcms generate portfolio "machine learning projects" 3

# Generate default 3 items
npx glcms generate blog "getting started guides"
```

**Supported AI Tools (auto-detected):**
- **Claude Code** - Official Claude CLI tool
- **Cline** - VS Code extension for AI-powered development
- Any other tool you have installed

The generator automatically detects which tool is available and uses it.

**Features:**
- ✨ No API keys needed - uses available CLI tools
- 🎯 Respects your content schema automatically
- 🔄 Generates diverse, realistic content
- 📋 Pre-fills all required fields
- 📁 Creates proper folder structure
- 🚀 Ready to publish immediately

**Fallback:**
If no AI tools are detected, uses mock data for testing and demonstration.

## CI/CD Integration

### GitHub Actions Example

```yaml
name: Rebuild GLCMS

on:
  push:
    branches: [main]
    paths:
      - 'content/**'

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Setup Node
        uses: actions/setup-node@v3
        with:
          node-version: 18

      - name: Install
        run: npm install

      - name: Build CMS
        run: npm run build

      - name: Deploy
        run: npm run start
```

## Folder Structure

```
glcms/
├── src/
│   ├── cli/
│   │   ├── index.ts           # CLI entry point
│   │   └── scaffolder.ts      # Content scaffolder
│   ├── core/
│   │   ├── ContentBuilder.ts  # Main build orchestrator
│   │   ├── ContentParser.ts   # Markdown parser
│   │   └── SchemaManager.ts   # Schema validation
│   ├── graphql/
│   │   ├── schema.ts          # GraphQL schema definition
│   │   └── resolvers.ts       # GraphQL resolvers
│   ├── server/
│   │   ├── index.ts           # Express server setup
│   │   ├── cli.ts             # Server CLI
│   │   └── webhooks.ts        # Webhook handlers
│   ├── types.ts               # TypeScript interfaces
│   └── index.ts               # Main exports
├── content/
│   ├── schema/                # Content type schemas
│   ├── blog/                  # Blog posts
│   ├── portfolio/             # Portfolio items
│   └── assets/                # Static assets
├── package.json
├── tsconfig.json
└── README.md
```

## Development

```bash
# Build TypeScript
npm run build

# Development server (with auto-reload)
npm run dev

# Production server
npm run start
```

## Performance

- Initial build: < 500ms
- Incremental rebuild: < 200ms
- GraphQL query: < 50ms
- Suitable for 100-200 content items

## License

MIT

## Contributing

Feel free to submit issues and pull requests!
