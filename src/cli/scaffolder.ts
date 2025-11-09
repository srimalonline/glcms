import fs from 'fs';
import path from 'path';
import { SchemaManager } from '../core/SchemaManager';

/**
 * Content scaffolder for generating new content files
 * Creates folder structure: content/[type]/[slug]/index.md
 * Or with year: content/[type]/[year]/[slug]/index.md
 */
export class ContentScaffolder {
  private schemaManager: SchemaManager;
  private contentDir: string;

  constructor(contentDir: string = 'content', schemaDir: string = 'content/schema') {
    this.contentDir = contentDir;
    this.schemaManager = new SchemaManager(schemaDir);
  }

  /**
   * Create new content with folder structure
   */
  createContent(contentType: string, slug: string, useYearFolder: boolean = false): string {
    const schema = this.schemaManager.getSchema(contentType);
    if (!schema) {
      throw new Error(`Schema not found for content type: ${contentType}`);
    }

    // Build path
    let contentPath: string;
    if (useYearFolder) {
      const year = new Date().getFullYear();
      contentPath = path.join(this.contentDir, contentType, String(year), slug);
    } else {
      contentPath = path.join(this.contentDir, contentType, slug);
    }

    // Create directory
    fs.mkdirSync(contentPath, { recursive: true });

    // Generate frontmatter with all required fields pre-filled
    const frontmatter = this.generateFrontmatter(schema);

    // Write index.md
    const indexPath = path.join(contentPath, 'index.md');
    const content = `---\n${frontmatter}\n---\n\n# ${slug}\n\nYour content goes here.\n`;
    fs.writeFileSync(indexPath, content, 'utf-8');

    return contentPath;
  }

  /**
   * Generate frontmatter with all fields from schema
   */
  private generateFrontmatter(schema: any): string {
    const frontmatterObj: Record<string, any> = {};
    const now = new Date().toISOString();

    schema.fields.forEach((field: any) => {
      let value: any;

      // Use default if specified
      if (field.default !== undefined) {
        value = field.default;
      } else {
        // Generate appropriate default based on type
        switch (field.type) {
          case 'string':
            value = '';
            break;
          case 'number':
            value = 0;
            break;
          case 'boolean':
            value = false;
            break;
          case 'date':
            value = now;
            break;
          case 'array':
            value = [];
            break;
          case 'object':
            value = {};
            break;
          default:
            value = '';
        }
      }

      frontmatterObj[field.name] = value;
    });

    // Convert to YAML format
    return Object.entries(frontmatterObj)
      .map(([key, value]) => {
        if (typeof value === 'string') {
          return `${key}: "${value}"`;
        } else if (Array.isArray(value)) {
          return `${key}: []`;
        } else if (typeof value === 'object' && value !== null) {
          return `${key}: {}`;
        }
        return `${key}: ${value}`;
      })
      .join('\n');
  }
}
