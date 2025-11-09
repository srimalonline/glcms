import fs from 'fs';
import path from 'path';
import { Schema } from '../types';

/**
 * Manages content schema definitions
 * Schemas are defined as JSON files in content/schema/
 */
export class SchemaManager {
  private schemaDir: string;
  private schemas: Map<string, Schema> = new Map();

  constructor(schemaDir: string = 'content/schema') {
    this.schemaDir = schemaDir;
    this.loadSchemas();
  }

  /**
   * Load all schema files from the schema directory
   */
  private loadSchemas(): void {
    if (!fs.existsSync(this.schemaDir)) {
      fs.mkdirSync(this.schemaDir, { recursive: true });
      return;
    }

    const files = fs.readdirSync(this.schemaDir);
    files.forEach((file) => {
      if (file.endsWith('.json')) {
        try {
          const filePath = path.join(this.schemaDir, file);
          const content = fs.readFileSync(filePath, 'utf-8');
          const schema = JSON.parse(content) as Schema;
          this.schemas.set(schema.name, schema);
        } catch (error) {
          console.error(`Failed to load schema ${file}:`, error);
        }
      }
    });
  }

  /**
   * Get a schema by name
   */
  getSchema(name: string): Schema | undefined {
    return this.schemas.get(name);
  }

  /**
   * Get all schemas
   */
  getAllSchemas(): Schema[] {
    return Array.from(this.schemas.values());
  }

  /**
   * Create a new schema
   */
  createSchema(schema: Schema): void {
    const schemaPath = path.join(this.schemaDir, `${schema.name}.json`);
    fs.writeFileSync(schemaPath, JSON.stringify(schema, null, 2), 'utf-8');
    this.schemas.set(schema.name, schema);
  }

  /**
   * Validate content against a schema
   */
  validateContent(contentType: string, data: Record<string, any>): { valid: boolean; errors: string[] } {
    const schema = this.getSchema(contentType);
    if (!schema) {
      return { valid: false, errors: [`Schema not found for type: ${contentType}`] };
    }

    const errors: string[] = [];

    schema.fields.forEach((field) => {
      const value = data[field.name];

      // Check required fields
      if (field.required && (value === undefined || value === null || value === '')) {
        errors.push(`Field "${field.name}" is required`);
        return;
      }

      // Type validation
      if (value !== undefined && value !== null) {
        const actualType = typeof value;
        const expectedType = field.type;

        if (expectedType === 'date' && !(value instanceof Date || typeof value === 'string')) {
          errors.push(`Field "${field.name}" must be a date`);
        } else if (expectedType === 'array' && !Array.isArray(value)) {
          errors.push(`Field "${field.name}" must be an array`);
        } else if (expectedType === 'object' && actualType !== 'object') {
          errors.push(`Field "${field.name}" must be an object`);
        } else if (expectedType === 'number' && actualType !== 'number') {
          errors.push(`Field "${field.name}" must be a number`);
        } else if (expectedType === 'boolean' && actualType !== 'boolean') {
          errors.push(`Field "${field.name}" must be a boolean`);
        }
      }
    });

    return { valid: errors.length === 0, errors };
  }
}
