# Unity Game Development Assistant

## Overview

This is a comprehensive Unity AI assistant application that provides game developers with complete development guidance, including detailed code examples, asset recommendations with pricing, and budget management tools. The system helps developers build Unity games through interactive conversations, structured learning paths, comprehensive code libraries, and price-aware asset recommendations with filtering capabilities.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

The client is built as a React single-page application using modern development practices:

- **React Framework**: Uses functional components with hooks for state management
- **TypeScript**: Provides type safety throughout the frontend codebase
- **Styling**: Tailwind CSS with a custom design system based on shadcn/ui components
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query for server state management and caching
- **UI Components**: Radix UI primitives with custom styling for accessibility and consistency

The frontend follows a component-based architecture with three main interface areas:
- Chat interface for AI conversations
- Sidebar for conversation history and quick actions
- Resource panel for tracking progress and bookmarks

### Backend Architecture

The server is built as a Node.js Express application with a RESTful API design:

- **Framework**: Express.js with TypeScript for type-safe server development
- **API Design**: RESTful endpoints for conversations, messages, and game projects
- **Middleware**: Custom logging middleware for API request tracking
- **Error Handling**: Centralized error handling with structured JSON responses

Key API endpoints include:
- `/api/conversations` - Conversation management
- `/api/conversations/:id/messages` - Message handling with AI integration
- `/api/projects` - Game project generation and tracking

### Data Storage Solutions

The application uses a flexible storage architecture that supports multiple backends:

- **Database ORM**: Drizzle ORM for type-safe database operations
- **Database Engine**: PostgreSQL configured via Neon serverless
- **Schema Management**: Shared TypeScript schema definitions with validation
- **Development Storage**: In-memory storage implementation for rapid development

Database tables include:
- `conversations` - Chat conversation metadata
- `messages` - Individual chat messages with role-based structure
- `game_projects` - Unity project tracking with progress and assets

### Authentication and Authorization

Currently implements a session-based approach:
- **Session Management**: PostgreSQL session store using connect-pg-simple
- **Security**: Express session configuration with secure cookies
- **Authorization**: Ready for future implementation of user-based permissions

### External Service Integrations

#### OpenAI Integration

The core AI functionality is powered by OpenAI's GPT-4 model:

- **Model**: GPT-4o for optimal performance and latest capabilities
- **Response Format**: Structured JSON responses with comprehensive code examples and asset data
- **Context Management**: Conversation history tracking for coherent multi-turn conversations
- **Specialized Prompts**: Unity-specific system prompts with world type and scope considerations
- **Code Generation**: Complete production-ready C# scripts for all game systems
- **Asset Intelligence**: Detailed asset recommendations with accurate pricing and alternatives

#### Unity Asset Store Integration

The system provides comprehensive asset management and budget planning:
- **Detailed Asset Data**: Complete asset information including pricing, categories, alternatives, and essentiality
- **Advanced Filtering**: Price range controls, category filters, free-only and essential-only options
- **Budget Management**: Real-time cost calculations with essential vs total project costs
- **Alternative Recommendations**: Budget-friendly alternatives for expensive assets
- **Direct Store Integration**: Seamless Unity Asset Store links for all recommended assets

### Development and Build System

The project uses a modern development toolchain:

- **Build Tool**: Vite for fast development and optimized production builds
- **Package Management**: npm with lockfile for dependency consistency
- **TypeScript**: Shared configuration across client and server
- **Path Mapping**: Centralized import aliases for clean code organization
- **Development Server**: Hot module replacement with error overlay for rapid iteration

The build process creates separate outputs for client (static assets) and server (bundled Node.js application) to support various deployment scenarios.