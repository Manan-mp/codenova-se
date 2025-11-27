import { useState } from "react";
import { Search, BookOpen, ExternalLink, Sparkles, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface LearningResource {
  title: string;
  description: string;
  url: string;
  source: string;
  type: "tutorial" | "documentation" | "example";
}

interface AIExplanation {
  explanation: string;
  suggestions: string[];
  relatedTopics: string[];
}

interface LearningPanelProps {
  currentLanguage: string;
  currentCode: string;
  currentError?: string;
}

export function LearningPanel({ currentLanguage, currentCode, currentError }: LearningPanelProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [resources, setResources] = useState<LearningResource[]>([]);
  const [aiHelp, setAiHelp] = useState<AIExplanation | null>(null);
  const { toast } = useToast();

  const searchMutation = useMutation({
    mutationFn: async (query: string) => {
      return await apiRequest<LearningResource[]>("POST", "/api/search-resources", {
        query,
        language: currentLanguage,
      });
    },
    onSuccess: (data) => {
      setResources(data);
    },
    onError: () => {
      toast({
        title: "Search failed",
        description: "Unable to find resources. Please try again.",
        variant: "destructive",
      });
    },
  });

  const aiHelpMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest<AIExplanation>("POST", "/api/ai-help", {
        code: currentCode,
        language: currentLanguage,
        error: currentError,
      });
    },
    onSuccess: (data) => {
      setAiHelp(data);
    },
    onError: () => {
      toast({
        title: "AI Help unavailable",
        description: "Unable to get AI assistance. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      searchMutation.mutate(searchQuery);
    }
  };

  const getSourceColor = (source: string) => {
    switch (source.toLowerCase()) {
      case "mdn":
        return "bg-primary/10 text-primary";
      case "geeksforgeeks":
        return "bg-success/10 text-success dark:text-success";
      case "stackoverflow":
        return "bg-warning/10 text-warning dark:text-warning";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  return (
    <div
      className="h-full flex flex-col bg-card"
      role="complementary"
      aria-label="Learning resources panel"
      data-testid="learning-panel"
    >
      <Tabs defaultValue="search" className="flex-1 flex flex-col">
        <div className="px-4 py-2 border-b">
          <TabsList className="w-full">
            <TabsTrigger value="search" className="flex-1 gap-1">
              <BookOpen className="h-4 w-4" />
              Resources
            </TabsTrigger>
            <TabsTrigger value="ai" className="flex-1 gap-1">
              <Sparkles className="h-4 w-4" />
              AI Help
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="search" className="flex-1 mt-0 flex flex-col">
          <form onSubmit={handleSearch} className="p-4 border-b">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder={`Search ${currentLanguage} tutorials...`}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                  aria-label="Search tutorials and documentation"
                  data-testid="input-search-resources"
                />
              </div>
              <Button
                type="submit"
                disabled={searchMutation.isPending}
                data-testid="button-search"
              >
                {searchMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Search"
                )}
              </Button>
            </div>
          </form>

          <ScrollArea className="flex-1">
            <div className="p-4 space-y-4">
              {searchMutation.isPending ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <Loader2 className="h-8 w-8 animate-spin mb-4" />
                  <p>Searching resources...</p>
                </div>
              ) : resources.length > 0 ? (
                resources.map((resource, index) => (
                  <Card
                    key={index}
                    className="hover-elevate"
                    data-testid={`card-resource-${index}`}
                  >
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle className="text-base">{resource.title}</CardTitle>
                        <Badge variant="secondary" className={getSourceColor(resource.source)}>
                          {resource.source}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <CardDescription className="line-clamp-2 mb-3">
                        {resource.description}
                      </CardDescription>
                      <a
                        href={resource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
                      >
                        View Full Article
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p className="font-medium mb-2">Find Learning Resources</p>
                  <p className="text-sm">
                    Search for tutorials, documentation, and examples to help you code.
                  </p>
                </div>
              )}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="ai" className="flex-1 mt-0 flex flex-col">
          <div className="p-4 border-b">
            <Button
              onClick={() => aiHelpMutation.mutate()}
              disabled={aiHelpMutation.isPending || !currentCode.trim()}
              className="w-full gap-2"
              data-testid="button-get-ai-help"
            >
              {aiHelpMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Get AI Help
                </>
              )}
            </Button>
            {currentError && (
              <p className="mt-2 text-sm text-destructive">
                Error detected - AI will help explain and fix it
              </p>
            )}
          </div>

          <ScrollArea className="flex-1">
            <div className="p-4">
              {aiHelpMutation.isPending ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <Loader2 className="h-8 w-8 animate-spin mb-4" />
                  <p>AI is analyzing your code...</p>
                </div>
              ) : aiHelp ? (
                <div className="space-y-6">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base flex items-center gap-2">
                        <Sparkles className="h-4 w-4 text-primary" />
                        Explanation
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">
                        {aiHelp.explanation}
                      </p>
                    </CardContent>
                  </Card>

                  {aiHelp.suggestions.length > 0 && (
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-base">Suggestions</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2">
                          {aiHelp.suggestions.map((suggestion, index) => (
                            <li key={index} className="text-sm flex items-start gap-2">
                              <span className="text-primary mt-1">•</span>
                              <span>{suggestion}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  )}

                  {aiHelp.relatedTopics.length > 0 && (
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-base">Related Topics</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="flex flex-wrap gap-2">
                          {aiHelp.relatedTopics.map((topic, index) => (
                            <Badge
                              key={index}
                              variant="secondary"
                              className="cursor-pointer hover-elevate"
                              onClick={() => {
                                setSearchQuery(topic);
                                searchMutation.mutate(topic);
                              }}
                            >
                              {topic}
                            </Badge>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  <Button
                    variant="outline"
                    onClick={() => aiHelpMutation.mutate()}
                    className="w-full gap-2"
                    data-testid="button-refresh-ai-analysis"
                  >
                    <RefreshCw className="h-4 w-4" />
                    Refresh Analysis
                  </Button>
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <Sparkles className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p className="font-medium mb-2">AI-Powered Assistance</p>
                  <p className="text-sm">
                    Click "Get AI Help" to get explanations, suggestions, and learn about your code.
                  </p>
                </div>
              )}
            </div>
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </div>
  );
}
