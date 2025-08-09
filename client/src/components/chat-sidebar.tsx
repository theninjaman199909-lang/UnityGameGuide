import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Conversation } from "@shared/schema";
import { Gamepad, Plus, Rocket, Box, User, Settings } from "lucide-react";
import GameProjectDialog from "@/components/game-project-dialog";

interface ChatSidebarProps {
  currentConversationId?: string;
  onConversationSelect: (id: string) => void;
  onNewConversation: () => void;
  onQuickStart: () => void;
  onAssetRecommendations: () => void;
  isMobileMenuOpen: boolean;
  onMobileMenuToggle: () => void;
}

export default function ChatSidebar({
  currentConversationId,
  onConversationSelect,
  onNewConversation,
  onQuickStart,
  onAssetRecommendations,
  isMobileMenuOpen,
}: ChatSidebarProps) {
  const { data: conversations = [], isLoading } = useQuery<Conversation[]>({
    queryKey: ["/api/conversations"],
  });

  const formatRelativeTime = (date: Date | string) => {
    const now = new Date();
    const messageDate = new Date(date);
    const diffInHours = Math.floor((now.getTime() - messageDate.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return "Just now";
    if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
    
    return messageDate.toLocaleDateString();
  };

  return (
    <div className={`${isMobileMenuOpen ? 'flex' : 'hidden'} lg:flex lg:w-80 lg:flex-col bg-white border-r border-slate-200`}>
      {/* Logo and Header */}
      <div className="flex items-center justify-between p-6 border-b border-slate-200">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-ai-primary rounded-lg flex items-center justify-center">
            <Gamepad className="text-white w-4 h-4" />
          </div>
          <h1 className="text-xl font-semibold text-slate-900">Unity AI Assistant</h1>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={onNewConversation}
          data-testid="button-new-chat"
          className="hover:bg-slate-100"
        >
          <Plus className="w-4 h-4 text-slate-600" />
        </Button>
      </div>

      {/* Quick Actions */}
      <div className="p-4 border-b border-slate-200">
        <h3 className="text-sm font-medium text-slate-900 mb-3">Quick Start</h3>
        <div className="space-y-2">
          <GameProjectDialog onProjectCreated={(projectId) => console.log('Project created:', projectId)}>
            <Button
              variant="ghost"
              className="w-full justify-start p-3 h-auto bg-blue-50 hover:bg-blue-100 border border-blue-200 text-left"
              data-testid="button-quick-start"
            >
              <div className="flex items-center space-x-3">
                <Rocket className="w-4 h-4 text-blue-600" />
                <div>
                  <p className="text-sm font-medium text-blue-900">Start New Game</p>
                  <p className="text-xs text-blue-700">Get a complete roadmap with world options</p>
                </div>
              </div>
            </Button>
          </GameProjectDialog>
          
          <Button
            variant="ghost"
            className="w-full justify-start p-3 h-auto hover:bg-slate-100 text-left"
            onClick={onAssetRecommendations}
            data-testid="button-asset-recommendations"
          >
            <div className="flex items-center space-x-3">
              <Box className="w-4 h-4 text-slate-600" />
              <div>
                <p className="text-sm font-medium text-slate-900">Asset Recommendations</p>
                <p className="text-xs text-slate-600">Find the perfect assets</p>
              </div>
            </div>
          </Button>
        </div>
      </div>

      {/* Chat History */}
      <div className="flex-1 p-4 overflow-hidden">
        <h3 className="text-sm font-medium text-slate-900 mb-3">Recent Conversations</h3>
        <ScrollArea className="h-full scrollbar-thin">
          {isLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="p-3 rounded-lg bg-slate-100 animate-pulse">
                  <div className="h-4 bg-slate-200 rounded mb-2"></div>
                  <div className="h-3 bg-slate-200 rounded w-3/4"></div>
                </div>
              ))}
            </div>
          ) : conversations.length === 0 ? (
            <div className="text-center text-slate-500 text-sm py-8">
              No conversations yet.<br />Start your first chat!
            </div>
          ) : (
            <div className="space-y-2">
              {conversations.map((conversation) => (
                <Button
                  key={conversation.id}
                  variant="ghost"
                  className={`w-full text-left p-3 h-auto justify-start hover:bg-slate-100 ${
                    currentConversationId === conversation.id ? 'bg-blue-50 border border-blue-200' : ''
                  }`}
                  onClick={() => onConversationSelect(conversation.id)}
                  data-testid={`button-conversation-${conversation.id}`}
                >
                  <div className="flex items-start justify-between w-full">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">{conversation.title}</p>
                      {conversation.preview && (
                        <p className="text-xs text-slate-600 truncate mt-1">{conversation.preview}</p>
                      )}
                      <p className="text-xs text-slate-500 mt-1">
                        {formatRelativeTime(conversation.updatedAt)}
                      </p>
                    </div>
                  </div>
                </Button>
              ))}
            </div>
          )}
        </ScrollArea>
      </div>

      {/* User Profile */}
      <div className="p-4 border-t border-slate-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
            <User className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-900" data-testid="text-username">Unity Developer</p>
            <p className="text-xs text-slate-600">Free Plan</p>
          </div>
          <Button variant="ghost" size="icon" className="hover:bg-slate-100" data-testid="button-user-settings">
            <Settings className="w-4 h-4 text-slate-600" />
          </Button>
        </div>
      </div>
    </div>
  );
}
