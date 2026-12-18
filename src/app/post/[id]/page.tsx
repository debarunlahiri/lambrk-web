import PostDetail from "./PostDetail";
export default function PostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return <PostDetail params={params} />;
}
