"use client";
import { useParams } from "next/navigation";
import OpenInApp from "@/components/OpenInApp";
import ProfileView from "@/components/ProfileView";
export default function UserPage() {
  const { username } = useParams<{ username: string }>();
  return (
    <>
      <OpenInApp />
      <ProfileView key={username} username={username} />
    </>
  );
}
