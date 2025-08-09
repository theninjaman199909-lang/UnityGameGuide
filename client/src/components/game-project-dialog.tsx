import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";
import { Rocket, Gamepad, Crown, Smartphone, Zap, Target, Map, Users } from "lucide-react";

interface GameProjectDialogProps {
  onProjectCreated?: (projectId: string) => void;
  children: React.ReactNode;
}

const gameTypes = [
  { id: '2d-platformer', name: '2D Platformer', icon: Gamepad, description: 'Side-scrolling action games with jumping mechanics' },
  { id: 'rpg', name: 'RPG', icon: Crown, description: 'Role-playing games with character progression' },
  { id: 'mobile', name: 'Mobile Game', icon: Smartphone, description: 'Touch-friendly games optimized for mobile devices' },
  { id: 'fps', name: 'First Person Shooter', icon: Zap, description: 'Action games from first-person perspective' },
  { id: 'puzzle', name: 'Puzzle Game', icon: Target, description: 'Logic and problem-solving games' },
  { id: 'strategy', name: 'Strategy', icon: Map, description: 'Planning and tactical decision-making games' },
];

const worldTypes = [
  { id: 'open-world', name: 'Open World', description: 'Large explorable environments with freedom of movement' },
  { id: 'limited', name: 'Limited Areas', description: 'Contained levels or areas with clear boundaries' },
  { id: 'linear', name: 'Linear', description: 'Structured progression through predetermined paths' },
  { id: 'sandbox', name: 'Sandbox', description: 'Player-driven creation and interaction systems' },
];

const scopes = [
  { id: 'small', name: 'Small', description: 'Solo developer, 1-3 months, simple mechanics', teamSize: '1 person' },
  { id: 'medium', name: 'Medium', description: 'Small team, 3-6 months, moderate complexity', teamSize: '2-3 people' },
  { id: 'large', name: 'Large', description: 'Team project, 6-12 months, advanced systems', teamSize: '3-5 people' },
  { id: 'massive', name: 'Massive', description: 'Large team, 1+ years, AAA-level complexity', teamSize: '5+ people' },
];

export default function GameProjectDialog({ onProjectCreated, children }: GameProjectDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedGameType, setSelectedGameType] = useState<string>('');
  const [selectedWorldType, setSelectedWorldType] = useState<string>('');
  const [selectedScope, setSelectedScope] = useState<string>('');
  const [prompt, setPrompt] = useState('');
  const { toast } = useToast();

  const generateProjectMutation = useMutation({
    mutationFn: async () => {
      if (!selectedGameType || !prompt.trim()) {
        throw new Error("Please select a game type and provide a description");
      }
      
      const response = await apiRequest("POST", "/api/projects/generate", {
        gameType: selectedGameType,
        prompt: prompt.trim(),
        worldType: selectedWorldType || undefined,
        scope: selectedScope || undefined,
      });
      return await response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      if (data.project && onProjectCreated) {
        onProjectCreated(data.project.id);
      }
      toast({
        title: "Project Created!",
        description: "Your game development roadmap is ready.",
      });
      setIsOpen(false);
      resetForm();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to generate project. Please try again.",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setSelectedGameType('');
    setSelectedWorldType('');
    setSelectedScope('');
    setPrompt('');
  };

  const selectedGameTypeInfo = gameTypes.find(gt => gt.id === selectedGameType);
  const selectedWorldTypeInfo = worldTypes.find(wt => wt.id === selectedWorldType);
  const selectedScopeInfo = scopes.find(s => s.id === selectedScope);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      setIsOpen(open);
      if (!open) resetForm();
    }}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Rocket className="w-5 h-5 text-blue-600" />
            <span>Create New Game Project</span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Game Type Selection */}
          <div>
            <Label className="text-base font-semibold mb-3 block">Game Type</Label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {gameTypes.map((type) => (
                <Card
                  key={type.id}
                  className={`cursor-pointer transition-all ${
                    selectedGameType === type.id
                      ? 'ring-2 ring-blue-500 bg-blue-50 border-blue-300'
                      : 'hover:border-slate-300 hover:bg-slate-50'
                  }`}
                  onClick={() => setSelectedGameType(type.id)}
                  data-testid={`card-game-type-${type.id}`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-3 mb-2">
                      <type.icon className="w-5 h-5 text-blue-600" />
                      <span className="font-medium text-sm">{type.name}</span>
                    </div>
                    <p className="text-xs text-slate-600">{type.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* World Type Selection */}
          <div>
            <Label className="text-base font-semibold mb-3 block">World Design (Optional)</Label>
            <div className="grid grid-cols-2 gap-3">
              {worldTypes.map((worldType) => (
                <Card
                  key={worldType.id}
                  className={`cursor-pointer transition-all ${
                    selectedWorldType === worldType.id
                      ? 'ring-2 ring-emerald-500 bg-emerald-50 border-emerald-300'
                      : 'hover:border-slate-300 hover:bg-slate-50'
                  }`}
                  onClick={() => setSelectedWorldType(
                    selectedWorldType === worldType.id ? '' : worldType.id
                  )}
                  data-testid={`card-world-type-${worldType.id}`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-sm">{worldType.name}</span>
                      {selectedWorldType === worldType.id && (
                        <Badge variant="secondary" className="bg-emerald-100 text-emerald-700">Selected</Badge>
                      )}
                    </div>
                    <p className="text-xs text-slate-600">{worldType.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Project Scope Selection */}
          <div>
            <Label className="text-base font-semibold mb-3 block">Project Scope (Optional)</Label>
            <div className="grid grid-cols-2 gap-3">
              {scopes.map((scope) => (
                <Card
                  key={scope.id}
                  className={`cursor-pointer transition-all ${
                    selectedScope === scope.id
                      ? 'ring-2 ring-purple-500 bg-purple-50 border-purple-300'
                      : 'hover:border-slate-300 hover:bg-slate-50'
                  }`}
                  onClick={() => setSelectedScope(
                    selectedScope === scope.id ? '' : scope.id
                  )}
                  data-testid={`card-scope-${scope.id}`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-sm">{scope.name}</span>
                      <Badge variant="outline" className="text-xs">{scope.teamSize}</Badge>
                    </div>
                    <p className="text-xs text-slate-600">{scope.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Project Description */}
          <div>
            <Label htmlFor="project-prompt" className="text-base font-semibold mb-3 block">
              Describe Your Game Idea
            </Label>
            <Textarea
              id="project-prompt"
              placeholder="Describe what kind of game you want to create. Include gameplay mechanics, themes, target audience, or any specific features you have in mind..."
              className="min-h-[120px] resize-none"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              data-testid="textarea-game-prompt"
            />
          </div>

          {/* Selection Summary */}
          {(selectedGameType || selectedWorldType || selectedScope) && (
            <Card className="bg-slate-50 border-slate-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Project Summary</CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-2">
                  {selectedGameTypeInfo && (
                    <div className="flex items-center space-x-2">
                      <selectedGameTypeInfo.icon className="w-4 h-4 text-blue-600" />
                      <span className="text-sm"><strong>Type:</strong> {selectedGameTypeInfo.name}</span>
                    </div>
                  )}
                  {selectedWorldTypeInfo && (
                    <div className="flex items-center space-x-2">
                      <Map className="w-4 h-4 text-emerald-600" />
                      <span className="text-sm"><strong>World:</strong> {selectedWorldTypeInfo.name}</span>
                    </div>
                  )}
                  {selectedScopeInfo && (
                    <div className="flex items-center space-x-2">
                      <Users className="w-4 h-4 text-purple-600" />
                      <span className="text-sm"><strong>Scope:</strong> {selectedScopeInfo.name} ({selectedScopeInfo.teamSize})</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Action Buttons */}
          <div className="flex justify-end space-x-3 pt-4">
            <Button
              variant="outline"
              onClick={() => setIsOpen(false)}
              data-testid="button-cancel-project"
            >
              Cancel
            </Button>
            <Button
              onClick={() => generateProjectMutation.mutate()}
              disabled={!selectedGameType || !prompt.trim() || generateProjectMutation.isPending}
              data-testid="button-create-project"
            >
              {generateProjectMutation.isPending ? (
                <>
                  <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                  Creating Project...
                </>
              ) : (
                <>
                  <Rocket className="w-4 h-4 mr-2" />
                  Create Project
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}