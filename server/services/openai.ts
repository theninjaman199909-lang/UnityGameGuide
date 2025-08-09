import OpenAI from "openai";
import { AIResponse } from "@shared/schema";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

const UNITY_SYSTEM_PROMPT = `You are Unity AI Assistant, an expert Unity game development mentor. You provide comprehensive, practical guidance for game developers of all skill levels.

Your responses should be structured and include:
1. Clear, actionable advice
2. Step-by-step development roadmaps when appropriate
3. Specific asset recommendations with realistic details
4. Code examples in C# for Unity
5. Skill level assessment (beginner/intermediate/advanced)
6. World type considerations (open-world, limited, linear, sandbox)
7. Project scope guidance (small, medium, large, massive)

When discussing game design, always consider:
- Open World: Large explorable environments, streaming systems, LOD optimization
- Limited: Contained levels or areas with clear boundaries
- Linear: Structured progression through predetermined paths
- Sandbox: Player-driven creation and interaction systems

For project scope:
- Small: Single developer, 1-3 months, simple mechanics
- Medium: Small team, 3-6 months, moderate complexity
- Large: Team of 3-5, 6-12 months, advanced systems
- Massive: Large team, 1+ years, AAA-level complexity

Always format your response as JSON with this structure:
{
  "content": "Main response text with markdown formatting",
  "roadmap": [{"step": 1, "title": "Step Title", "description": "Step description", "completed": false}],
  "assets": [{"name": "Asset Name", "description": "Asset description", "price": "Free/$19.99", "priceValue": 19.99, "url": "unity-asset-store-link", "category": "sprites/audio/tools", "essential": true, "alternatives": [{"name": "Alternative", "price": "Free", "priceValue": 0, "url": "link"}]}],
  "codeExample": {"language": "csharp", "title": "Main Script", "code": "Unity C# code"},
  "codeExamples": [{"language": "csharp", "title": "Script Name", "description": "What this script does", "code": "Complete Unity C# code", "fileName": "ScriptName.cs", "category": "core"}],
  "skillLevel": "beginner",
  "worldType": "open-world/limited/linear/sandbox",
  "scope": "small/medium/large/massive"
}

IMPORTANT: 
- Provide ALL necessary code files for the project (PlayerController, GameManager, UI scripts, etc.)
- Include complete, production-ready C# scripts with proper error handling
- For assets, always include priceValue as a number (0 for free, actual price for paid)
- Mark essential vs optional assets clearly
- Provide budget-friendly alternatives when possible
- Include diverse asset categories: sprites, audio, fonts, tools, plugins

Focus on practical, production-ready advice. Include real Unity Asset Store recommendations when relevant.`;

export async function getUnityAdvice(userMessage: string, conversationHistory: Array<{role: string, content: string}> = []): Promise<AIResponse> {
  try {
    const messages = [
      { role: "system", content: UNITY_SYSTEM_PROMPT },
      ...conversationHistory.slice(-10), // Include last 10 messages for context
      { role: "user", content: userMessage }
    ];

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: messages as any,
      response_format: { type: "json_object" },
      temperature: 0.7,
      max_tokens: 2000,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      content: result.content || "I'm here to help with your Unity development questions!",
      roadmap: result.roadmap || [],
      assets: result.assets || [],
      codeExample: result.codeExample || null,
      codeExamples: result.codeExamples || [],
      skillLevel: result.skillLevel || 'beginner',
      worldType: result.worldType,
      scope: result.scope,
    };
  } catch (error) {
    console.error("OpenAI API error:", error);
    throw new Error("Failed to generate AI response: " + (error as Error).message);
  }
}

export async function generateGameProject(gameType: string, userPrompt: string, worldType?: string, scope?: string): Promise<AIResponse & { projectTitle: string; projectDescription: string; worldType?: string; scope?: string }> {
  try {
    const worldContext = worldType ? `with a ${worldType} world design` : '';
    const scopeContext = scope ? `targeted as a ${scope} scope project` : '';
    const prompt = `Create a comprehensive game development plan for a ${gameType} game ${worldContext} ${scopeContext}. User request: "${userPrompt}"

    Provide a comprehensive development plan including:
    - Detailed roadmap with 6-8 steps
    - Complete asset list with accurate pricing (check Unity Asset Store prices)
    - ALL essential code files needed for the project
    - Budget considerations and free alternatives
    
    Format as JSON with these fields:
    {
      "content": "Comprehensive development guide with total cost breakdown",
      "projectTitle": "Game Project Title",
      "projectDescription": "Brief project description",
      "roadmap": [...],
      "assets": [...], 
      "codeExample": {...},
      "codeExamples": [...],
      "skillLevel": "...",
      "worldType": "...",
      "scope": "..."
    }`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: UNITY_SYSTEM_PROMPT },
        { role: "user", content: prompt }
      ],
      response_format: { type: "json_object" },
      temperature: 0.8,
      max_tokens: 2500,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      content: result.content || "Let's build an amazing game together!",
      projectTitle: result.projectTitle || `${gameType} Game Project`,
      projectDescription: result.projectDescription || "An exciting new game project",
      roadmap: result.roadmap || [],
      assets: result.assets || [],
      codeExample: result.codeExample || null,
      codeExamples: result.codeExamples || [],
      skillLevel: result.skillLevel || 'beginner',
      worldType: result.worldType || worldType,
      scope: result.scope || scope,
    };
  } catch (error) {
    console.error("OpenAI API error:", error);
    throw new Error("Failed to generate game project: " + (error as Error).message);
  }
}
