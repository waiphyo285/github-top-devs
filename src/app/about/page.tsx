import React from "react";
import { Metadata } from "next";
import { BookOpen, Globe, Zap, Users, Scale } from "lucide-react";
import { GithubIcon as Github } from "@/components/custom/github-icon";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "About | Github Top Devs",
  description:
    "Learn about the GitHub Top Devs 80/20 normalized ranking methodology, open-source contribution scoring, and data sourcing pipeline.",
};

export const revalidate = 3600;

export default function AboutPage() {
  return (
    <div className="space-y-12 pb-12 max-w-4xl mx-auto">
      <div className="border-b border-border/20 pb-6">
        <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-neutral-950 to-neutral-600 bg-clip-text text-transparent flex items-center gap-2.5">
          <span>About</span>
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Learn about our metrics, 80/20 ranking methodology, and data sourcing
          pipeline.
        </p>
      </div>

      <section className="space-y-6">
        <div className="flex items-center gap-2 text-foreground">
          <Scale className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-bold tracking-tight">
            GitHub Top Devs Ranking
          </h2>
        </div>

        <Card className="border-border/40 bg-card/25 backdrop-blur-md overflow-hidden">
          <CardHeader className="bg-card/40 border-b border-border/30">
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <Zap className="h-4.5 w-4.5 text-primary" />
              <span>Normalized 80/20 Score Formula</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-5">
            <p className="text-sm text-muted-foreground leading-relaxed">
              Our ranking system evaluates developers based on two dimensions:
              open-source contribution activity and community influence. Both
              metrics are logarithmically normalized to a{" "}
              <strong className="text-foreground">0–100 scale</strong> across
              the global developer population so one follower is never weighted
              the same as one contribution.
            </p>

            <div className="p-5 rounded-xl bg-secondary/60 border border-border/45 flex flex-col items-center justify-center text-center space-y-2">
              <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
                Formula (0–100 Scale)
              </span>
              <code className="text-base sm:text-lg font-mono font-bold text-primary bg-background px-4 py-2 rounded-lg border border-border">
                Score = (0.80 &times; C) + (0.20 &times; F)
              </code>
              <span className="text-xs text-muted-foreground">
                C = normalized public contribution score (0–100) &middot; F =
                normalized follower score (0–100)
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="space-y-2">
                <h4 className="text-sm font-bold text-foreground flex items-center gap-1.5">
                  <BookOpen className="h-4 w-4 text-primary" />
                  <span>80% Contribution Score</span>
                </h4>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Measures verifiable public open-source activity—commits,
                  merged pull requests, code reviews, and issue discussions—over
                  a rolling 12-month window.
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="text-sm font-bold text-foreground flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-primary" />
                  <span>20% Community Score</span>
                </h4>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Measures GitHub followers as an indicator of community reach
                  and influence without allowing popularity alone to outweigh
                  active open-source work.
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-border/40 bg-background/50 p-4 flex items-start gap-3">
              <Globe className="h-4 w-4 text-primary shrink-0 mt-0.5" />
              <p className="text-xs text-muted-foreground leading-relaxed">
                <strong className="text-foreground">
                  Consistent Global &amp; Regional Scoring:
                </strong>{" "}
                Every developer&apos;s score is calculated once against the
                global population. Regional country leaderboards filter those
                same global scores by country so rankings remain fair and
                comparable everywhere.
              </p>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="space-y-6">
        <div className="flex items-center gap-2 text-foreground">
          <Github className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-bold tracking-tight">
            Data Pipeline &amp; Credits
          </h2>
        </div>

        <Card className="border-border/40 bg-card/25 backdrop-blur-md">
          <CardContent className="p-6 space-y-4">
            <p className="text-sm text-muted-foreground leading-relaxed">
              Github Top Devs is a{" "}
              <strong className="text-foreground">
                read-only client web interface
              </strong>
              . We do not run databases, query credentials, or track user
              activity.
            </p>
            <p className="text-sm text-muted-foreground leading-relaxed">
              All stats, ranks, avatars, and profile metadata are fetched
              directly from the open-source{" "}
              <a
                href="https://github.com/gayanvoice/top-github-users"
                target="_blank"
                rel="noreferrer"
                className="text-primary hover:underline font-bold"
              >
                top-github-users
              </a>{" "}
              repository curated by gayanvoice. The repository automatically
              crawls and updates list files daily utilizing GitHub Actions.
            </p>
          </CardContent>
        </Card>
      </section>

      <div className="flex justify-center pt-4 border-t border-border/20 text-xs text-muted-foreground/60 gap-1.5 items-center font-mono">
        <span>Github Top Devs Client (v1.0.0)</span>
      </div>
    </div>
  );
}
