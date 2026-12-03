import type { ReactNode } from "react";
import TabsShell from "~/components/organism/TabsShell";

export default function TabsLayout({ children }: { children: ReactNode }) {
  return <TabsShell>{children}</TabsShell>;
}
