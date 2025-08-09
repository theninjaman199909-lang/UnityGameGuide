import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { getUnityAdvice, generateGameProject } from "./services/openai";
import { insertConversationSchema, insertMessageSchema, insertGameProjectSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Get all conversations
  app.get("/api/conversations", async (req, res) => {
    try {
      const conversations = await storage.getConversations();
      res.json(conversations);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch conversations" });
    }
  });

  // Create new conversation
  app.post("/api/conversations", async (req, res) => {
    try {
      const validatedData = insertConversationSchema.parse(req.body);
      const conversation = await storage.createConversation(validatedData);
      res.json(conversation);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid conversation data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create conversation" });
      }
    }
  });

  // Get messages for a conversation
  app.get("/api/conversations/:id/messages", async (req, res) => {
    try {
      const messages = await storage.getMessagesByConversation(req.params.id);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  // Send message and get AI response
  app.post("/api/conversations/:id/messages", async (req, res) => {
    try {
      const { content } = req.body;
      if (!content || typeof content !== 'string') {
        return res.status(400).json({ message: "Message content is required" });
      }

      const conversationId = req.params.id;
      
      // Verify conversation exists
      const conversation = await storage.getConversation(conversationId);
      if (!conversation) {
        return res.status(404).json({ message: "Conversation not found" });
      }

      // Save user message
      const userMessage = await storage.createMessage({
        conversationId,
        role: "user",
        content,
      });

      // Get conversation history for context
      const messages = await storage.getMessagesByConversation(conversationId);
      const conversationHistory = messages.slice(0, -1).map(msg => ({
        role: msg.role,
        content: msg.content
      }));

      // Get AI response
      const aiResponse = await getUnityAdvice(content, conversationHistory);

      // Save AI response
      const assistantMessage = await storage.createMessage({
        conversationId,
        role: "assistant",
        content: aiResponse.content,
        metadata: {
          roadmap: aiResponse.roadmap,
          assets: aiResponse.assets,
          codeExample: aiResponse.codeExample,
          skillLevel: aiResponse.skillLevel,
        },
      });

      // Update conversation with latest preview
      await storage.updateConversation(conversationId, {
        preview: content.substring(0, 100),
        updatedAt: new Date(),
      });

      res.json({
        userMessage,
        assistantMessage,
        aiResponse,
      });
    } catch (error) {
      console.error("Error in message processing:", error);
      res.status(500).json({ message: "Failed to process message" });
    }
  });

  // Generate new game project
  app.post("/api/projects/generate", async (req, res) => {
    try {
      const { gameType, prompt, worldType, scope } = req.body;
      
      if (!gameType || !prompt) {
        return res.status(400).json({ message: "Game type and prompt are required" });
      }

      // Validate worldType and scope if provided
      const validWorldTypes = ['open-world', 'limited', 'linear', 'sandbox'];
      const validScopes = ['small', 'medium', 'large', 'massive'];
      
      const validatedWorldType = worldType && validWorldTypes.includes(worldType) ? worldType : undefined;
      const validatedScope = scope && validScopes.includes(scope) ? scope : undefined;

      const projectData = await generateGameProject(gameType, prompt, validatedWorldType, validatedScope);
      
      // Create game project in storage
      const gameProject = await storage.createGameProject({
        title: projectData.projectTitle,
        description: projectData.projectDescription,
        gameType,
        difficultyLevel: projectData.skillLevel,
        worldType: validatedWorldType,
        scope: validatedScope,
        progress: {
          roadmap: projectData.roadmap,
          currentStep: 1,
          completedSteps: 0,
        },
        assets: projectData.assets,
      });

      res.json({
        project: gameProject,
        aiResponse: projectData,
      });
    } catch (error) {
      console.error("Error generating project:", error);
      res.status(500).json({ message: "Failed to generate project" });
    }
  });

  // Get all game projects
  app.get("/api/projects", async (req, res) => {
    try {
      const projects = await storage.getGameProjects();
      res.json(projects);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch projects" });
    }
  });

  // Update project progress
  app.put("/api/projects/:id/progress", async (req, res) => {
    try {
      const { progress } = req.body;
      const projectId = req.params.id;
      
      const updatedProject = await storage.updateGameProject(projectId, {
        progress,
        updatedAt: new Date(),
      });

      if (!updatedProject) {
        return res.status(404).json({ message: "Project not found" });
      }

      res.json(updatedProject);
    } catch (error) {
      res.status(500).json({ message: "Failed to update project progress" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
