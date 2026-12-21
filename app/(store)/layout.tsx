import { BagDrawer } from "@/components/store/bag-button";
import { DemoTag } from "@/components/store/demo-tag";
import { Footer } from "@/components/store/footer";
import { Header } from "@/components/store/header";
import { isDemo } from "@/lib/config";
import { data } from "@/lib/data";

export default async function StoreLayout({ children }: LayoutProps<"/">) {
  const [settings, viewer] = await Promise.all([data.getSettings(), data.getViewer()]);
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-cream focus:px-4 focus:py-2">
        Skip to content
      </a>
      {settings.announcement ? (
        <p className="bg-ink px-4 py-2.5 text-center text-[0.6875rem] tracking-[0.12em] text-cream/85">{settings.announcement}</p>
      ) : null}
      <Header signedIn={Boolean(viewer)} isAdmin={viewer?.role === "admin"} />
      <main id="main" className="flex flex-1 flex-col">
        {children}
      </main>
      <Footer settings={settings} />
      <BagDrawer />
      {isDemo ? <DemoTag /> : null}
    </>
  );
}
