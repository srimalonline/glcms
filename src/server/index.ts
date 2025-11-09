import express from 'express';
import { ApolloServer } from 'apollo-server-express';
import { buildSchema, GraphQLSchema } from 'graphql';
import { ContentBuilder } from '../core/ContentBuilder';
import { Resolvers } from '../graphql/resolvers';
import { createGraphQLSchema } from '../graphql/schema';

export async function createServer(contentDir: string = 'content', port: number = 4000) {
  const app = express();
  const contentBuilder = new ContentBuilder(contentDir);

  // Initial build
  await contentBuilder.rebuild();

  // GraphQL setup
  const typeDefs = createGraphQLSchema();
  const resolversInstance = new Resolvers(contentBuilder);

  const schema = buildSchema(typeDefs);

  // Create Apollo Server
  const server = new ApolloServer({
    typeDefs,
    resolvers: {
      DateTime: resolversInstance.DateTimeScalar,
      JSON: resolversInstance.JSONScalar,
      Query: resolversInstance.Query,
      Mutation: resolversInstance.Mutation,
    },
  });

  await server.start();

  // Middleware
  app.use(express.json());

  // Health check endpoint
  app.get('/health', (req, res) => {
    res.json({ status: 'ok', lastBuild: contentBuilder.getLastBuildTime() });
  });

  // Rebuild endpoint (webhook)
  app.post('/rebuild', async (req, res) => {
    try {
      const result = await contentBuilder.rebuild();
      res.json(result);
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  });

  // Attach Apollo GraphQL middleware
  server.applyMiddleware({ app });

  return { app, server, contentBuilder };
}

export async function startServer(contentDir: string = 'content', port: number = 4000) {
  const { app, server } = await createServer(contentDir, port);

  app.listen(port, () => {
    console.log(`
╔════════════════════════════════════════╗
║         GLCMS Server Started           ║
╠════════════════════════════════════════╣
║ 🚀 GraphQL:  http://localhost:${port}${server.graphqlPath}║
║ 📚 Docs:     http://localhost:${port}${server.graphqlPath}║
║ ❤️  Health:  http://localhost:${port}/health║
║ 🔨 Rebuild:  POST http://localhost:${port}/rebuild║
╚════════════════════════════════════════╝
    `);
  });
}
