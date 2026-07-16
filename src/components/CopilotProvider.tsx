import React from 'react';

interface CopilotProviderProps {
  children: React.ReactNode;
}

// Safe stub provider: avoid importing CopilotKit at build-time to keep the
// demo working without a runtime CopilotKit integration. The app uses a
// local `gigachatService` mock for AI behavior.
export const CopilotProvider: React.FC<CopilotProviderProps> = ({ children }) => {
  return <>{children}</>;
};