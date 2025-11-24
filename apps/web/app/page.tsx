"use client";

import { Button } from "@repo/ui/components/base/button";

export default function DemoPage() {
  return (
    <>
      <div className="flex min-h-screen flex-col items-center justify-center space-y-6">
        <DemoCard />
      </div>
    </>
  );
}

/*------------------------------------------
  Internal components
------------------------------------------*/
const DemoCard = () => {
  return (
    <div className="flex flex-col items-center space-y-4 rounded-xl border p-6 shadow-2xl bg-background">
      <h1 className="text-2xl text-center">
        <span className="block">Turborepo</span>
        <span className="block">Shadcn/ui</span>
        <span className="block">Tailwind CSS v4</span>
      </h1>

      <p>Here is your shadcn button.</p>
      <Button
        className="bg-red-200 hover:bg-red-300"
        onClick={() => alert("🎉Clicked")}
      >
        Button
      </Button>
    </div>
  );
};
