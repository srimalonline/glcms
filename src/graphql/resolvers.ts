import { ContentBuilder } from '../core/ContentBuilder';
import { GraphQLScalarType } from 'graphql';

export class Resolvers {
  constructor(private contentBuilder: ContentBuilder) {}

  /**
   * Custom scalar for DateTime
   */
  DateTimeScalar = new GraphQLScalarType({
    name: 'DateTime',
    description: 'DateTime scalar type',
    serialize: (value: any) => {
      if (value instanceof Date) {
        return value.toISOString();
      }
      return value;
    },
    parseValue: (value: any) => {
      return new Date(value);
    },
    parseLiteral: (ast: any) => {
      return new Date(ast.value);
    },
  });

  /**
   * Custom scalar for JSON
   */
  JSONScalar = new GraphQLScalarType({
    name: 'JSON',
    description: 'JSON scalar type',
    serialize: (value: any) => value,
    parseValue: (value: any) => value,
    parseLiteral: (ast: any) => ast.value,
  });

  /**
   * Root query resolvers
   */
  Query = {
    content: (_: any, args: { type: string }) => {
      const items = this.contentBuilder.getContentByType(args.type);
      return items;
    },

    contentById: (_: any, args: { id: string }) => {
      return this.contentBuilder.getContentById(args.id);
    },

    contentTypes: () => {
      const content = this.contentBuilder.getContent();
      return Object.keys(content);
    },

    schema: (_: any, args: { name: string }) => {
      return this.contentBuilder.getSchemaManager().getSchema(args.name);
    },

    schemas: () => {
      return this.contentBuilder.getSchemaManager().getAllSchemas();
    },

    buildInfo: () => {
      const content = this.contentBuilder.getContent();
      const itemsProcessed = Object.values(content).reduce((sum, items) => sum + items.length, 0);

      return {
        lastBuild: this.contentBuilder.getLastBuildTime(),
        itemsProcessed,
        cacheValid: !!this.contentBuilder.getLastBuildTime(),
      };
    },
  };

  /**
   * Mutation resolvers
   */
  Mutation = {
    rebuild: async () => {
      return await this.contentBuilder.rebuild();
    },
  };
}
