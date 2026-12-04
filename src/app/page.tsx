import { Suspense } from "react";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  loadCardsFromDataDir,
  MAX_CARDS,
  type MetricValue,
} from "@/lib/cards";
import { cn } from "cn";

function formatPercent(value: MetricValue): string {
  return typeof value === "number" ? `${value}%` : value;
}

function formatCount(value: MetricValue): string {
  return String(value);
}

function CardsGridSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-x-5 gap-y-3.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: 12 }, (_, idx) => (
        <Card
          key={idx}
          className="gap-2 border border-border/80 py-3.5 [--card-spacing:--spacing(5)] ring-0"
        >
          <CardHeader>
            <div className="h-5 w-2/3 animate-pulse rounded bg-muted" />
          </CardHeader>
          <CardContent className="space-y-1.5">
            <div className="h-4 w-full animate-pulse rounded bg-muted" />
            <div className="h-4 w-5/6 animate-pulse rounded bg-muted" />
            <div className="h-4 w-4/5 animate-pulse rounded bg-muted" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

async function CardsGrid() {
  const { cards } = await loadCardsFromDataDir();

  if (cards.length === 0) {
    return (
      <Card className="mx-auto w-full max-w-lg border border-border [--card-spacing:--spacing(5)] ring-0">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <span className="inline-block size-3 rounded-full bg-primary" />
            Немає даних для карток
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-base text-muted-foreground">
          <p>
            Додайте JSON-файл у папку{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-foreground">
              data/
            </code>{" "}
            (наприклад,{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-foreground">
              data/cards.json
            </code>
            ), щоб відобразити до {MAX_CARDS} карток.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-x-5 gap-y-3.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {cards.map((card) => (
        <Card
          key={card.id}
          className={cn(
            "justify-between gap-2 border py-3.5 [--card-spacing:--spacing(5)] ring-0 transition-colors",
            card.problem
              ? "border-red-500/35 bg-red-500/12 hover:border-red-500/60 dark:border-red-500/40 dark:bg-red-500/15 dark:hover:border-red-400/70"
              : "border-emerald-500/35 bg-emerald-500/12 hover:border-emerald-500/60 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:hover:border-emerald-400/70"
          )}
        >
          <CardHeader className="items-start">
            <CardTitle className="text-lg font-semibold leading-snug">
              {card.name}
            </CardTitle>
            <CardAction>
              <span
                role="img"
                aria-label={card.problem ? "Є проблема" : "Без проблем"}
                className="text-2xl leading-none select-none"
              >
                {card.problem ? "🐢" : "👍"}
              </span>
            </CardAction>
          </CardHeader>

          <CardContent className="space-y-1.5 text-sm">
            <div className="flex items-baseline justify-between gap-3">
              <span className="leading-snug text-muted-foreground">
                Відсоток виконання планових задач
              </span>
              <span className="shrink-0 text-base font-bold tabular-nums text-foreground">
                {formatPercent(card.plan)}
              </span>
            </div>

            <div className="flex items-baseline justify-between gap-3">
              <span className="leading-snug text-muted-foreground">
                Відсоток виконання позапланових задач
              </span>
              <span className="shrink-0 text-base font-bold tabular-nums text-foreground">
                {formatPercent(card.noplan)}
              </span>
            </div>

            <div className="flex items-baseline justify-between gap-3">
              <span className="leading-snug text-muted-foreground">
                Кількість задач термін яких минув 3 дні тому
              </span>
              <span className="shrink-0 text-base font-bold tabular-nums text-foreground">
                {formatCount(card.expired)}
              </span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function Home() {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[1720px] flex-col px-5 py-3 sm:px-8 lg:px-10">
      <header className="flex items-center justify-between border-b border-border/70 pb-2.5">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="inline-block size-4 rounded-sm bg-primary"
          />
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Asaichi
          </h1>
        </div>
        <ThemeToggle />
      </header>

      <main className="flex-1 pt-4 pb-2">
        <Suspense fallback={<CardsGridSkeleton />}>
          <CardsGrid />
        </Suspense>
      </main>
    </div>
  );
}
