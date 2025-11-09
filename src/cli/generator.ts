import fs from 'fs';
import path from 'path';
import { SchemaManager } from '../core/SchemaManager';
import { ContentScaffolder } from './scaffolder';

/**
 * AI-powered content generator
 * Generates bulk content using prompts and AI APIs
 */
export class ContentGenerator {
  private schemaManager: SchemaManager;
  private scaffolder: ContentScaffolder;
  private contentDir: string;

  constructor(contentDir: string = 'content', schemaDir: string = 'content/schema') {
    this.contentDir = contentDir;
    this.schemaManager = new SchemaManager(schemaDir);
    this.scaffolder = new ContentScaffolder(contentDir, schemaDir);
  }

  /**
   * Generate multiple content items from a prompt
   * Example: "Generate 5 blog posts about TypeScript tips for beginners"
   */
  async generateFromPrompt(
    contentType: string,
    prompt: string,
    count: number = 3
  ): Promise<string[]> {
    const schema = this.schemaManager.getSchema(contentType);
    if (!schema) {
      throw new Error(`Schema not found for content type: ${contentType}`);
    }

    const createdPaths: string[] = [];

    // You would integrate with Claude API here
    console.log(`\n📝 Generating ${count} ${contentType} items...`);
    console.log(`Prompt: ${prompt}\n`);

    // For now, show how to structure the API call
    const items = await this.callAI(contentType, prompt, count, schema);

    for (const item of items) {
      const slug = this.slugify(item.title);
      const useYear = this.shouldUseYearFolder(contentType);

      // Create folder and write content
      let contentPath: string;
      if (useYear) {
        const year = new Date().getFullYear();
        contentPath = path.join(this.contentDir, contentType, String(year), slug);
      } else {
        contentPath = path.join(this.contentDir, contentType, slug);
      }

      fs.mkdirSync(contentPath, { recursive: true });

      // Build frontmatter
      const frontmatterObj = this.buildFrontmatter(schema, item);
      const frontmatterStr = this.objectToYaml(frontmatterObj);

      // Write index.md
      const indexPath = path.join(contentPath, 'index.md');
      const content = `---\n${frontmatterStr}\n---\n\n${item.content || ''}`;
      fs.writeFileSync(indexPath, content, 'utf-8');

      createdPaths.push(contentPath);
      console.log(`✅ Created: ${slug}`);
    }

    return createdPaths;
  }

  /**
   * Call AI using available CLI tools (Claude Code, Cline, etc.)
   */
  private async callAI(
    contentType: string,
    prompt: string,
    count: number,
    schema: any
  ): Promise<any[]> {
    const { execSync } = require('child_process');
    const aiPrompt = this.buildPrompt(contentType, prompt, count, schema);

    // Try different CLI tools in order of preference
    const tools = [
      {
        name: 'Claude Code',
        check: () => {
          try {
            execSync('which claude-code', { stdio: 'ignore' });
            return true;
          } catch {
            return false;
          }
        },
        run: (prompt: string) => {
          return execSync(`claude-code --prompt "${prompt}"`, { encoding: 'utf-8' });
        },
      },
      {
        name: 'Cline',
        check: () => {
          try {
            execSync('which cline', { stdio: 'ignore' });
            return true;
          } catch {
            return false;
          }
        },
        run: (prompt: string) => {
          return execSync(`cline "${prompt}"`, { encoding: 'utf-8' });
        },
      },
    ];

    // Find and use first available tool
    for (const tool of tools) {
      if (tool.check()) {
        try {
          console.log(`\n🤖 Using ${tool.name} to generate content...`);
          const response = tool.run(aiPrompt);

          // Parse JSON response
          try {
            return JSON.parse(response);
          } catch {
            console.error('Failed to parse response as JSON');
            return this.getMockData(contentType, count);
          }
        } catch (error) {
          console.warn(`⚠️  ${tool.name} generation failed, trying next tool...`);
          continue;
        }
      }
    }

    // No tools found, use mock data
    console.log(`\n⚠️  No AI tools detected. Install Claude Code or Cline for real generation.`);
    console.log(`Using mock data for demonstration...\n`);
    return this.getMockData(contentType, count);
  }

  /**
   * Build the prompt for Claude to generate content
   */
  private buildPrompt(contentType: string, prompt: string, count: number, schema: any): string {
    const fieldDescriptions = schema.fields.map((f: any) => `  - ${f.name} (${f.type}): ${f.description || ''}`).join('\n');

    return `Generate ${count} ${contentType} items for a CMS based on this request: "${prompt}"

Content type schema (${contentType}):
${fieldDescriptions}

Return ONLY a valid JSON array of objects with these exact fields. Example format:
[
  {
    "title": "...",
    "description": "...",
    "content": "# Title\\n\\nMarkdown content here...",
    ... other fields based on schema
  }
]

Important:
- Return valid JSON only, no markdown formatting
- Include all required fields from the schema
- Make content diverse and realistic
- Content should be substantial (at least 200 words)`;
  }

  /**
   * Mock data for testing without API key
   */
  private getMockData(contentType: string, count: number): any[] {
    const items: any[] = [];

    for (let i = 1; i <= count; i++) {
      if (contentType === 'blog') {
        items.push({
          title: `Blog Post ${i}: Getting Started with Web Development`,
          description: `Learn the basics of web development in this comprehensive guide`,
          author: 'AI Generated',
          published: true,
          tags: ['tutorial', 'web-dev', 'beginner'],
          content: `# Getting Started with Web Development\n\nThis is a comprehensive guide to help you start your web development journey.\n\n## HTML Basics\nHTML is the foundation of web pages...\n\n## CSS Styling\nCSS makes your pages look beautiful...\n\n## JavaScript Interactivity\nJavaScript adds dynamic behavior...`,
        });
      } else if (contentType === 'portfolio') {
        items.push({
          title: `Project ${i}: Advanced Web Application`,
          description: `A cutting-edge web application showcasing modern technologies`,
          technologies: ['React', 'Node.js', 'MongoDB'],
          featured: i === 1,
          content: `# Advanced Web Application\n\nThis project demonstrates best practices in modern web development.\n\n## Features\n- Real-time data updates\n- Responsive design\n- Secure authentication`,
        });
      }
    }

    return items;
  }

  /**
   * Build frontmatter object from schema and AI response
   */
  private buildFrontmatter(schema: any, item: any): Record<string, any> {
    const frontmatterObj: Record<string, any> = {};
    const now = new Date().toISOString();

    schema.fields.forEach((field: any) => {
      let value = item[field.name];

      if (value === undefined) {
        // Use default from schema
        if (field.default !== undefined) {
          value = field.default;
        } else {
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
          }
        }
      }

      frontmatterObj[field.name] = value;
    });

    // Add timestamps if not present
    if (!frontmatterObj.createdAt) {
      frontmatterObj.createdAt = now;
    }
    if (!frontmatterObj.updatedAt) {
      frontmatterObj.updatedAt = now;
    }

    return frontmatterObj;
  }

  /**
   * Convert object to YAML format
   */
  private objectToYaml(obj: Record<string, any>): string {
    return Object.entries(obj)
      .map(([key, value]) => {
        if (typeof value === 'string') {
          // Escape quotes in strings
          const escaped = value.replace(/"/g, '\\"');
          return `${key}: "${escaped}"`;
        } else if (Array.isArray(value)) {
          if (value.length === 0) {
            return `${key}: []`;
          }
          return `${key}: [${value.map((v) => (typeof v === 'string' ? `"${v}"` : v)).join(', ')}]`;
        } else if (typeof value === 'object' && value !== null) {
          return `${key}: {}`;
        }
        return `${key}: ${value}`;
      })
      .join('\n');
  }

  /**
   * Convert title to URL-friendly slug
   */
  private slugify(text: string): string {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .substring(0, 50);
  }

  /**
   * Check if content type uses year folder
   */
  private shouldUseYearFolder(contentType: string): boolean {
    const schema = this.schemaManager.getSchema(contentType);
    return schema?.useYearFolder === true;
  }
}
