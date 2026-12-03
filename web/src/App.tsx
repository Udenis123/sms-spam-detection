import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { BrowserRouter, Route, Routes } from "react-router-dom";

import { LanguageProvider } from "@/contexts/LanguageContext";
import SpamCheckerPage from "@/pages/SpamCheckerPage";

const queryClient = new QueryClient({
  defaultOptions: { queries: { refetchOnWindowFocus: false } },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<SpamCheckerPage />} />
            <Route path="*" element={<SpamCheckerPage />} />
          </Routes>
        </BrowserRouter>
        <Toaster richColors position="top-center" theme="dark" />
      </LanguageProvider>
    </QueryClientProvider>
  );
}
