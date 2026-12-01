"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Loader2, Star } from "lucide-react";
import { SubmitReviewForm } from "@/components/submit-review-form";
import {
  averageRating,
  fetchPublicReviews,
  reviewGuestRole,
  type PublicReview,
} from "@/lib/reviews-api";

type RoomReviewsSectionProps = {
  roomId: string;
  roomTitle: string;
};

function ReviewCard({ review, showRoomTitle }: { review: PublicReview; showRoomTitle?: boolean }) {
  return (
    <Card className="gap-0 rounded-[28px] border border-line p-6 shadow-none">
      <div className="flex gap-0.5 mb-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            className={`h-4 w-4 ${i < review.rating ? "fill-star text-star" : "fill-line text-line"}`}
          />
        ))}
      </div>
      <p className="text-foreground/90 leading-relaxed mb-5">&quot;{review.comment}&quot;</p>
      <div className="flex items-center gap-3 border-t pt-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-ink-950">
          {review.guest_name.charAt(0)}
        </div>
        <div className="min-w-0">
          <p className="font-bold truncate">{review.guest_name}</p>
          <p className="text-xs text-muted-foreground">
            {reviewGuestRole(review.room_title)}
            {showRoomTitle && review.room_title ? ` · ${review.room_title}` : ""}
            {review.created_at
              ? ` · ${new Date(review.created_at).toLocaleDateString(undefined, { month: "short", year: "numeric" })}`
              : ""}
          </p>
        </div>
      </div>
    </Card>
  );
}

export function RoomReviewsSection({ roomId, roomTitle }: RoomReviewsSectionProps) {
  const [reviews, setReviews] = useState<PublicReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const list = await fetchPublicReviews({ roomId, limit: 24 });
        if (!cancelled) {
          setReviews(list);
          setLoadError(false);
        }
      } catch {
        if (!cancelled) {
          setReviews([]);
          setLoadError(true);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [roomId]);

  const avg = averageRating(reviews);

  return (
    <section className="mx-auto max-w-[1440px] scroll-mt-28 px-5 pb-20 lg:px-16 lg:pb-[120px]" id="room-reviews">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-[28px] font-semibold tracking-[-0.6px] text-ink-950 lg:text-[36px]">Guest reviews</h2>
          <p className="mt-1 text-ink-500">
            What residents say about {roomTitle}
          </p>
        </div>
        {!loading && !loadError && reviews.length > 0 && (
          <div className="flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2">
            <Star className="h-5 w-5 fill-star text-star" />
            <span className="text-lg font-semibold">{avg}</span>
            <span className="text-sm text-muted-foreground">
              ({reviews.length} review{reviews.length === 1 ? "" : "s"})
            </span>
          </div>
        )}
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_380px] lg:items-start">
        <div>
          {loading ? (
            <div className="flex justify-center py-12 text-muted-foreground">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          ) : loadError ? (
            <Card className="rounded-[28px] border border-dashed border-ink-300 p-10 text-center shadow-none">
              <Star className="mx-auto h-10 w-10 text-muted-foreground/40" />
              <p className="mt-4 font-bold">Could not load reviews</p>
              <p className="mt-1 text-sm text-muted-foreground">Please refresh and try again.</p>
            </Card>
          ) : reviews.length === 0 ? (
            <Card className="rounded-[28px] border border-dashed border-ink-300 p-10 text-center shadow-none">
              <Star className="mx-auto h-10 w-10 text-muted-foreground/40" />
              <p className="mt-4 font-bold">No reviews for this room yet</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Stayed in {roomTitle}? Be the first to leave a review using the form.
              </p>
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {reviews.map((r) => (
                <ReviewCard key={r.id} review={r} />
              ))}
            </div>
          )}
        </div>

        <SubmitReviewForm roomId={roomId} roomTitle={roomTitle} formIdPrefix={`room-${roomId}`} />
      </div>
    </section>
  );
}
