import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";
import { Message, AIResponse } from "@shared/schema";
import AssetFilterPanel from "@/components/asset-filter-panel";
import { 
  Menu, 
  Plus, 
  Send, 
  Paperclip, 
  Bot, 
  User, 
  Copy, 
  ArrowRight, 
  Download, 
  HelpCircle, 
  Bug, 
  Gauge, 
  Box,
  Gamepad,
  Play,
  Crown,
  Smartphone,
  ExternalLink,
  Code,
  Route,
  CheckCircle
} from "lucide-react";

interface ChatInterfaceProps {
  currentConversationId?: string;
  onMobileMenuToggle: () => void;
}

export default function ChatInterface({ 
  currentConversationId, 
  onMobileMenuToggle 
}: ChatInterfaceProps) {
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [filteredAssets, setFilteredAssets] = useState<any[]>([]);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const { data: messages = [] } = useQuery<Message[]>({
    queryKey: ["/api/conversations", currentConversationId, "messages"],
    enabled: !!currentConversationId,
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      if (!currentConversationId) throw new Error("No conversation selected");
      return await apiRequest("POST", `/api/conversations/${currentConversationId}/messages`, { content });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations", currentConversationId, "messages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      setInputValue("");
      setIsLoading(false);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
      setIsLoading(false);
    },
  });

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;
    
    setIsLoading(true);
    
    // If no conversation is active, create a new one first
    if (!currentConversationId) {
      // Generate a conversation title from the first few words of the message
      const title = inputValue.trim().split(' ').slice(0, 6).join(' ') + (inputValue.split(' ').length > 6 ? '...' : '');
      
      try {
        const response = await apiRequest("POST", "/api/conversations", { title });
        const newConversation = await response.json();
        
        // Update the current conversation and then send the message
        window.location.hash = `conversation-${newConversation.conversation.id}`;
        
        // Wait a moment for the UI to update, then send the message using the mutation
        setTimeout(() => {
          sendMessageMutation.mutate(inputValue.trim());
        }, 100);
        
        setIsLoading(false);
        return;
      } catch (error) {
        console.error("Failed to create conversation:", error);
        setIsLoading(false);
        return;
      }
    }
    
    // Send message to existing conversation
    sendMessageMutation.mutate(inputValue.trim());
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const autoResizeTextarea = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      toast({
        title: "Copied!",
        description: "Code copied to clipboard",
      });
    } catch (error) {
      toast({
        title: "Failed to copy",
        description: "Please copy the code manually",
        variant: "destructive",
      });
    }
  };

  const useExamplePrompt = (prompt: string) => {
    setInputValue(prompt);
    setTimeout(() => textareaRef.current?.focus(), 100);
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  useEffect(() => {
    autoResizeTextarea();
  }, [inputValue]);

  const renderAIMessage = (message: Message) => {
    const metadata = message.metadata as AIResponse | null;
    
    return (
      <div className="flex justify-start">
        <div className="max-w-3xl">
          {/* AI Avatar */}
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-8 h-8 bg-gradient-to-br from-ai-primary to-purple-600 rounded-full flex items-center justify-center">
              <Bot className="text-white w-4 h-4" />
            </div>
            <span className="text-sm font-medium text-slate-600">Unity AI Assistant</span>
            <div className="flex flex-wrap gap-2">
              {metadata?.skillLevel && (
                <Badge 
                  variant="secondary" 
                  className={`text-xs ${
                    metadata.skillLevel === 'beginner' ? 'bg-green-100 text-green-700' :
                    metadata.skillLevel === 'intermediate' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-red-100 text-red-700'
                  }`}
                >
                  {metadata.skillLevel}
                </Badge>
              )}
              {metadata?.worldType && (
                <Badge variant="outline" className="text-xs">
                  {metadata.worldType.replace('-', ' ')}
                </Badge>
              )}
              {metadata?.scope && (
                <Badge variant="outline" className="text-xs">
                  {metadata.scope} scope
                </Badge>
              )}
            </div>
          </div>
          
          {/* Response Content */}
          <Card className="rounded-2xl rounded-tl-lg border border-slate-200">
            <CardContent className="p-6 space-y-6">
              
              {/* Main Content */}
              <div className="prose prose-sm max-w-none text-slate-700">
                {message.content.split('\n').map((line, index) => (
                  <p key={index} className="leading-relaxed">
                    {line}
                  </p>
                ))}
              </div>

              {/* Development Roadmap */}
              {metadata?.roadmap && metadata.roadmap.length > 0 && (
                <Card className="bg-slate-50 border-slate-200">
                  <CardContent className="p-5">
                    <h4 className="font-semibold text-slate-900 mb-4 flex items-center">
                      <Route className="text-blue-600 w-4 h-4 mr-2" />
                      Development Roadmap
                    </h4>
                    <div className="space-y-3">
                      {metadata.roadmap.map((step, index) => (
                        <div key={index} className="flex items-start space-x-3">
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-semibold ${
                            step.completed 
                              ? 'bg-green-600 text-white' 
                              : 'bg-blue-600 text-white'
                          }`}>
                            {step.completed ? <CheckCircle className="w-3 h-3" /> : step.step}
                          </div>
                          <div>
                            <p className="font-medium text-slate-900">{step.title}</p>
                            <p className="text-sm text-slate-600">{step.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Assets and Code Section */}
              {((metadata?.assets && metadata.assets.length > 0) || (metadata?.codeExamples && metadata.codeExamples.length > 0)) && (
                <Card className="bg-slate-50 border-slate-200">
                  <CardContent className="p-0">
                    <Tabs defaultValue="assets" className="w-full">
                      <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="assets" className="flex items-center space-x-2">
                          <Download className="w-4 h-4" />
                          <span>Assets & Budget</span>
                        </TabsTrigger>
                        <TabsTrigger value="code" className="flex items-center space-x-2">
                          <Code className="w-4 h-4" />
                          <span>Complete Code</span>
                        </TabsTrigger>
                      </TabsList>

                      <TabsContent value="assets" className="p-5 space-y-4">
                        {metadata?.assets && metadata.assets.length > 0 && (
                          <>
                            <div className="flex items-center justify-between mb-4">
                              <h4 className="font-semibold text-slate-900 flex items-center">
                                <Download className="text-emerald-600 w-4 h-4 mr-2" />
                                Project Assets
                                <Badge variant="outline" className="ml-2">
                                  {filteredAssets.length > 0 ? filteredAssets.length : metadata.assets.length} items
                                </Badge>
                              </h4>
                              <AssetFilterPanel
                                assets={metadata.assets}
                                onFilteredAssetsChange={setFilteredAssets}
                                isOpen={isFilterOpen}
                                onToggle={() => setIsFilterOpen(!isFilterOpen)}
                              />
                            </div>

                            <div className="grid gap-4">
                              {(filteredAssets.length > 0 ? filteredAssets : metadata.assets).map((asset, index) => (
                                <Card key={index} className="bg-white border-slate-200">
                                  <CardContent className="p-4">
                                    <div className="flex items-start justify-between mb-2">
                                      <div className="flex items-center space-x-2">
                                        <h5 className="font-medium text-slate-900">{asset.name}</h5>
                                        {asset.essential && (
                                          <Badge variant="destructive" className="text-xs">Essential</Badge>
                                        )}
                                      </div>
                                      <Badge 
                                        variant={asset.priceValue === 0 ? 'secondary' : 'outline'}
                                        className={asset.priceValue === 0 ? 'bg-green-100 text-green-700' : ''}
                                      >
                                        {asset.price}
                                      </Badge>
                                    </div>
                                    <p className="text-sm text-slate-600 mb-3">{asset.description}</p>
                                    <div className="flex items-center justify-between">
                                      <Badge variant="outline" className="text-xs capitalize">
                                        {asset.category}
                                      </Badge>
                                      <div className="flex space-x-2">
                                        <Button
                                          variant="link"
                                          size="sm"
                                          className="h-auto p-0 text-emerald-600 hover:text-emerald-700"
                                          onClick={() => window.open(asset.url, '_blank')}
                                          data-testid={`link-asset-${index}`}
                                        >
                                          <ExternalLink className="w-3 h-3 mr-1" />
                                          Asset Store
                                        </Button>
                                        {asset.alternatives && asset.alternatives.length > 0 && (
                                          <Button
                                            variant="link"
                                            size="sm"
                                            className="h-auto p-0 text-blue-600 hover:text-blue-700"
                                            data-testid={`button-alternatives-${index}`}
                                          >
                                            {asset.alternatives.length} alternatives
                                          </Button>
                                        )}
                                      </div>
                                    </div>
                                    
                                    {/* Alternatives */}
                                    {asset.alternatives && asset.alternatives.length > 0 && (
                                      <div className="mt-3 pt-3 border-t border-slate-200">
                                        <p className="text-xs font-medium text-slate-700 mb-2">Budget Alternatives:</p>
                                        <div className="grid grid-cols-1 gap-2">
                                          {asset.alternatives.map((alt: any, altIndex: number) => (
                                            <div key={altIndex} className="flex items-center justify-between text-xs bg-slate-50 p-2 rounded">
                                              <span className="text-slate-800">{alt.name}</span>
                                              <div className="flex items-center space-x-2">
                                                <Badge 
                                                  variant={alt.priceValue === 0 ? 'secondary' : 'outline'}
                                                  className={`text-xs ${alt.priceValue === 0 ? 'bg-green-100 text-green-700' : ''}`}
                                                >
                                                  {alt.price}
                                                </Badge>
                                                <Button
                                                  variant="link"
                                                  size="sm"
                                                  className="h-auto p-0 text-blue-600"
                                                  onClick={() => window.open(alt.url, '_blank')}
                                                >
                                                  <ExternalLink className="w-3 h-3" />
                                                </Button>
                                              </div>
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                    )}
                                  </CardContent>
                                </Card>
                              ))}
                            </div>

                            {/* Budget Summary */}
                            <Card className="bg-blue-50 border-blue-200">
                              <CardContent className="p-4">
                                <h5 className="font-medium text-blue-900 mb-2">Budget Summary</h5>
                                <div className="space-y-1 text-sm">
                                  <div className="flex justify-between">
                                    <span>Essential Assets:</span>
                                    <span className="font-medium">
                                      ${metadata.assets.filter(a => a.essential).reduce((sum, a) => sum + a.priceValue, 0).toFixed(2)}
                                    </span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span>Total Project Cost:</span>
                                    <span className="font-medium">
                                      ${metadata.assets.reduce((sum, a) => sum + a.priceValue, 0).toFixed(2)}
                                    </span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span>Free Alternatives Available:</span>
                                    <span className="font-medium text-green-700">
                                      {metadata.assets.filter(a => a.alternatives?.some(alt => alt.priceValue === 0)).length} assets
                                    </span>
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          </>
                        )}
                      </TabsContent>

                      <TabsContent value="code" className="p-5 space-y-4">
                        {metadata?.codeExamples && metadata.codeExamples.length > 0 ? (
                          <div className="space-y-4">
                            <h4 className="font-semibold text-slate-900 flex items-center mb-4">
                              <Code className="text-purple-600 w-4 h-4 mr-2" />
                              Complete Code Files
                              <Badge variant="outline" className="ml-2">
                                {metadata.codeExamples.length} files
                              </Badge>
                            </h4>
                            
                            {metadata.codeExamples.map((codeEx, index) => (
                              <Card key={index} className="bg-slate-900 border-slate-700">
                                <CardContent className="p-5">
                                  <div className="flex items-center justify-between mb-4">
                                    <div>
                                      <h5 className="font-semibold text-white flex items-center">
                                        <Code className="text-purple-400 w-4 h-4 mr-2" />
                                        {codeEx.fileName}
                                      </h5>
                                      <p className="text-sm text-slate-300 mt-1">{codeEx.description}</p>
                                      <Badge variant="outline" className="mt-2 text-xs border-slate-600 text-slate-400">
                                        {codeEx.category}
                                      </Badge>
                                    </div>
                                    <Button
                                      variant="secondary"
                                      size="sm"
                                      className="bg-slate-700 hover:bg-slate-600 text-white"
                                      onClick={() => handleCopyCode(codeEx.code)}
                                      data-testid={`button-copy-code-${index}`}
                                    >
                                      <Copy className="w-3 h-3 mr-1" />
                                      Copy
                                    </Button>
                                  </div>
                                  <pre className="text-sm text-slate-300 overflow-x-auto bg-slate-800 p-4 rounded border border-slate-600">
                                    <code>{codeEx.code}</code>
                                  </pre>
                                </CardContent>
                              </Card>
                            ))}
                          </div>
                        ) : metadata?.codeExample ? (
                          <Card className="bg-slate-900 border-slate-700">
                            <CardContent className="p-5">
                              <div className="flex items-center justify-between mb-4">
                                <h4 className="font-semibold text-white flex items-center">
                                  <Code className="text-purple-400 w-4 h-4 mr-2" />
                                  {metadata.codeExample.title}
                                </h4>
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  className="bg-slate-700 hover:bg-slate-600 text-white"
                                  onClick={() => handleCopyCode(metadata.codeExample!.code)}
                                  data-testid="button-copy-main-code"
                                >
                                  <Copy className="w-3 h-3 mr-1" />
                                  Copy
                                </Button>
                              </div>
                              <pre className="text-sm text-slate-300 overflow-x-auto">
                                <code>{metadata.codeExample.code}</code>
                              </pre>
                            </CardContent>
                          </Card>
                        ) : (
                          <div className="text-center text-slate-500 py-8">
                            <Code className="w-12 h-12 mx-auto mb-4 text-slate-400" />
                            <p>No code examples available for this response.</p>
                          </div>
                        )}
                      </TabsContent>
                    </Tabs>
                  </CardContent>
                </Card>
              )}

              {/* Code Example */}
              {metadata?.codeExample && (
                <Card className="bg-slate-900 border-slate-700">
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-semibold text-white flex items-center">
                        <Code className="text-ai-primary w-4 h-4 mr-2" />
                        {metadata.codeExample.title}
                      </h4>
                      <Button
                        variant="secondary"
                        size="sm"
                        className="bg-slate-700 hover:bg-slate-600 text-white"
                        onClick={() => handleCopyCode(metadata.codeExample!.code)}
                        data-testid="button-copy-code"
                      >
                        <Copy className="w-3 h-3 mr-1" />
                        Copy
                      </Button>
                    </div>
                    <pre className="text-sm text-slate-300 overflow-x-auto">
                      <code>{metadata.codeExample.code}</code>
                    </pre>
                  </CardContent>
                </Card>
              )}

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3 pt-2">
                <Button 
                  className="bg-blue-600 hover:bg-blue-700"
                  data-testid="button-continue-conversation"
                >
                  <ArrowRight className="w-4 h-4 mr-2" />
                  Continue Conversation
                </Button>
                <Button 
                  className="bg-emerald-600 hover:bg-emerald-700"
                  data-testid="button-export-plan"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Export Development Plan
                </Button>
                <Button 
                  variant="outline"
                  data-testid="button-ask-followup"
                >
                  <HelpCircle className="w-4 h-4 mr-2" />
                  Ask Follow-up
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  };

  const renderWelcomeMessage = () => (
    <div className="max-w-4xl mx-auto p-6">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-ai-primary rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Gamepad className="text-white w-8 h-8" />
        </div>
        <h2 className="text-2xl font-semibold text-slate-900 mb-2">Welcome to Unity AI Assistant</h2>
        <p className="text-slate-600 max-w-md mx-auto">
          I'll help you create amazing games in Unity with step-by-step guidance, asset recommendations, and code examples.
        </p>
      </div>

      {/* Example Prompts */}
      <div className="grid md:grid-cols-2 gap-4 mb-8">
        <Button
          variant="ghost"
          className="text-left p-4 h-auto border border-slate-200 hover:border-blue-300 hover:bg-blue-50"
          onClick={() => useExamplePrompt("How do I create a 2D platformer with limited levels? I want a structured progression system for beginners.")}
          data-testid="button-prompt-platformer"
        >
          <div className="flex items-start space-x-3">
            <Play className="text-blue-600 w-5 h-5 mt-1" />
            <div>
              <p className="font-medium text-slate-900 group-hover:text-blue-900">Create a 2D Platformer</p>
              <p className="text-sm text-slate-600 mt-1">Build a structured level-based platformer game</p>
            </div>
          </div>
        </Button>

        <Button
          variant="ghost"
          className="text-left p-4 h-auto border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50"
          onClick={() => useExamplePrompt("Help me build an open-world RPG with character systems, inventory, and a large explorable world.")}
          data-testid="button-prompt-rpg"
        >
          <div className="flex items-start space-x-3">
            <Crown className="text-emerald-600 w-5 h-5 mt-1" />
            <div>
              <p className="font-medium text-slate-900 group-hover:text-emerald-900">Build an Open-World RPG</p>
              <p className="text-sm text-slate-600 mt-1">Create expansive worlds with character progression</p>
            </div>
          </div>
        </Button>

        <Button
          variant="ghost"
          className="text-left p-4 h-auto border border-slate-200 hover:border-purple-300 hover:bg-purple-50"
          onClick={() => useExamplePrompt("What are the best practices for creating a sandbox mobile game where players can build and create?")}
          data-testid="button-prompt-mobile"
        >
          <div className="flex items-start space-x-3">
            <Smartphone className="text-purple-600 w-5 h-5 mt-1" />
            <div>
              <p className="font-medium text-slate-900 group-hover:text-purple-900">Sandbox Mobile Game</p>
              <p className="text-sm text-slate-600 mt-1">Build creative construction and building games</p>
            </div>
          </div>
        </Button>

        <Button
          variant="ghost"
          className="text-left p-4 h-auto border border-slate-200 hover:border-orange-300 hover:bg-orange-50"
          onClick={() => useExamplePrompt("I need to create a linear story-driven game. What assets and development approach should I use for a medium-scope project?")}
          data-testid="button-prompt-assets"
        >
          <div className="flex items-start space-x-3">
            <Box className="text-orange-600 w-5 h-5 mt-1" />
            <div>
              <p className="font-medium text-slate-900 group-hover:text-orange-900">Linear Story Game</p>
              <p className="text-sm text-slate-600 mt-1">Develop narrative-focused experiences with clear progression</p>
            </div>
          </div>
        </Button>
      </div>
    </div>
  );

  return (
    <div className="flex-1 flex flex-col min-w-0">
      
      {/* Mobile Header */}
      <div className="lg:hidden flex items-center justify-between p-4 bg-white border-b border-slate-200">
        <Button 
          variant="ghost" 
          size="icon"
          onClick={onMobileMenuToggle}
          data-testid="button-toggle-sidebar"
        >
          <Menu className="w-4 h-4 text-slate-600" />
        </Button>
        <h1 className="text-lg font-semibold text-slate-900">Unity AI Assistant</h1>
        <Button variant="ghost" size="icon" data-testid="button-new-chat-mobile">
          <Plus className="w-4 h-4 text-slate-600" />
        </Button>
      </div>

      {/* Chat Messages Container */}
      <ScrollArea 
        className="flex-1 scrollbar-thin" 
        ref={scrollRef}
        data-testid="chat-container"
      >
        {!currentConversationId ? (
          renderWelcomeMessage()
        ) : messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center text-slate-500">
              <p>Start your conversation by typing a message below.</p>
            </div>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto px-6 pb-6 space-y-6">
            {messages.map((message) => (
              <div key={message.id}>
                {message.role === 'user' ? (
                  <div className="flex justify-end">
                    <div className="max-w-2xl bg-blue-600 text-white rounded-2xl rounded-br-lg px-4 py-3">
                      <p>{message.content}</p>
                    </div>
                  </div>
                ) : (
                  renderAIMessage(message)
                )}
              </div>
            ))}
            
            {/* Loading State */}
            {isLoading && (
              <div className="flex justify-start">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-ai-primary to-purple-600 rounded-full flex items-center justify-center">
                    <Bot className="text-white w-4 h-4" />
                  </div>
                  <Card className="rounded-2xl rounded-tl-lg border border-slate-200">
                    <CardContent className="px-4 py-3">
                      <div className="flex items-center space-x-2">
                        <div className="flex space-x-1">
                          <div className="w-2 h-2 bg-ai-primary rounded-full animate-pulse-dots"></div>
                          <div className="w-2 h-2 bg-ai-primary rounded-full animate-pulse-dots"></div>
                          <div className="w-2 h-2 bg-ai-primary rounded-full animate-pulse-dots"></div>
                        </div>
                        <span className="text-sm text-slate-600">Thinking...</span>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}
          </div>
        )}
      </ScrollArea>

      {/* Chat Input */}
      <div className="border-t border-slate-200 bg-white p-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-end space-x-4">
            <div className="flex-1 relative">
              <Textarea
                ref={textareaRef}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                className="resize-none rounded-xl border border-slate-300 px-4 py-3 pr-12 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder-slate-500 auto-resize"
                rows={1}
                placeholder="Ask me anything about Unity game development..."
                disabled={isLoading || !currentConversationId}
                data-testid="input-chat-message"
              />
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-3 bottom-3 text-slate-400 hover:text-blue-600"
                data-testid="button-attach-file"
              >
                <Paperclip className="w-4 h-4" />
              </Button>
            </div>
            <Button
              onClick={handleSendMessage}
              disabled={!inputValue.trim() || isLoading || !currentConversationId}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
              data-testid="button-send-message"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
          
          {/* Quick Actions Bar */}
          <div className="flex items-center justify-between mt-4">
            <div className="flex space-x-2">
              <Button
                variant="secondary"
                size="sm"
                className="bg-slate-100 hover:bg-slate-200"
                onClick={() => useExamplePrompt("I'm having trouble with my player movement script. Can you help debug it?")}
                data-testid="button-quick-troubleshoot"
              >
                <Bug className="w-3 h-3 mr-1" />
                Troubleshoot
              </Button>
              <Button
                variant="secondary"
                size="sm"
                className="bg-slate-100 hover:bg-slate-200"
                onClick={() => useExamplePrompt("How can I optimize my game's performance? It's running slowly on mobile.")}
                data-testid="button-quick-optimize"
              >
                <Gauge className="w-3 h-3 mr-1" />
                Optimize
              </Button>
              <Button
                variant="secondary"
                size="sm"
                className="bg-slate-100 hover:bg-slate-200"
                onClick={() => useExamplePrompt("I need asset recommendations for my current project.")}
                data-testid="button-quick-assets"
              >
                <Box className="w-3 h-3 mr-1" />
                Find Assets
              </Button>
            </div>
            <div className="text-xs text-slate-500 hidden sm:block">
              Press <kbd className="px-1 py-0.5 bg-slate-200 rounded text-slate-700">Enter</kbd> to send, 
              <kbd className="px-1 py-0.5 bg-slate-200 rounded text-slate-700 ml-1">Shift+Enter</kbd> for new line
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
