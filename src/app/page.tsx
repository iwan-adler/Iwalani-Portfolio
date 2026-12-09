import { Shell } from "@/lib/shell";
import { part } from "@/lib/site";

export default function Home() {
  return <Shell page="home" body={part("pages/home.html")} />;
}
