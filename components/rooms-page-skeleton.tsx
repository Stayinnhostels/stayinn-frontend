import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function RoomCardSkeleton() {
  return (
    <Card className="overflow-hidden rounded-3xl border-2 p-0">
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <CardContent className="space-y-4 p-6">
        <div className="flex items-baseline justify-between gap-4">
          <div className="flex-1 space-y-2">
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-3 w-1/3" />
          </div>
          <div className="space-y-2 text-right">
            <Skeleton className="ml-auto h-6 w-20" />
            <Skeleton className="ml-auto h-3 w-16" />
          </div>
        </div>
        <div className="space-y-2">
          <Skeleton className="h-3.5 w-full" />
          <Skeleton className="h-3.5 w-5/6" />
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-6 w-24 rounded-full" />
          <Skeleton className="h-6 w-16 rounded-full" />
        </div>
        <div className="grid grid-cols-2 gap-2 pt-1">
          <Skeleton className="h-10 rounded-full" />
          <Skeleton className="h-10 rounded-full" />
        </div>
      </CardContent>
    </Card>
  );
}

export function RoomsPageSkeleton({
  count = 4,
  className,
}: {
  count?: number;
  className?: string;
}) {
  return (
    <div className={cn("grid grid-cols-[minmax(0,1fr)] gap-6 sm:grid-cols-2", className)}>
      {Array.from({ length: count }, (_, i) => (
        <RoomCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function RoomDetailSkeleton() {
  return (
    <div className="container mx-auto grid gap-8 px-4 py-10 lg:grid-cols-[1.2fr_1fr]">
      <div className="space-y-4">
        <Skeleton className="aspect-[4/3] w-full rounded-3xl" />
        <div className="grid grid-cols-4 gap-2">
          <Skeleton className="aspect-square rounded-xl" />
          <Skeleton className="aspect-square rounded-xl" />
          <Skeleton className="aspect-square rounded-xl" />
          <Skeleton className="aspect-square rounded-xl" />
        </div>
      </div>
      <div className="space-y-5">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-5 w-1/2" />
        <Skeleton className="h-20 w-full rounded-2xl" />
        <div className="flex flex-wrap gap-2">
          <Skeleton className="h-8 w-24 rounded-full" />
          <Skeleton className="h-8 w-28 rounded-full" />
          <Skeleton className="h-8 w-20 rounded-full" />
        </div>
        <Skeleton className="h-12 w-full rounded-full" />
        <Skeleton className="h-12 w-full rounded-full" />
      </div>
    </div>
  );
}

export function BookingRoomsSkeleton() {
  return (
    <section className="container mx-auto grid gap-8 px-4 pb-24 lg:grid-cols-[1fr_400px]">
      <div className="space-y-6">
        <Card className="space-y-5 rounded-3xl border-2 p-7">
          <Skeleton className="h-7 w-40" />
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-11 w-full rounded-xl" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-11 w-full rounded-xl" />
            </div>
          </div>
          <Skeleton className="h-24 w-full rounded-2xl" />
        </Card>
        <Card className="space-y-5 rounded-3xl border-2 p-7">
          <Skeleton className="h-7 w-48" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Skeleton className="h-11 w-full rounded-xl" />
            <Skeleton className="h-11 w-full rounded-xl" />
            <Skeleton className="h-11 w-full rounded-xl" />
            <Skeleton className="h-11 w-full rounded-xl" />
          </div>
        </Card>
      </div>
      <Card className="h-fit space-y-4 rounded-3xl border-2 p-7">
        <Skeleton className="h-7 w-32" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-12 w-full rounded-full" />
      </Card>
    </section>
  );
}
