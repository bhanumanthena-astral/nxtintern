import { Chip } from "@/components/TypeChips";
import { INTERESTS, EMPTY_FILTERS, isClosed, matches, type Opportunity } from "@/lib/data";

export const matchCount = (list: Opportunity[], year: number, branch: string, interests: string[]) =>
  list.filter((o) => !isClosed(o) && matches(o, { ...EMPTY_FILTERS, year, branch }) && (!interests.length || (o.interests ?? []).some((i) => interests.includes(i)))).length;

export function InterestPicker({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {INTERESTS.map((i) => <Chip key={i} on={value.includes(i)} onClick={() => onChange(value.includes(i) ? value.filter((x) => x !== i) : [...value, i])}>{i}</Chip>)}
    </div>
  );
}
