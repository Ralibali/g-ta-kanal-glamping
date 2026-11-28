import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";

/**
 * Providers som bara gäst-, personal- och adminsidorna behöver (react-query,
 * tooltips och toasts). Laddas tillsammans med de sidorna i stället för på
 * startsidan, så att besökare slipper ladda ner koden.
 */
const queryClient = new QueryClient();

export default function PrivateShell({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        {children}
      </TooltipProvider>
    </QueryClientProvider>
  );
}
