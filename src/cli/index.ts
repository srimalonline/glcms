#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { ContentScaffolder } from './scaffolder';
import { ContentGenerator } from './generator';

const args = process.argv.slice(2);
const command = args[0];
const contentType = args[1];
const slug = args[2];
const count = args[3] ? parseInt(args[3], 10) : 3;

// Check if content type should use year folders (configurable in schema)
function shouldUseYearFolder(contentType: string): boolean {
  const schemaPath = path.join('content/schema', `${contentType}.json`);
  if (fs.existsSync(schemaPath)) {
    try {
      const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf-8'));
      return schema.useYearFolder === true;
    } catch {
      return false;
    }
  }
  return false;
}

// Open file in editor (cross-platform)
function openInEditor(filePath: string): void {
  const { execSync } = require('child_process');

  try {
    if (process.platform === 'win32') {
      execSync(`code "${filePath}"`, { stdio: 'inherit' });
    } else if (process.platform === 'darwin') {
      execSync(`open -a "Visual Studio Code" "${filePath}"`, { stdio: 'inherit' });
    } else {
      execSync(`code "${filePath}"`, { stdio: 'inherit' });
    }
  } catch (error) {
    console.log(`📁 Created at: ${filePath}`);
    console.log('⚠️  Could not auto-open editor. Please open manually.');
  }
}

async function main() {
  try {
    if (command === 'create' && contentType && slug) {
      const scaffolder = new ContentScaffolder();
      const useYear = shouldUseYearFolder(contentType);

      const contentPath = scaffolder.createContent(contentType, slug, useYear);
      const indexPath = path.join(contentPath, 'index.md');

      console.log(`\n✅ Created new ${contentType}: ${slug}`);
      console.log(`📁 Location: ${contentPath}`);

      // Try to open in editor
      openInEditor(indexPath);
    } else if (command === 'update' && slug) {
      // Find and open the content file
      const contentDir = 'content';
      const found = findContent(contentDir, slug);

      if (found) {
        console.log(`\n✏️  Opening: ${found.slug}`);
        openInEditor(found.indexPath);
      } else {
        console.error(`❌ Content not found: ${slug}`);
        process.exit(1);
      }
    } else if (command === 'generate' && contentType) {
      // Generate bulk content from prompt
      const prompt = args.slice(2).join(' ');

      if (!prompt) {
        console.error('❌ Prompt required: glcms generate <type> <prompt> [count]');
        process.exit(1);
      }

      const generator = new ContentGenerator();
      const paths = await generator.generateFromPrompt(contentType, prompt, count);

      console.log(`\n✅ Generated ${paths.length} content items`);
      console.log(`📁 Locations:`);
      paths.forEach((p) => console.log(`  - ${p}`));
    } else {
      showHelp();
    }
  } catch (error) {
    console.error('❌ Error:', error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

function findContent(
  dir: string,
  slug: string,
  basePath: string = ''
): { slug: string; indexPath: string } | null {
  if (!fs.existsSync(dir)) {
    return null;
  }

  const entries = fs.readdirSync(dir);

  for (const entry of entries) {
    const fullPath = path.join(dir, entry);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      const indexPath = path.join(fullPath, 'index.md');

      // Check if this is the folder we're looking for
      if (fs.existsSync(indexPath)) {
        const currentSlug = basePath ? `${basePath}/${entry}` : entry;
        if (currentSlug.includes(slug) || currentSlug.endsWith(slug)) {
          return { slug: currentSlug, indexPath };
        }
      }

      // Recursively search subdirectories
      const newBasePath = basePath ? `${basePath}/${entry}` : entry;
      const result = findContent(fullPath, slug, newBasePath);
      if (result) {
        return result;
      }
    }
  }

  return null;
}

function showHelp(): void {
  console.log(`
╔════════════════════════════════════════╗
║         GLCMS CLI - Content Manager    ║
╚════════════════════════════════════════╝

COMMANDS:

  glcms create <type> <slug>
    Create new content and open in editor

    Example:
      glcms create blog my-first-post
      glcms create portfolio awesome-project

  glcms update <slug>
    Find and open existing content in editor

    Example:
      glcms update my-first-post
      glcms update awesome-project

  glcms generate <type> <prompt> [count]
    Generate bulk content using AI

    Example:
      glcms generate blog "5 SEO tips for beginners" 5
      glcms generate portfolio "SaaS projects" 3

NOTES:
  - Content is stored in folders: content/[type]/[slug]/index.md
  - For types with year folder enabled: content/[type]/[year]/[slug]/index.md
  - Assets can be placed in the same folder as index.md
  - Requires VS Code to be installed for auto-open feature
  - Generate command uses Claude API if ANTHROPIC_API_KEY is set
  `);
}

main();
