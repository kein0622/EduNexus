import { notFound } from "next/navigation";
import { getHavrutaRoom } from "@/lib/data";
import { RoomClient } from "@/components/havruta/room-client";

export default async function HavrutaRoomPage({
  params,
}: {
  params: Promise<{ roomId: string }>;
}) {
  const { roomId } = await params;
  const room = await getHavrutaRoom(roomId);
  if (!room) notFound();
  return <RoomClient room={room} />;
}
