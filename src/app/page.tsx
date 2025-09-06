import { ShortenForm } from "@/components/shorten-form";
import { UrlList } from "@/components/url-list";

const HomePage = () => {
  return (
    <div className="container mx-auto max-w-7xl py-8">
      <div className="flex flex-col items-center text-center space-y-8">
        <section className="space-y-4 max-w-2xl">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight">
            LinkLift
          </h1>
          <p className="text-lg text-muted-foreground">
            A high-performance, scalable, and secure URL shortening service.
            Enter your long URL below to get started.
          </p>
        </section>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <ShortenForm />
        </div>
        <div className="lg:col-span-3">
          <UrlList />
        </div>
      </div>
    </div>
  );
};

export default HomePage;

