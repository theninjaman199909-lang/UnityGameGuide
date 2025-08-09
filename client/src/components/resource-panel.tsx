import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { GameProject } from "@shared/schema";
import { 
  Book, 
  Store, 
  GraduationCap, 
  ArrowRight,
  ExternalLink,
  TrendingUp
} from "lucide-react";

type TabType = 'progress' | 'bookmarks' | 'docs';

export default function ResourcePanel() {
  const [activeTab, setActiveTab] = useState<TabType>('progress');
  
  const { data: projects = [] } = useQuery<GameProject[]>({
    queryKey: ["/api/projects"],
  });

  const currentProject = projects[0]; // Most recent project

  const skillLevels = [
    { name: 'Unity Basics', progress: 75, color: 'bg-emerald-500' },
    { name: '2D Development', progress: 45, color: 'bg-blue-500' },
    { name: 'C# Scripting', progress: 30, color: 'bg-orange-500' },
  ];

  const nextSteps = [
    {
      title: 'Set up player animation',
      description: 'Configure Animator Controller for movement states',
      priority: 'high'
    },
    {
      title: 'Add collectible items',
      description: 'Implement coins and power-ups system',
      priority: 'medium'
    },
  ];

  const quickLinks = [
    {
      title: 'Unity Documentation',
      icon: Book,
      color: 'text-blue-600',
      url: 'https://docs.unity3d.com/',
    },
    {
      title: 'Asset Store',
      icon: Store,
      color: 'text-emerald-600',
      url: 'https://assetstore.unity.com/',
    },
    {
      title: 'Unity Learn',
      icon: GraduationCap,
      color: 'text-purple-600',
      url: 'https://learn.unity.com/',
    },
  ];

  const renderProgressTab = () => (
    <div className="space-y-6">
      {currentProject ? (
        <div>
          <h3 className="text-sm font-semibold text-slate-900 mb-3">Current Project</h3>
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="p-4">
              <h4 className="font-medium text-blue-900 mb-2">{currentProject.title}</h4>
              <p className="text-sm text-blue-700 mb-3">
                {(currentProject.progress as any)?.completedSteps || 0} steps completed out of{' '}
                {(currentProject.progress as any)?.roadmap?.length || 0}
              </p>
              <Progress 
                value={
                  (currentProject.progress as any)?.roadmap?.length 
                    ? (((currentProject.progress as any).completedSteps || 0) / (currentProject.progress as any).roadmap.length) * 100
                    : 0
                } 
                className="mb-3" 
              />
              <Button
                variant="link"
                size="sm"
                className="h-auto p-0 text-blue-600 hover:text-blue-700"
                data-testid="button-view-progress"
              >
                View Details <ArrowRight className="w-3 h-3 ml-1" />
              </Button>
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="text-center text-slate-500 text-sm py-8">
          No active project.<br />Start a conversation to begin!
        </div>
      )}

      <div>
        <h3 className="text-sm font-semibold text-slate-900 mb-3">Next Steps</h3>
        <div className="space-y-3">
          {nextSteps.map((step, index) => (
            <Card key={index} className="border border-slate-200">
              <CardContent className="p-3">
                <div className="flex items-start space-x-3">
                  <div 
                    className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                      step.priority === 'high' ? 'bg-orange-400' : 'bg-slate-300'
                    }`}
                  />
                  <div>
                    <p className="text-sm font-medium text-slate-900">{step.title}</p>
                    <p className="text-xs text-slate-600 mt-1">{step.description}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-slate-900 mb-3">Skill Level</h3>
        <div className="space-y-3">
          {skillLevels.map((skill) => (
            <div key={skill.name}>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-slate-700">{skill.name}</span>
                <span className="text-slate-600">{skill.progress}%</span>
              </div>
              <Progress value={skill.progress} className="h-2" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderBookmarksTab = () => (
    <div className="text-center text-slate-500 text-sm py-8">
      <p>No saved items yet.</p>
      <p className="mt-2">Save important messages and resources here for quick access.</p>
    </div>
  );

  const renderDocsTab = () => (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-slate-900 mb-3">Popular Resources</h3>
        <div className="space-y-2">
          <Card className="border border-slate-200">
            <CardContent className="p-3">
              <h4 className="font-medium text-slate-900 mb-1">Unity Manual</h4>
              <p className="text-xs text-slate-600 mb-2">Complete guide to Unity features and workflows</p>
              <Button
                variant="link"
                size="sm"
                className="h-auto p-0 text-blue-600"
                onClick={() => window.open('https://docs.unity3d.com/Manual/', '_blank')}
              >
                <ExternalLink className="w-3 h-3 mr-1" />
                Read More
              </Button>
            </CardContent>
          </Card>
          
          <Card className="border border-slate-200">
            <CardContent className="p-3">
              <h4 className="font-medium text-slate-900 mb-1">C# Programming Guide</h4>
              <p className="text-xs text-slate-600 mb-2">Learn C# scripting for Unity development</p>
              <Button
                variant="link"
                size="sm"
                className="h-auto p-0 text-blue-600"
                onClick={() => window.open('https://docs.microsoft.com/dotnet/csharp/', '_blank')}
              >
                <ExternalLink className="w-3 h-3 mr-1" />
                Read More
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );

  return (
    <div className="hidden xl:flex xl:w-80 xl:flex-col bg-white border-l border-slate-200">
      {/* Panel Header */}
      <div className="p-6 border-b border-slate-200">
        <h2 className="text-lg font-semibold text-slate-900">Resources & Tools</h2>
      </div>

      {/* Tabbed Content */}
      <div className="flex-1 flex flex-col">
        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200">
          <Button
            variant="ghost"
            size="sm"
            className={`flex-1 rounded-none border-b-2 ${
              activeTab === 'progress' 
                ? 'text-blue-600 border-blue-600 bg-blue-50' 
                : 'text-slate-600 border-transparent hover:text-slate-900'
            }`}
            onClick={() => setActiveTab('progress')}
            data-testid="tab-progress"
          >
            Progress
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className={`flex-1 rounded-none border-b-2 ${
              activeTab === 'bookmarks' 
                ? 'text-blue-600 border-blue-600 bg-blue-50' 
                : 'text-slate-600 border-transparent hover:text-slate-900'
            }`}
            onClick={() => setActiveTab('bookmarks')}
            data-testid="tab-bookmarks"
          >
            Saved
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className={`flex-1 rounded-none border-b-2 ${
              activeTab === 'docs' 
                ? 'text-blue-600 border-blue-600 bg-blue-50' 
                : 'text-slate-600 border-transparent hover:text-slate-900'
            }`}
            onClick={() => setActiveTab('docs')}
            data-testid="tab-docs"
          >
            Docs
          </Button>
        </div>

        {/* Tab Content */}
        <ScrollArea className="flex-1 p-4 scrollbar-thin">
          {activeTab === 'progress' && renderProgressTab()}
          {activeTab === 'bookmarks' && renderBookmarksTab()}
          {activeTab === 'docs' && renderDocsTab()}
        </ScrollArea>
      </div>

      {/* Quick Links Footer */}
      <div className="p-4 border-t border-slate-200">
        <div className="space-y-2">
          {quickLinks.map((link) => (
            <Button
              key={link.title}
              variant="ghost"
              size="sm"
              className="w-full justify-start h-auto p-2 hover:bg-slate-50"
              onClick={() => window.open(link.url, '_blank')}
              data-testid={`link-${link.title.toLowerCase().replace(' ', '-')}`}
            >
              <link.icon className={`w-4 h-4 mr-2 ${link.color}`} />
              <span className="text-sm text-slate-600 hover:text-slate-900">{link.title}</span>
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
