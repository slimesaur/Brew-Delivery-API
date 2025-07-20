# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Common Development Commands

### Environment Setup
- Copy environment variables: `cp .env.example .env`
- Install dependencies: `yarn`
- Start development database: `docker-compose up -d`
- Run database migrations: `yarn prisma migrate deploy`
- Seed database: `yarn prisma db seed`

### Development
- Start development server: `yarn start:dev`
- Start debug mode: `yarn start:debug`
- Build application: `yarn build`
- Start production: `yarn start:prod`

### Testing
- Run all tests: `yarn test`
- Run unit tests: `yarn test:unit`
- Run integration tests: `yarn test:integration`
- Run e2e tests: `yarn test:e2e`
- Run tests with coverage: `yarn test:cov`
- Watch mode for any test type: Add `:watch` suffix (e.g., `yarn test:unit:watch`)

### Code Quality
- Lint code: `yarn lint`
- Format code: `yarn format`

### Database
- Generate Prisma client: `yarn prisma generate`
- Create migration: `yarn prisma migrate dev --name <migration-name>`
- Reset database: `yarn prisma migrate reset`
- View database: `yarn prisma studio`

## Code Architecture

### Overall Structure
This is a NestJS application following Clean Architecture principles with Domain-Driven Design (DDD) patterns:

- **Core Layer** (`src/core/`): Base abstractions, entities, events, and type utilities
- **Domain Layer** (`src/domain/`): Business logic split into Application and Enterprise layers
- **Infrastructure Layer** (`src/infra/`): External concerns and concrete implementations

### Domain Organization
The application is an e-commerce/food delivery platform with these main domains:

- **Order Management**: Core aggregate with complex lifecycle (Order, OrderLine, OrderEvent, Payment)
- **Company Management**: Restaurant/business entities with geolocation
- **Product Catalog**: Templates and company-specific products
- **User Management**: Customers, admins, and user restrictions
- **Promotion System**: Coupons with category/product/user targeting
- **Content Management**: Banners, attachments, notifications

### Key Patterns
- **Aggregate Root Pattern**: Order entity manages related entities and domain events
- **Repository Pattern**: Abstract interfaces in domain, Prisma implementations in infra
- **Event-Driven Architecture**: Domain events for order changes, notifications, and integrations
- **Use Case Pattern**: Application services organized by domain with consistent naming
- **Integration Abstractions**: Support for multiple delivery providers (iFood, Uber Eats, etc.)

### Entity Framework
Entities extend base `Entity` class with:
- Change tracking and update methods
- Domain event handling via `AggregateRoot`
- JSON serialization support
- Type-safe property access controls

### Database Layer
- **Prisma ORM**: PostgreSQL with comprehensive schema
- **Mappers**: Dedicated classes for domain ↔ persistence conversion
- **Migrations**: Versioned database changes in `prisma/migrations/`
- **Event Sourcing**: Order events stored for audit and replay

### Testing Strategy
- **Vitest**: Test runner with separate unit/integration/e2e projects
- **In-Memory Repositories**: Fake implementations for testing
- **Test Factories**: Consistent entity creation in `test/factories/`
- **Test Setup**: Shared configuration in `test/setup-test.ts`

### External Integrations
- **Authentication**: JWT with RSA keys (requires Base64 encoding)
- **File Storage**: Abstracted uploader (local/cloud)
- **Mail/SMS**: Template-based notifications
- **Webhooks**: External platform integration (iFood, delivery services)
- **Caching**: Redis for performance optimization

### Development Notes
- Entry point: `src/infra/main.ts`
- Environment validation with Zod schemas
- Template files (.hbs) copied to dist during build
- Comprehensive error handling with custom error types
- Logging with Pino integration