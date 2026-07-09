import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { MultiSelectFilter } from "@/components/MultiSelectFilter";
import { deletePaper, fetchPapers } from "@/api/client";
import { DOMAIN_COLOR, IMPACT_COLOR, STAGE_COLOR } from "@/lib/palette";
import { DATE_RANGES, DOMAINS, IMPACT_SCORES, READING_STAGES, type DateRangeValue, type Paper } from "@/types";

export default function LibraryPage() {
  const [papers, setPapers] = useState<Paper[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [stages, setStages] = useState<string[]>([]);
  const [domains, setDomains] = useState<string[]>([]);
  const [impacts, setImpacts] = useState<string[]>([]);
  const [dateRange, setDateRange] = useState<DateRangeValue>("all_time");

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetchPapers({ readingStage: stages, domain: domains, impactScore: impacts, dateRange })
      .then(setPapers)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [stages, domains, impacts, dateRange]);

  async function handleDelete(id: string) {
    await deletePaper(id);
    setPapers((prev) => prev.filter((p) => p.id !== id));
  }

  const hasFilters = stages.length > 0 || domains.length > 0 || impacts.length > 0 || dateRange !== "all_time";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <MultiSelectFilter label="Reading Stage" options={READING_STAGES} selected={stages} onChange={setStages} swatch={(o) => STAGE_COLOR[o as keyof typeof STAGE_COLOR]} />
        <MultiSelectFilter label="Research Domain" options={DOMAINS} selected={domains} onChange={setDomains} swatch={(o) => DOMAIN_COLOR[o as keyof typeof DOMAIN_COLOR]} />
        <MultiSelectFilter label="Impact Score" options={IMPACT_SCORES} selected={impacts} onChange={setImpacts} swatch={(o) => IMPACT_COLOR[o as keyof typeof IMPACT_COLOR]} />
        <Select value={dateRange} onValueChange={(v) => setDateRange(v as DateRangeValue)}>
          <SelectTrigger size="sm" className="w-40">
            <SelectValue>
              {(value: string) => DATE_RANGES.find((r) => r.value === value)?.label ?? value}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {DATE_RANGES.map((r) => (
              <SelectItem key={r.value} value={r.value}>
                {r.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setStages([]);
              setDomains([]);
              setImpacts([]);
              setDateRange("all_time");
            }}
          >
            Clear all
          </Button>
        )}
        <span className="ml-auto text-sm text-muted-foreground">
          {papers.length} paper{papers.length === 1 ? "" : "s"}
        </span>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="overflow-hidden rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>First Author</TableHead>
              <TableHead>Domain</TableHead>
              <TableHead>Reading Stage</TableHead>
              <TableHead className="text-right">Citations</TableHead>
              <TableHead>Impact</TableHead>
              <TableHead>Date Added</TableHead>
              <TableHead className="w-10" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {!loading && papers.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="py-10 text-center text-muted-foreground">
                  No papers match the current filters.
                </TableCell>
              </TableRow>
            )}
            {papers.map((paper) => (
              <TableRow key={paper.id}>
                <TableCell className="max-w-xs truncate font-medium">{paper.title}</TableCell>
                <TableCell>{paper.first_author}</TableCell>
                <TableCell>
                  <Badge
                    variant="outline"
                    style={{ borderColor: DOMAIN_COLOR[paper.domain], color: DOMAIN_COLOR[paper.domain] }}
                  >
                    {paper.domain}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge
                    variant="outline"
                    style={{ borderColor: STAGE_COLOR[paper.reading_stage], color: STAGE_COLOR[paper.reading_stage] }}
                  >
                    {paper.reading_stage}
                  </Badge>
                </TableCell>
                <TableCell className="text-right tabular-nums">{paper.citation_count.toLocaleString()}</TableCell>
                <TableCell>
                  <Badge
                    variant="outline"
                    style={{ borderColor: IMPACT_COLOR[paper.impact_score], color: IMPACT_COLOR[paper.impact_score] }}
                  >
                    {paper.impact_score}
                  </Badge>
                </TableCell>
                <TableCell className="tabular-nums">{paper.date_added}</TableCell>
                <TableCell>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(paper.id)}>
                    Delete
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
