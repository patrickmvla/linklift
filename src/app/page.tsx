import { UserButton } from "@clerk/nextjs";
import { ShortenForm } from "@/components/shorten-form";
import { UrlList } from "@/components/url-list";

const HomePage = () => {
  return (
    <main className="flex flex-col items-center min-h-screen p-4">
      <header className="absolute top-4 right-4">
        <UserButton afterSignOutUrl="/" />
      </header>
      <div className="flex flex-col items-center text-center space-y-8 w-full max-w-2xl mt-20">
        <div className="space-y-4">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight">
            LinkLift
          </h1>
          <p className="text-lg text-muted-foreground max-w-md">
            A high-performance, scalable, and secure URL shortening service.
            Enter your long URL below to get started.
          </p>
        </div>
        <ShortenForm />
        <div className="w-full pt-8">
          <UrlList />
        </div>
      </div>
    </main>
  );
};

export default HomePage;
