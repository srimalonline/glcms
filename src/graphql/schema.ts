import { buildSchema } from 'graphql';

/**
 * GraphQL schema for GLCMS
 * Dynamically builds types based on available schemas
 */
export function createGraphQLSchema(): string {
  return `
    scalar JSON
    scalar DateTime

    type Metadata {
      id: String!
      contentType: String!
      slug: String!
      createdAt: DateTime!
      updatedAt: DateTime!
      filePath: String!
    }

    type ContentItem {
      metadata: Metadata!
      frontmatter: JSON!
      content: String!
    }

    type Schema {
      name: String!
      displayName: String!
      description: String
      fields: [SchemaField!]!
    }

    type SchemaField {
      name: String!
      type: String!
      required: Boolean
      description: String
      default: JSON
    }

    type Query {
      # Get all content items of a specific type
      content(type: String!): [ContentItem!]!

      # Get a single content item by ID
      contentById(id: String!): ContentItem

      # Get all available content types
      contentTypes: [String!]!

      # Get a specific schema
      schema(name: String!): Schema

      # Get all schemas
      schemas: [Schema!]!

      # Get build info
      buildInfo: BuildInfo!
    }

    type BuildInfo {
      lastBuild: DateTime
      itemsProcessed: Int!
      cacheValid: Boolean!
    }

    type Mutation {
      # Trigger a rebuild of the content
      rebuild: RebuildResult!
    }

    type RebuildResult {
      success: Boolean!
      timestamp: DateTime!
      itemsProcessed: Int!
      errors: [String!]!
    }
  `;
}
