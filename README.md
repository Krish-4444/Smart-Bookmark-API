# 📚 Bookmark Manager API

A production-ready **GraphQL API** for managing bookmarks and folders, built with **Bun**, **TypeScript**, **GraphQL Yoga**, **Prisma**, and **PostgreSQL**. Features cursor-based pagination, full-text search, hierarchical folder nesting, and a clean service-layer architecture.

---

## ✨ Features

- 🗂️ **Hierarchical Folders** — Create nested folder trees with parent-child relationships
- 🔖 **Bookmark Management** — Full CRUD for bookmarks with folder assignment and moving
- 🔍 **Search** — Case-insensitive title search across all bookmarks
- 📄 **Cursor-Based Pagination** — Relay-style `BookmarkConnection` with `PageInfo`
- ✅ **Input Validation** — Zod schemas validate all mutations before hitting the database
- 🧪 **Tests** — Integration and unit tests using Bun's built-in test runner
- 🐳 **Docker** — One-command PostgreSQL setup via Docker Compose
- 🛡️ **Type-Safe** — Strict TypeScript throughout with Prisma-generated client types

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| [Bun](https://bun.sh) | JavaScript runtime & package manager |
| [TypeScript](https://www.typescriptlang.org) | Static typing |
| [GraphQL Yoga](https://the-guild.dev/graphql/yoga-server) | GraphQL server |
| [Prisma](https://www.prisma.io) | ORM & database migrations |
| [PostgreSQL](https://www.postgresql.org) | Relational database |
| [Zod](https://zod.dev) | Runtime input validation |
| [Docker Compose](https://docs.docker.com/compose/) | Local PostgreSQL container |

---

## 📁 Project Structure

```
bookmark-manager-api/
├── prisma/
│   ├── schema.prisma        # Database schema (Folder & Bookmark models)
│   └── seed.ts              # Database seeder with sample data
├── src/
│   ├── index.ts             # Server entry point (Bun.serve + GraphQL Yoga)
│   ├── db.ts                # Prisma client singleton
│   ├── schema/
│   │   ├── typeDefs.ts      # GraphQL type definitions
│   │   └── resolvers/
│   │       ├── index.ts     # Resolver barrel export
│   │       ├── bookmark.ts  # Bookmark query & mutation resolvers
│   │       └── folder.ts    # Folder query & mutation resolvers
│   ├── services/
│   │   ├── bookmarkService.ts  # Bookmark business logic
│   │   └── folderService.ts    # Folder business logic
│   ├── validators/
│   │   ├── bookmarkValidator.ts  # Zod schemas for bookmarks
│   │   └── folderValidator.ts    # Zod schemas for folders
│   ├── types/
│   │   └── context.ts       # GraphQL context type
│   └── utils/
│       ├── cursor.ts        # Base64url cursor encode/decode
│       └── errors.ts        # Typed GraphQL error helpers
├── tests/
│   ├── integration/
│   │   └── graphql.test.ts  # End-to-end GraphQL API tests
│   └── services/
│       └── bookmarkService.test.ts  # Unit tests for bookmark service
├── docker-compose.yml       # PostgreSQL container config
├── .env.example             # Environment variable template
├── package.json
└── tsconfig.json
```

---

## 🚀 Getting Started

### Prerequisites

- [Bun](https://bun.sh) `>= 1.0` — [Install](https://bun.sh/docs/installation)
- [Docker](https://www.docker.com/get-started) & Docker Compose — for the PostgreSQL database

---

### 1. Clone the Repository

```bash
git clone https://github.com/<your-username>/bookmark-manager-api.git
cd bookmark-manager-api
```

### 2. Install Dependencies

```bash
bun install
```

### 3. Configure Environment Variables

```bash
cp .env.example .env
```

Edit `.env` with your database credentials (defaults work with the provided Docker Compose):

```env
PORT=4000
DATABASE_URL="postgresql://postgres:postgrespassword@localhost:5432/bookmark_manager?schema=public"
NODE_ENV=development
```

### 4. Start the Database

```bash
docker compose up -d
```

This spins up a PostgreSQL 16 container on port `5432`. Wait a few seconds for it to be healthy.

### 5. Run Database Migrations

```bash
bun run prisma:migrate
```

> This creates all tables defined in `prisma/schema.prisma`.

### 6. (Optional) Seed the Database

```bash
bun run prisma:seed
```

Seeds the database with sample folders (`Tech & Dev`, `Design & UX`, `Bun Ecosystem`) and bookmarks.

### 7. Start the Server

```bash
# Development mode (hot reload)
bun run dev

# Production mode
bun run start
```

The GraphQL API is now available at: **http://localhost:4000/graphql**

---

## 📖 GraphQL Schema

### Types

```graphql
type Folder {
  id: ID!
  name: String!
  description: String
  parentId: ID
  parent: Folder
  children: [Folder!]!
  bookmarks(first: Int, after: String): BookmarkConnection!
  createdAt: String!
  updatedAt: String!
}

type Bookmark {
  id: ID!
  title: String!
  url: String!
  description: String
  folderId: ID
  folder: Folder
  createdAt: String!
  updatedAt: String!
}

type BookmarkConnection {
  edges: [BookmarkEdge!]!
  pageInfo: PageInfo!
  totalCount: Int!
}
```

### Queries

| Query | Description |
|---|---|
| `folders(parentId: ID)` | List all folders (optionally filter by parent) |
| `folder(id: ID!)` | Get a single folder by ID |
| `bookmarks(first, after, folderId, query)` | Paginated bookmark list with optional folder filter & search |
| `bookmark(id: ID!)` | Get a single bookmark by ID |
| `searchBookmarks(query, first, after)` | Full-text search bookmarks by title |

### Mutations

| Mutation | Description |
|---|---|
| `createFolder(input)` | Create a new folder (optionally nested) |
| `updateFolder(input)` | Update folder name, description, or parent |
| `deleteFolder(id)` | Delete a folder (cascades to children) |
| `createBookmark(input)` | Create a new bookmark |
| `updateBookmark(input)` | Update bookmark fields |
| `moveBookmark(input)` | Move a bookmark to a different folder |
| `deleteBookmark(id)` | Delete a bookmark |

---

## 🔎 Example Queries

### Create a Folder

```graphql
mutation {
  createFolder(input: { name: "Development", description: "Dev resources" }) {
    id
    name
  }
}
```

### Create a Bookmark

```graphql
mutation {
  createBookmark(input: {
    title: "Bun Documentation"
    url: "https://bun.sh/docs"
    folderId: "<folder-id>"
  }) {
    id
    title
    url
  }
}
```

### Paginated Bookmarks

```graphql
query {
  bookmarks(first: 10, folderId: "<folder-id>") {
    totalCount
    edges {
      cursor
      node {
        id
        title
        url
      }
    }
    pageInfo {
      hasNextPage
      endCursor
    }
  }
}
```

### Search Bookmarks

```graphql
query {
  searchBookmarks(query: "prisma", first: 5) {
    totalCount
    edges {
      node {
        id
        title
        url
      }
    }
  }
}
```

### Move a Bookmark

```graphql
mutation {
  moveBookmark(input: { id: "<bookmark-id>", folderId: "<new-folder-id>" }) {
    id
    folderId
    folder {
      name
    }
  }
}
```

---

## 🧪 Running Tests

Make sure the database is running and migrated before running tests.

```bash
# Run all tests
bun test

# Run only integration tests
bun run test:integration
```

> Integration tests create and clean up their own test data automatically.

---

## 🐳 Docker Reference

```bash
# Start PostgreSQL in background
docker compose up -d

# Stop and remove containers
docker compose down

# Stop and remove containers + volumes (wipes data)
docker compose down -v

# View logs
docker compose logs -f postgres
```

---

## 🗄️ Database Management

```bash
# Open Prisma Studio (visual DB browser)
bun run prisma:studio

# Create and apply a new migration
bun run prisma:migrate

# Re-generate Prisma client (after schema changes)
bun run prisma:generate

# Seed the database
bun run prisma:seed
```

---

## 🌐 Environment Variables

| Variable | Default | Description |
|---|---|---|
| `PORT` | `4000` | Port the HTTP server listens on |
| `DATABASE_URL` | See `.env.example` | PostgreSQL connection string |
| `NODE_ENV` | `development` | Runtime environment |

---

## 📐 Architecture Overview

```
HTTP Request
    │
    ▼
Bun.serve (HTTP Layer)
    │
    ▼
GraphQL Yoga (GraphQL Layer)
    │
    ├── Type Definitions (typeDefs.ts)
    └── Resolvers
            │
            ├── BookmarkResolver  ──▶  BookmarkService  ──▶  PrismaClient  ──▶  PostgreSQL
            └── FolderResolver    ──▶  FolderService    ──▶  PrismaClient  ──▶  PostgreSQL
                                            │
                                       Zod Validators (input sanitization)
```

---

## 📜 License

This project is open source and available under the [MIT License](LICENSE).

---

> Built with ❤️ using Bun, GraphQL Yoga, Prisma, and PostgreSQL.
