import Collection from "@/components/collection/Collection";
import { profile } from "@/data/profile";

export default function HomePage() {
  return <Collection headline={profile.headline} />;
}
