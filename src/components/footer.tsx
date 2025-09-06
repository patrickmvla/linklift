import { Github } from "lucide-react";

export const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full border-t border-border/40 mt-auto">
      <div className="container mx-auto py-4 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          &copy; {currentYear} LinkLift. All rights reserved.
        </p>
        <a
          href="https://github.com/patrickmvla/linklift"
          target="_blank"
          rel="noopener noreferrer"
          className="text-muted-foreground hover:text-primary transition-colors"
        >
          <Github className="h-5 w-5" />
        </a>
      </div>
    </footer>
  );
};

