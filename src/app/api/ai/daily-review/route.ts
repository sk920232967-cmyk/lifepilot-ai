import { NextResponse } from 'next/server';
import { loadLifePilotData, mutateLifePilotData } from '@/lib/data-service';
import { buildBuiltinDailyReview } from '@/lib/ai-engine';
import { DailyReview } from '@/types/lifepilot';

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const applyReschedule = body.applyReschedule !== false;
    const { data } = await loadLifePilotData();
    const today = new Date().toISOString().split('T')[0];

    const reviewPayload = buildBuiltinDailyReview(data);

    const review: DailyReview = {
      id: `rev-${today}`,
      review_date: today,
      ...reviewPayload,
      created_at: new Date().toISOString(),
    };

    const updated = await mutateLifePilotData((current) => {
      const rescheduleMap = new Map(
        reviewPayload.rescheduled_tasks.map((r) => [r.task_id, r])
      );

      // Update tasks in-place (never duplicate!) when rescheduling
      const updatedTasks = applyReschedule
        ? current.daily_tasks.map((t) => {
            const match = rescheduleMap.get(t.id);
            if (!match) return t;
            return {
              ...t,
              rescheduled_from: t.due_date,
              due_date: match.to_date,
              deadline: `${match.to_date}T20:00`,
              reschedule_reason: match.reason,
            };
          })
        : current.daily_tasks;

      const filteredReviews = current.daily_reviews.filter(
        (r) => r.review_date !== today
      );

      return {
        ...current,
        daily_tasks: updatedTasks,
        daily_reviews: [review, ...filteredReviews],
      };
    });

    return NextResponse.json({ review, data: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to run daily review' },
      { status: 500 }
    );
  }
}
