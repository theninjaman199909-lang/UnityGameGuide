import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";
import ChatSidebar from "@/components/chat-sidebar";
import ChatInterface from "@/components/chat-interface";
import ResourcePanel from "@/components/resource-panel";
import GameProjectDialog from "@/components/game-project-dialog";

export default function Home() {
  const [currentConversationId, setCurrentConversationId] = useState<string>();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { toast } = useToast();

  const createConversationMutation = useMutation({
    mutationFn: async (title: string) => {
      const response = await apiRequest("POST", "/api/conversations", { title, preview: "" });
      return await response.json();
    },
    onSuccess: (newConversation) => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      setCurrentConversationId(newConversation.conversation.id);
      window.location.hash = `conversation-${newConversation.conversation.id}`;
      setIsMobileMenuOpen(false);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create conversation. Please try again.",
        variant: "destructive",
      });
    },
  });

  const generateProjectMutation = useMutation({
    mutationFn: async ({ gameType, prompt, worldType, scope }: { gameType: string; prompt: string; worldType?: string; scope?: string }) => {
      const response = await apiRequest("POST", "/api/projects/generate", { gameType, prompt, worldType, scope });
      return await response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      // Create a new conversation for this project
      if (data.project) {
        createConversationMutation.mutate(data.project.title);
      }
      toast({
        title: "Project Created!",
        description: "Your game development roadmap is ready.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to generate project. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleNewConversation = () => {
    // Clear current conversation to start fresh
    setCurrentConversationId(undefined);
    window.location.hash = '';
    setIsMobileMenuOpen(false);
  };

  const handleQuickStart = () => {
    // Quick start will now open the project dialog
    setIsProjectDialogOpen(true);
  };

  const [isProjectDialogOpen, setIsProjectDialogOpen] = useState(false);

  const handleProjectCreated = (projectId: string) => {
    // Create a new conversation for this project and switch to it
    const title = "Game Development Project";
    createConversationMutation.mutate(title);
  };

  const handleAssetRecommendations = () => {
    const title = "Asset Recommendations";
    createConversationMutation.mutate(title);
    // Pre-fill with asset recommendation prompt
    setTimeout(() => {
      const chatInput = document.querySelector('[data-testid="input-chat-message"]') as HTMLTextAreaElement;
      if (chatInput) {
        chatInput.value = "I need recommendations for high-quality assets for my Unity project. Can you suggest sprites, models, audio, and other resources?";
        chatInput.focus();
      }
    }, 500);
  };

  const handleConversationSelect = (id: string) => {
    setCurrentConversationId(id);
    window.location.hash = `conversation-${id}`;
    setIsMobileMenuOpen(false);
  };

  const handleMobileMenuToggle = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  // Handle conversation navigation via URL hash
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.slice(1);
      if (hash.startsWith('conversation-')) {
        const id = hash.replace('conversation-', '');
        setCurrentConversationId(id);
      } else if (hash === '') {
        setCurrentConversationId(undefined);
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Close mobile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isMobileMenuOpen && !(event.target as Element).closest('.lg\\:flex')) {
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isMobileMenuOpen]);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50" data-testid="main-layout">
      
      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-10 lg:hidden" 
          onClick={() => setIsMobileMenuOpen(false)}
          data-testid="mobile-overlay"
        />
      )}
      
      {/* Sidebar */}
      <div className={`${isMobileMenuOpen ? 'fixed inset-y-0 left-0 z-20' : 'hidden'} lg:relative lg:z-0`}>
        <ChatSidebar
          currentConversationId={currentConversationId}
          onConversationSelect={handleConversationSelect}
          onNewConversation={handleNewConversation}
          onQuickStart={handleQuickStart}
          onAssetRecommendations={handleAssetRecommendations}
          isMobileMenuOpen={isMobileMenuOpen}
          onMobileMenuToggle={handleMobileMenuToggle}
        />
      </div>



      {/* Main Content */}
      <ChatInterface
        currentConversationId={currentConversationId}
        onMobileMenuToggle={handleMobileMenuToggle}
      />

      {/* Resource Panel */}
      <ResourcePanel />
    </div>
  );
}
