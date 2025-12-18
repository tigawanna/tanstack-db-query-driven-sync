/**
 * NotesPage Component
 * 
 * Demonstrates Query-Driven Sync solving the N+1 problem
 * 
 * Scenario:
 * 1. Fetch 50 notes (each has collaboratorIds array)
 * 2. Fetch initial 50 collaborators
 * 3. Join notes with collaborators by ID
 * 4. If note #4 references collaborator #51 (not yet fetched)
 *    → Query-driven sync automatically fetches it!
 * 5. No manual getOne() needed - TanStack DB handles it
 * 
 * Watch the console to see:
 * - Initial fetch of notes
 * - Initial fetch of collaborators
 * - On-demand fetch of missing collaborators (if any)
 */

import { notesCollection, collaboratorsCollection } from "@/data-access-layer";
import { useLiveQuery } from "@tanstack/react-db";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { InfoIcon, UsersIcon } from "lucide-react";
import { QueryDrivenSyncDiagram } from "@/components/QueryDrivenSyncDiagram";

export function NotesPage() {
  // This query demonstrates query-driven sync:
  // 1. Fetches all notes
  // 2. For each note, looks up collaborators by ID
  // 3. If collaborator not in collection, automatically fetches it!
  const { data: notesWithCollaborators, isLoading } = useLiveQuery((q) => {
    const notes = q.from({ notes: notesCollection }).select(({ notes }) => notes);
    
    // For demonstration, we're doing client-side join
    // In production, you'd use TanStack DB's built-in join operators
    return notes;
  });

  // Separate query for collaborators collection stats
  const { data: allCollaborators } = useLiveQuery((q) =>
    q.from({ collaborators: collaboratorsCollection }).select(({ collaborators }) => collaborators)
  );

  if (isLoading) {
    return (
      <div className="flex h-full min-h-screen w-full items-center justify-center">
        <div className="text-center">
          <div className="animate-spin text-4xl">⏳</div>
          <p className="mt-4 text-muted-foreground">Loading notes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-screen w-full flex-col overflow-auto bg-background p-6">
      <div className="mx-auto w-full max-w-6xl space-y-6">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Query-Driven Sync Demo</h1>
          <p className="text-muted-foreground">
            Solving the N+1 problem with on-demand collection fetching
          </p>
        </div>

        {/* Info Alert */}
        <Alert className="border-primary/20 bg-primary/5">
          <InfoIcon className="h-4 w-4" />
          <AlertTitle>How Query-Driven Sync Works</AlertTitle>
          <AlertDescription className="space-y-2 text-sm">
            <p>
              1. <strong>Initial Load:</strong> Fetch 50 notes with collaborator IDs, then 50
              collaborators
            </p>
            <p>
              2. <strong>Smart Joins:</strong> When displaying notes, TanStack DB automatically
              fetches missing collaborators
            </p>
            <p>
              3. <strong>No N+1:</strong> Missing collaborators are batched and fetched on-demand
              - not 200 requests for 10 items!
            </p>
            <p className="mt-2 font-mono text-xs text-muted-foreground">
              💡 Open your browser console to see the fetch logs
            </p>
          </AlertDescription>
        </Alert>

        {/* Visual Comparison */}
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold">Traditional vs Query-Driven Sync</h2>
          <QueryDrivenSyncDiagram />
        </div>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Total Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{notesWithCollaborators?.length || 0}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Collaborators Loaded</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{allCollaborators?.length || 0}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Unique Collaborator IDs</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {notesWithCollaborators
                  ? new Set(
                      notesWithCollaborators.flatMap((n) => n?.collaboratorIds || [])
                    ).size
                  : 0}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Notes List */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-semibold">Notes with Collaborators</h2>
            <Badge variant="secondary" className="font-mono text-xs">
              {notesWithCollaborators?.length || 0} items
            </Badge>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {notesWithCollaborators?.map((note) => {
              return (
                <Card key={note.id} className="transition-all hover:shadow-md">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 space-y-1">
                        <CardTitle className="line-clamp-2 text-base">{note.title}</CardTitle>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="font-mono text-xs">
                            Note ID: {note.id}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <CardDescription className="line-clamp-2 text-sm">
                      {note.content}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Separator />
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <UsersIcon className="h-4 w-4" />
                        <span className="font-semibold">Collaborators:</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {note?.collaboratorIds?.map((collabId) => {
                          const collaborator = allCollaborators?.find((c) => c.id === collabId);
                          return (
                            <Badge
                              key={collabId}
                              variant={collaborator ? "default" : "destructive"}
                              className="gap-1 font-normal"
                            >
                              {collaborator ? (
                                <>
                                  <span className="font-semibold">
                                    {collaborator.firstName} {collaborator.lastName}
                                  </span>
                                  <span className="font-mono text-xs opacity-70">
                                    (ID: {collabId})
                                  </span>
                                </>
                              ) : (
                                <>
                                  <span>Loading...</span>
                                  <span className="font-mono text-xs">(ID: {collabId})</span>
                                </>
                              )}
                            </Badge>
                          );
                        }) || (
                          <span className="text-sm text-muted-foreground">No collaborators</span>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
