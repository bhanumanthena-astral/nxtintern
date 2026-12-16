import { noticesStore, type Notice } from "./demo-stores";
import { useAllOpportunities } from "./live-opps";
import { useStore } from "./store";

/** Notices meant for this student: everyone, or their tagged college. */
export const forCollege = (list: Notice[], college?: string) => list.filter((n) => !n.audience || n.audience === "all" || n.audience === college);
/** Drops notices about an opportunity this login cannot open. */
export const forOpportunities = (list: Notice[], opps: { id: string }[]) => list.filter((n) => !n.opportunityId || opps.some((o) => o.id === n.opportunityId));
export function useStudentNotices() { const all = noticesStore.use(); const { student } = useStore(); const opps = useAllOpportunities(); return forOpportunities(forCollege(all, student?.college), opps); }
