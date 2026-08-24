import { createYoga, createSchema } from "graphql-yoga";
import { typeDefs } from "./schema/typeDefs";
import { resolvers } from "./schema/resolvers";
import { prisma } from "./db";
import { GraphQLContext } from "./types/context";

const schema = createSchema({
  typeDefs,
  resolvers,
});

export const yoga = createYoga<GraphQLContext>({
  schema,
  graphqlEndpoint: "/graphql",
  context: () => ({
    prisma,
  }),
});

const port = Number(process.env.PORT || 4000);

const server = Bun.serve({
  port,

  fetch: (request) => {
    return yoga.handleRequest(request, {
      prisma,
    });
  },
});

console.log(
  `🚀 GraphQL API server is running on http://localhost:${server.port}/graphql`
);