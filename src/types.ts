/**
 * Core type definitions for GLCMS
 */

export interface SchemaField {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'date' | 'object' | 'array';
  required?: boolean;
  description?: string;
  default?: any;
  items?: SchemaField[]; // For arrays/objects
}

export interface Schema {
  name: string;
  displayName: string;
  description?: string;
  useYearFolder?: boolean;
  fields: SchemaField[];
}

export interface ContentMetadata {
  id: string;
  contentType: string;
  slug: string;
  createdAt: Date;
  updatedAt: Date;
  filePath: string;
  contentDir?: string; // Directory where content lives (for editing)
}

export interface ParsedContent {
  metadata: ContentMetadata;
  frontmatter: Record<string, any>;
  content: string; // Raw markdown content
  html?: string; // Rendered HTML
}

export interface ContentCollection {
  [contentType: string]: ParsedContent[];
}

export interface RebuildResult {
  success: boolean;
  timestamp: Date;
  itemsProcessed: number;
  errors: string[];
}
