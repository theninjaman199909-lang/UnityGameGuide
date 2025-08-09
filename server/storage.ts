import { type Conversation, type InsertConversation, type Message, type InsertMessage, type GameProject, type InsertGameProject } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Conversations
  getConversations(): Promise<Conversation[]>;
  getConversation(id: string): Promise<Conversation | undefined>;
  createConversation(conversation: InsertConversation): Promise<Conversation>;
  updateConversation(id: string, updates: Partial<Conversation>): Promise<Conversation | undefined>;
  
  // Messages
  getMessagesByConversation(conversationId: string): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  
  // Game Projects
  getGameProjects(): Promise<GameProject[]>;
  getGameProject(id: string): Promise<GameProject | undefined>;
  createGameProject(project: InsertGameProject): Promise<GameProject>;
  updateGameProject(id: string, updates: Partial<GameProject>): Promise<GameProject | undefined>;
}

export class MemStorage implements IStorage {
  private conversations: Map<string, Conversation>;
  private messages: Map<string, Message>;
  private gameProjects: Map<string, GameProject>;

  constructor() {
    this.conversations = new Map();
    this.messages = new Map();
    this.gameProjects = new Map();
  }

  async getConversations(): Promise<Conversation[]> {
    return Array.from(this.conversations.values()).sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }

  async getConversation(id: string): Promise<Conversation | undefined> {
    return this.conversations.get(id);
  }

  async createConversation(insertConversation: InsertConversation): Promise<Conversation> {
    const id = randomUUID();
    const now = new Date();
    const conversation: Conversation = {
      ...insertConversation,
      id,
      createdAt: now,
      updatedAt: now,
      preview: insertConversation.preview || null,
    };
    this.conversations.set(id, conversation);
    return conversation;
  }

  async updateConversation(id: string, updates: Partial<Conversation>): Promise<Conversation | undefined> {
    const conversation = this.conversations.get(id);
    if (!conversation) return undefined;
    
    const updated = {
      ...conversation,
      ...updates,
      updatedAt: new Date(),
    };
    this.conversations.set(id, updated);
    return updated;
  }

  async getMessagesByConversation(conversationId: string): Promise<Message[]> {
    return Array.from(this.messages.values())
      .filter(message => message.conversationId === conversationId)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }

  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const id = randomUUID();
    const message: Message = {
      ...insertMessage,
      id,
      createdAt: new Date(),
      metadata: insertMessage.metadata || null,
    };
    this.messages.set(id, message);
    return message;
  }

  async getGameProjects(): Promise<GameProject[]> {
    return Array.from(this.gameProjects.values()).sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }

  async getGameProject(id: string): Promise<GameProject | undefined> {
    return this.gameProjects.get(id);
  }

  async createGameProject(insertProject: InsertGameProject): Promise<GameProject> {
    const id = randomUUID();
    const now = new Date();
    const project: GameProject = {
      ...insertProject,
      id,
      createdAt: now,
      updatedAt: now,
      description: insertProject.description || null,
      gameType: insertProject.gameType || null,
      difficultyLevel: insertProject.difficultyLevel || null,
      worldType: insertProject.worldType || null,
      scope: insertProject.scope || null,
      progress: insertProject.progress || null,
      assets: insertProject.assets || null,
    };
    this.gameProjects.set(id, project);
    return project;
  }

  async updateGameProject(id: string, updates: Partial<GameProject>): Promise<GameProject | undefined> {
    const project = this.gameProjects.get(id);
    if (!project) return undefined;
    
    const updated = {
      ...project,
      ...updates,
      updatedAt: new Date(),
    };
    this.gameProjects.set(id, updated);
    return updated;
  }
}

export const storage = new MemStorage();
