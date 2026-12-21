"use client";

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useSearchParams } from "next/navigation";
import { ReactNode, useEffect, useMemo, useState } from "react";

export type TabItem = {
  value: string;
  label: string;
  description?: string;
  component: ReactNode | (() => ReactNode);
};

type SectionTabsLayoutProps = {
  title: string;
  description?: string;
  tabs: TabItem[];
  defaultTab?: string;
};

export default function SectionTabsLayout({
  title,
  description,
  tabs,
}: SectionTabsLayoutProps) {
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const [manualTab, setManualTab] = useState(tabs[0].value);
  const activeTab = useMemo(() => {
    if (tabParam && tabs.some((tab) => tab.value === tabParam)) {
      return tabParam;
    }

    return manualTab;
  }, [manualTab, tabParam, tabs]);

  useEffect(() => {
    if (!tabParam || !tabs.some((tab) => tab.value === tabParam)) return;

    const hash = window.location.hash;

    if (hash) {
      const escapedHash = CSS.escape(hash.replace("#", ""));
      const el = document.querySelector(`#${escapedHash}`);
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 150);
      }
    }
  }, [tabParam, tabs]);

  return (
    <div className="flex-1 space-y-4 px-2 sm:px-6 md:px-8 pt-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
          {title}
        </h2>
      </div>

      {description && (
        <p className="text-muted-foreground text-sm sm:text-base max-w-3xl">
          {description}
        </p>
      )}

      {/* Description de l'onglet actif */}
      {tabs.find((tab) => tab.value === activeTab)?.description && (
        <div className="flex items-start gap-2 mt-2 mb-4">
          <span className="inline-block px-2 py-0.5 bg-muted text-xs rounded font-semibold text-muted-foreground border border-muted-foreground/20 animate-pulse">
            Onglet
          </span>
          <p className="text-muted-foreground text-xs sm:text-sm italic border-l-2 border-muted-foreground/20 pl-3">
            {tabs.find((tab) => tab.value === activeTab)?.description}
          </p>
        </div>
      )}

      <Tabs
        value={activeTab}
        onValueChange={(value) => {
          setManualTab(value);
          if (tabParam) {
            const url = new URL(window.location.href);
            url.searchParams.set("tab", value);
            url.hash = "";
            window.history.replaceState(null, "", url);
          }
        }}
        className="space-y-4"
      >
        <TabsList className="flex flex-wrap gap-2 sm:gap-4 mb-9">
          {tabs.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {tabs.map((tab) => (
          <TabsContent key={tab.value} value={tab.value} className="space-y-4">
            {typeof tab.component === "function"
              ? tab.component()
              : tab.component}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
