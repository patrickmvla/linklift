import { UserButton } from "@clerk/nextjs";
import Link from "next/link";

const Header = () => {
  return (
    <header className="border-b">
      <div className="container mx-auto flex h-16 items-center justify-between">
        <Link href="/" className="text-2xl font-bold text-primary">
          LinkLift
        </Link>
        <UserButton afterSignOutUrl="/" />
      </div>
    </header>
  );
};

export default Header;
