import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { ParsedContent, ContentMetadata, ContentCollection } from '../types';
import { SchemaManager } from './SchemaManager';

/**
 * Parses markdown files with frontmatter and validates against schemas
 */
export class ContentParser {
  private contentDir: string;
  private schemaManager: SchemaManager;

  constructor(contentDir: string = 'content', schemaManager: SchemaManager) {
    this.contentDir = contentDir;
    this.schemaManager = schemaManager;
  }

  /**
   * Parse all content from the content directory
   * New structure supports:
   * - content/[type]/[slug]/index.md (simple)
   * - content/[type]/[year]/[slug]/index.md (with year nesting)
   */
  parseAll(): ContentCollection {
    const collection: ContentCollection = {};

    if (!fs.existsSync(this.contentDir)) {
      return collection;
    }

    const contentTypeDirs = fs.readdirSync(this.contentDir);

    contentTypeDirs.forEach((contentType) => {
      const contentTypePath = path.join(this.contentDir, contentType);
      const stat = fs.statSync(contentTypePath);

      // Skip if not a directory (like schema folder)
      if (!stat.isDirectory() || contentType === 'schema') {
        return;
      }

      const items: ParsedContent[] = [];
      this.scanContentDirectory(contentTypePath, contentType, items);

      if (items.length > 0) {
        collection[contentType] = items;
      }
    });

    return collection;
  }

  /**
   * Recursively scan for content folders with index.md
   */
  private scanContentDirectory(
    dir: string,
    contentType: string,
    items: ParsedContent[],
    basePath: string = ''
  ): void {
    const entries = fs.readdirSync(dir);

    entries.forEach((entry) => {
      const fullPath = path.join(dir, entry);
      const stat = fs.statSync(fullPath);

      if (stat.isDirectory()) {
        const indexPath = path.join(fullPath, 'index.md');

        // Check if this folder contains index.md
        if (fs.existsSync(indexPath)) {
          try {
            const slug = basePath ? `${basePath}/${entry}` : entry;
            const parsed = this.parseFile(indexPath, contentType, slug, fullPath);
            if (parsed) {
              items.push(parsed);
            }
          } catch (error) {
            console.error(`Failed to parse ${contentType}/${entry}:`, error);
          }
        } else {
          // Recursively scan subdirectories
          const newBasePath = basePath ? `${basePath}/${entry}` : entry;
          this.scanContentDirectory(fullPath, contentType, items, newBasePath);
        }
      }
    });
  }

  /**
   * Parse a single markdown file
   */
  private parseFile(filePath: string, contentType: string, slug: string, contentDir: string): ParsedContent | null {
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    const { data, content } = matter(fileContent);

    // Validate frontmatter against schema
    const validation = this.schemaManager.validateContent(contentType, data);
    if (!validation.valid) {
      console.warn(`Validation errors in ${filePath}:`, validation.errors);
    }

    const metadata: ContentMetadata = {
      id: `${contentType}--${slug}`,
      contentType,
      slug,
      createdAt: this.getFileCreatedTime(filePath),
      updatedAt: this.getFileModifiedTime(filePath),
      filePath: path.relative(this.contentDir, filePath),
      contentDir: path.relative(this.contentDir, contentDir),
    };

    return {
      metadata,
      frontmatter: data,
      content,
    };
  }

  /**
   * Parse a single file by path
   */
  parseByPath(filePath: string): ParsedContent | null {
    const relative = path.relative(this.contentDir, filePath);
    const parts = relative.split(path.sep);

    if (parts.length < 2) {
      return null;
    }

    const contentType = parts[0];
    const contentDir = path.dirname(filePath);
    const slug = path.basename(contentDir);

    return this.parseFile(filePath, contentType, slug, contentDir);
  }

  /**
   * Get file creation time (fallback to modified time if created time not available)
   */
  private getFileCreatedTime(filePath: string): Date {
    const stat = fs.statSync(filePath);
    // Note: birthtime is not reliable on all systems
    return stat.birthtime || stat.mtime;
  }

  /**
   * Get file modification time
   */
  private getFileModifiedTime(filePath: string): Date {
    const stat = fs.statSync(filePath);
    return stat.mtime;
  }
}
