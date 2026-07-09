import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createPaper } from "@/api/client";
import { DOMAINS, IMPACT_SCORES, READING_STAGES, type NewPaper } from "@/types";

const EMPTY_PAPER: NewPaper = {
  title: "",
  firstAuthor: "",
  domain: "",
  readingStage: "",
  citationCount: "0",
  impactScore: "",
  dateAdded: new Date().toISOString().slice(0, 10),
};

export default function AddPaperPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState<NewPaper>(EMPTY_PAPER);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function update<K extends keyof NewPaper>(key: K, value: NewPaper[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!form.title.trim() || !form.firstAuthor.trim()) {
      setError("Paper title and first author are required.");
      return;
    }
    if (!form.domain || !form.readingStage || !form.impactScore) {
      setError("Please select a research domain, reading stage, and impact score.");
      return;
    }
    const citations = Number(form.citationCount);
    if (!Number.isInteger(citations) || citations < 0) {
      setError("Citation count must be a non-negative whole number.");
      return;
    }

    setSubmitting(true);
    try {
      await createPaper(form);
      navigate("/library");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add paper.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="mx-auto max-w-xl">
      <CardHeader>
        <CardTitle>Add Research Paper</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="title">Paper Title</Label>
            <Input
              id="title"
              value={form.title}
              onChange={(e) => update("title", e.target.value)}
              placeholder="Attention Is All You Need"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="firstAuthor">First Author Name</Label>
            <Input
              id="firstAuthor"
              value={form.firstAuthor}
              onChange={(e) => update("firstAuthor", e.target.value)}
              placeholder="Vaswani"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Research Domain</Label>
              <Select value={form.domain} onValueChange={(v) => update("domain", v as NewPaper["domain"])}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select domain" />
                </SelectTrigger>
                <SelectContent>
                  {DOMAINS.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Reading Stage</Label>
              <Select
                value={form.readingStage}
                onValueChange={(v) => update("readingStage", v as NewPaper["readingStage"])}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select stage" />
                </SelectTrigger>
                <SelectContent>
                  {READING_STAGES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="citationCount">Citation Count</Label>
              <Input
                id="citationCount"
                type="number"
                min={0}
                step={1}
                value={form.citationCount}
                onChange={(e) => update("citationCount", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Impact Score</Label>
              <Select
                value={form.impactScore}
                onValueChange={(v) => update("impactScore", v as NewPaper["impactScore"])}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select impact" />
                </SelectTrigger>
                <SelectContent>
                  {IMPACT_SCORES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="dateAdded">Date Added</Label>
            <Input
              id="dateAdded"
              type="date"
              value={form.dateAdded}
              onChange={(e) => update("dateAdded", e.target.value)}
            />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setForm(EMPTY_PAPER)}>
              Reset
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Adding..." : "Add Paper"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
