import { site } from "@/content";
import library from "@/content/media-library.json";
import { AdminConsole } from "@/components/admin/admin-console";
import type { MediaLibraryItem } from "@/components/admin/workspace";

export default function ConsolePage() {
  return <AdminConsole published={site} library={library as MediaLibraryItem[]} />;
}
