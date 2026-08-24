import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Clean up existing data
  await prisma.bookmark.deleteMany();
  await prisma.folder.deleteMany();

  // Create Root Folders
  const techFolder = await prisma.folder.create({
    data: {
      name: "Tech & Dev",
      description: "Development tools, frameworks, and docs",
    },
  });

  const designFolder = await prisma.folder.create({
    data: {
      name: "Design & UX",
      description: "UI/UX inspiration and design resources",
    },
  });

  // Create Sub-folder
  const bunFolder = await prisma.folder.create({
    data: {
      name: "Bun Ecosystem",
      description: "Resources related to Bun runtime",
      parentId: techFolder.id,
    },
  });

  // Create Bookmarks
  await prisma.bookmark.createMany({
    data: [
      {
        title: "Bun Documentation",
        url: "https://bun.sh/docs",
        description: "Official documentation for Bun runtime",
        folderId: bunFolder.id,
      },
      {
        title: "Prisma Docs",
        url: "https://www.prisma.io/docs",
        description: "Next-generation ORM for Node.js & TypeScript",
        folderId: techFolder.id,
      },
      {
        title: "GraphQL Yoga",
        url: "https://the-guild.dev/graphql/yoga-server",
        description: "Fully-featured GraphQL Server with focus on developer experience",
        folderId: techFolder.id,
      },
      {
        title: "Figma Community",
        url: "https://www.figma.com/community",
        description: "Explore free design files, plugins, and widgets",
        folderId: designFolder.id,
      },
      {
        title: "Burdenoff Careers",
        url: "https://burdenoff.com/careersubmissions",
        description: "Burdenoff career submissions portal",
        folderId: null,
      },
    ],
  });

  console.log("Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error("Seeding error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
