import OpenInApp from "@/components/OpenInApp";
import PostDetail from "./PostDetail";
export default function PostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <>
      <OpenInApp />
      <PostDetail params={params} />
    </>
  );
}
