"use client";
import { useParams } from "next/navigation";
import ProfileView from "@/components/ProfileView";
export default function UserPage() {
  const { username } = useParams<{ username: string }>();
  return <ProfileView key={username} username={username} />;
}
