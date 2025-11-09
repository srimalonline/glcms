import fs from 'fs';
import path from 'path';
import { ContentParser } from './ContentParser';
import { SchemaManager } from './SchemaManager';
import { ContentCollection, RebuildResult } from '../types';

/**
 * Builds and caches the content collection
 * This is the main entry point for rebuilding the CMS
 */
export class ContentBuilder {
  private contentDir: string;
  private cacheFile: string;
  private schemaManager: SchemaManager;
  private parser: ContentParser;
  private cache: ContentCollection | null = null;
  private lastBuildTime: Date | null = null;

  constructor(
    contentDir: string = 'content',
    schemaDir: string = 'content/schema',
    cacheFile: string = '.glcms-cache.json'
  ) {
    this.contentDir = contentDir;
    this.cacheFile = cacheFile;
    this.schemaManager = new SchemaManager(schemaDir);
    this.parser = new ContentParser(contentDir, this.schemaManager);
    this.loadCache();
  }

  /**
   * Load cached content from disk
   */
  private loadCache(): void {
    if (fs.existsSync(this.cacheFile)) {
      try {
        const cacheData = JSON.parse(fs.readFileSync(this.cacheFile, 'utf-8'));
        this.cache = cacheData.content;
        this.lastBuildTime = new Date(cacheData.timestamp);
      } catch (error) {
        console.warn('Failed to load cache:', error);
        this.cache = null;
      }
    }
  }

  /**
   * Save cache to disk
   */
  private saveCache(content: ContentCollection): void {
    const cacheData = {
      timestamp: new Date().toISOString(),
      content,
    };
    fs.writeFileSync(this.cacheFile, JSON.stringify(cacheData, null, 2), 'utf-8');
    this.lastBuildTime = new Date();
  }

  /**
   * Rebuild the entire content collection
   */
  async rebuild(): Promise<RebuildResult> {
    const startTime = Date.now();
    let itemsProcessed = 0;
    const errors: string[] = [];

    try {
      const collection = this.parser.parseAll();

      // Count items
      Object.values(collection).forEach((items) => {
        itemsProcessed += items.length;
      });

      // Save cache
      this.cache = collection;
      this.saveCache(collection);

      const buildTime = ((Date.now() - startTime) / 1000).toFixed(2);
      console.log(`Build completed in ${buildTime}s (${itemsProcessed} items)`);

      return {
        success: true,
        timestamp: new Date(),
        itemsProcessed,
        errors,
      };
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      errors.push(errorMsg);
      console.error('Build failed:', error);

      return {
        success: false,
        timestamp: new Date(),
        itemsProcessed,
        errors,
      };
    }
  }

  /**
   * Get the cached content collection
   */
  getContent(): ContentCollection {
    return this.cache || {};
  }

  /**
   * Get content by type
   */
  getContentByType(contentType: string): any[] {
    return this.cache?.[contentType] || [];
  }

  /**
   * Get a single item by ID
   */
  getContentById(id: string): any | null {
    const [contentType, slug] = id.split('--');

    const items = this.cache?.[contentType] || [];
    return items.find((item) => item.metadata.slug === slug) || null;
  }

  /**
   * Get last build time
   */
  getLastBuildTime(): Date | null {
    return this.lastBuildTime;
  }

  /**
   * Get schema manager
   */
  getSchemaManager(): SchemaManager {
    return this.schemaManager;
  }
}
