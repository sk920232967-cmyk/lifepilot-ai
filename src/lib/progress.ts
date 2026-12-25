import { LifePilotData, MilestoneStatus } from '@/types/lifepilot';

function statusFromProgress(percent: number): MilestoneStatus {
  if (percent >= 100) return 'completed';
  if (percent > 0) return 'in_progress';
  return 'pending';
}

/**
 * Recalculates progress across Daily Tasks -> Monthly Targets -> Roadmap Milestones -> Goals
 * so completing any task automatically ripples upward through the hierarchy.
 */
export function recalculateHierarchyProgress(data: LifePilotData): LifePilotData {
  const updatedMonthly = data.monthly_targets.map((mt) => {
    const linkedTasks = data.daily_tasks.filter((t) => t.monthly_target_id === mt.id);
    if (linkedTasks.length === 0) return mt;
    const completedCount = linkedTasks.filter((t) => t.completed).length;
    const progress = Math.round((completedCount / linkedTasks.length) * 100);
    return {
      ...mt,
      progress_percent: progress,
      status: statusFromProgress(progress),
    };
  });

  const updatedMilestones = data.milestones.map((ms) => {
    const linkedMonthly = updatedMonthly.filter((mt) => mt.milestone_id === ms.id);
    if (linkedMonthly.length === 0) return ms;
    const avg = Math.round(
      linkedMonthly.reduce((acc, m) => acc + m.progress_percent, 0) / linkedMonthly.length
    );
    return {
      ...ms,
      progress_percent: avg,
      status: statusFromProgress(avg),
    };
  });

  const updatedGoals = data.goals.map((goal) => {
    const linkedMilestones = updatedMilestones.filter((ms) => ms.goal_id === goal.id);
    if (linkedMilestones.length === 0) return goal;
    const avg = Math.round(
      linkedMilestones.reduce((acc, ms) => acc + ms.progress_percent, 0) /
        linkedMilestones.length
    );
    return {
      ...goal,
      progress_percent: avg,
      status: avg >= 100 ? ('completed' as const) : ('active' as const),
    };
  });

  return {
    ...data,
    monthly_targets: updatedMonthly,
    milestones: updatedMilestones,
    goals: updatedGoals,
  };
}
