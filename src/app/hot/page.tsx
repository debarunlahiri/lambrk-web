import { Flame } from "lucide-react";
import { FeedStream } from "@/components/Feed";
export default function HotPage() {
  return (
    <div className="space-y-6 py-6">
      <h1 className="flex items-center gap-3 text-3xl font-black">
        <Flame className="text-accent" />
        Hot
      </h1>
      <FeedStream sort="hot" />
    </div>
  );
}
