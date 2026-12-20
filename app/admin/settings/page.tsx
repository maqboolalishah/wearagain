import { SettingsForm } from "@/components/admin/settings-form";
import { PageHeader } from "@/components/admin/ui";
import { data } from "@/lib/data";

export const metadata = { title: "Settings" };

export default async function AdminSettings() {
  const settings = await data.getSettings();
  return (
    <>
      <PageHeader title="Settings">Everything here updates the store immediately.</PageHeader>
      <SettingsForm settings={settings} />
    </>
  );
}
