export const metadata = {
  title: "Workflow Chatbot",
  description: "Chat with workflows"
};

import "./globals.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="container">
          <header className="appHeader">
            <h1>Workflow Chatbot</h1>
          </header>
          <main>{children}</main>
          <footer className="appFooter">
            <span>Built for agentic workflows</span>
          </footer>
        </div>
      </body>
    </html>
  );
}
