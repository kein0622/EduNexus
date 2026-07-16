import Link from "next/link";
import { Users, Radio, Clock } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getHavrutaRooms } from "@/lib/data";

const statusMeta = {
  live: { tone: "struggling" as const, label: "진행중", icon: Radio },
  waiting: { tone: "learning" as const, label: "대기중", icon: Clock },
  ended: { tone: "locked" as const, label: "종료", icon: Clock },
};

export default async function HavrutaListPage() {
  const havrutaRooms = await getHavrutaRooms();
  return (
    <div className="min-h-screen">
      <PageHeader
        title="하브루타 토론방"
        description="짝을 지어 질문하고 대화하는 실시간 음성·영상 토론. AI가 지니계수로 발언 불평등을 교정합니다."
      />
      <div className="grid gap-4 p-6 sm:grid-cols-2 lg:grid-cols-3">
        {havrutaRooms.map((room) => {
          const meta = statusMeta[room.status];
          const Icon = meta.icon;
          const full = room.participants.length >= room.capacity;
          return (
            <Card key={room.id} className="flex flex-col p-5">
              <div className="mb-3 flex items-center justify-between">
                <Badge tone="primary">{room.subject}</Badge>
                <Badge tone={meta.tone}>
                  <Icon className="h-3 w-3" /> {meta.label}
                </Badge>
              </div>
              <h3 className="mb-4 flex-1 text-base font-bold leading-snug">
                {room.topic}
              </h3>
              <div className="mb-4 flex items-center gap-1.5 text-sm text-muted-foreground">
                <Users className="h-4 w-4" />
                {room.participants.length}/{room.capacity}명
                {full && (
                  <span className="ml-1 font-medium text-struggling">
                    · 정원 마감
                  </span>
                )}
              </div>
              <Link href={`/havruta/${room.id}`}>
                <Button
                  className="w-full"
                  variant={full ? "secondary" : "primary"}
                  disabled={full && room.status !== "live"}
                >
                  {room.status === "live" ? "참여하기" : "입장하기"}
                </Button>
              </Link>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
