/**
 * Visual Diagram Component
 * Shows how Query-Driven Sync solves the N+1 problem
 */

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, CheckCircle2, Zap } from "lucide-react";

export function QueryDrivenSyncDiagram() {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Traditional Approach */}
      <Card className="border-destructive/30 bg-destructive/5">
        <CardHeader>
          <div className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-destructive" />
            <CardTitle className="text-destructive">Traditional Approach</CardTitle>
          </div>
          <CardDescription>The N+1 Problem</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Step 1 */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="font-mono text-xs">
                Step 1
              </Badge>
              <span className="text-sm">Fetch Notes</span>
            </div>
            <div className="rounded-md bg-muted p-3">
              <code className="text-xs">GET /api/notes?limit=50</code>
              <div className="mt-2 text-xs text-muted-foreground">
                Returns 50 notes with collaborator IDs
              </div>
            </div>
          </div>

          {/* Step 2 */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="font-mono text-xs">
                Step 2
              </Badge>
              <span className="text-sm">Fetch Initial Collaborators</span>
            </div>
            <div className="rounded-md bg-muted p-3">
              <code className="text-xs">GET /api/users?limit=50</code>
              <div className="mt-2 text-xs text-muted-foreground">
                Returns users 1-50
              </div>
            </div>
          </div>

          {/* Step 3 - The Problem! */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant="destructive" className="font-mono text-xs">
                Step 3 - Problem!
              </Badge>
              <span className="text-sm font-semibold">Missing Collaborators</span>
            </div>
            <div className="space-y-2 rounded-md bg-destructive/10 p-3">
              <div className="text-xs font-semibold text-destructive">
                Note #4 references Collaborator #51 (not loaded!)
              </div>
              <code className="block text-xs">GET /api/users/51</code>
              <code className="block text-xs">GET /api/users/62</code>
              <code className="block text-xs">GET /api/users/73</code>
              <code className="block text-xs">GET /api/users/84</code>
              <code className="block text-xs">...</code>
              <div className="mt-2 text-xs text-destructive">
                😱 200+ requests to display 10 items!
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Query-Driven Sync Approach */}
      <Card className="border-primary/30 bg-primary/5">
        <CardHeader>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-primary" />
            <CardTitle className="text-primary">Query-Driven Sync</CardTitle>
          </div>
          <CardDescription>Automatic Optimization</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Step 1 */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="font-mono text-xs">
                Step 1
              </Badge>
              <span className="text-sm">Fetch Notes</span>
            </div>
            <div className="rounded-md bg-muted p-3">
              <code className="text-xs">GET /api/notes?limit=50</code>
              <div className="mt-2 text-xs text-muted-foreground">
                Returns 50 notes with collaborator IDs
              </div>
            </div>
          </div>

          {/* Step 2 */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="font-mono text-xs">
                Step 2
              </Badge>
              <span className="text-sm">Fetch Initial Collaborators</span>
            </div>
            <div className="rounded-md bg-muted p-3">
              <code className="text-xs">GET /api/users?limit=50</code>
              <div className="mt-2 text-xs text-muted-foreground">
                Returns users 1-50
              </div>
            </div>
          </div>

          {/* Step 3 - The Solution! */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant="default" className="gap-1 font-mono text-xs">
                <Zap className="h-3 w-3" />
                Step 3 - Auto!
              </Badge>
              <span className="text-sm font-semibold">On-Demand Fetch</span>
            </div>
            <div className="space-y-2 rounded-md bg-primary/10 p-3">
              <div className="text-xs font-semibold text-primary">
                TanStack DB detects missing collaborators
              </div>
              <code className="block text-xs">GET /api/users?ids=51,62,73,84</code>
              <div className="mt-2 space-y-1 text-xs text-primary">
                <div>✅ Automatic batching</div>
                <div>✅ Single request for all missing items</div>
                <div>✅ Cached for future use</div>
                <div className="mt-2 font-semibold">
                  🎉 Only 3 requests total!
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
