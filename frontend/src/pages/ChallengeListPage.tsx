import { useEffect, useMemo, useState } from "react";
import request from "../utils/request";

type Challenge = {
  id: number;
  title: string;
  description: string;
  category: string;
  hint: string;
  score: number;
  solve_count: number;
};

type Contest = {
  id: number;
  title: string;
  description: string;
  start_time: string;
  end_time: string;
  rank_visible: boolean;
  status: "draft" | "running" | "ended";
  created_at: string;
};

function formatTime(ms: number) {
  if (ms <= 0) return "00:00:00";

  const totalSeconds = Math.floor(ms / 1000);
  const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, "0");
  const seconds = String(totalSeconds % 60).padStart(2, "0");

  return `${hours}:${minutes}:${seconds}`;
}

export default function ChallengeListPage() {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [flags, setFlags] = useState<Record<number, string>>({});
  const [contest, setContest] = useState<Contest | null>(null);
  const [countdown, setCountdown] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  const loadChallenges = async () => {
    try {
      const res = await request.get("/challenges");
      setChallenges(res.data.challenges || []);
    } catch {
      alert("Failed to load challenges");
    }
  };

  const loadContest = async () => {
    try {
      const res = await request.get("/contest");
      setContest(res.data.contest || null);
    } catch {
      console.log("Failed to load contest");
    }
  };

  useEffect(() => {
    loadChallenges();
    loadContest();
  }, []);

  useEffect(() => {
    if (!contest) return;

    const timer = setInterval(() => {
      const now = new Date().getTime();

      if (contest.status === "draft") {
        const start = new Date(contest.start_time).getTime();
        setCountdown(formatTime(start - now));
        return;
      }

      if (contest.status === "running") {
        const end = new Date(contest.end_time).getTime();
        setCountdown(formatTime(end - now));
        return;
      }

      setCountdown("00:00:00");
    }, 1000);

    return () => clearInterval(timer);
  }, [contest]);

  const submitFlag = async (challengeId: number) => {
    const flag = flags[challengeId];

    if (!flag) {
      alert("Please enter flag");
      return;
    }

    try {
      const res = await request.post("/submit", {
        challenge_id: challengeId,
        flag,
      });

      alert(res.data.message || "Submitted");

      setFlags((prev) => ({
        ...prev,
        [challengeId]: "",
      }));

      loadChallenges();
    } catch (err: any) {
      alert(err?.response?.data?.error || "Submit failed");
    }
  };

  const categories = useMemo(() => {
    const values = Array.from(new Set(challenges.map((c) => c.category)));
    return ["All", ...values];
  }, [challenges]);

  const filteredChallenges =
    activeCategory === "All"
      ? challenges
      : challenges.filter((ch) => ch.category === activeCategory);

  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950">
        <div className="grid gap-6 p-6 lg:grid-cols-[1.5fr_1fr]">
          <div>
            <div className="mb-2 text-xs uppercase tracking-[0.25em] text-blue-400">
              SecureCTF Arena
            </div>
            <h1 className="text-3xl font-bold tracking-tight">
              {contest?.title || "Challenges"}
            </h1>
            <p className="mt-3 max-w-2xl text-sm text-zinc-400">
              {contest?.description || "Find weaknesses, capture flags, and climb the board."}
            </p>

            <div className="mt-5 flex flex-wrap gap-3">
              <div className="rounded-xl border border-zinc-800 bg-black px-4 py-3">
                <div className="text-xs text-zinc-500">Status</div>
                <div className="mt-1 font-semibold capitalize text-white">
                  {contest?.status || "unknown"}
                </div>
              </div>

              <div className="rounded-xl border border-zinc-800 bg-black px-4 py-3">
                <div className="text-xs text-zinc-500">
                  {contest?.status === "draft"
                    ? "Starts In"
                    : contest?.status === "running"
                    ? "Ends In"
                    : "Contest Ended"}
                </div>
                <div className="mt-1 font-mono text-xl font-bold text-blue-400">
                  {countdown || "00:00:00"}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-black p-5">
            <div className="text-sm font-semibold text-white">Rules</div>
            <ul className="mt-4 space-y-2 text-sm text-zinc-400">
              <li>• Submit the correct flag to earn points.</li>
              <li>• Repeated correct solves do not add score.</li>
              <li>• Submission rate limits are enabled.</li>
              <li>• Only visible challenges are shown.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="flex flex-wrap gap-2">
        {categories.map((category) => {
          const active = activeCategory === category;
          return (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`rounded-lg px-4 py-2 text-sm transition ${
                active
                  ? "bg-blue-600 text-white"
                  : "border border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-blue-500/40 hover:text-white"
              }`}
            >
              {category}
            </button>
          );
        })}
      </section>

      <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {filteredChallenges.map((ch) => (
          <div
            key={ch.id}
            className="group rounded-2xl border border-zinc-800 bg-zinc-950 p-6 shadow-lg transition hover:border-blue-500/40 hover:shadow-blue-500/5"
          >
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-lg font-semibold text-white group-hover:text-blue-300">
                {ch.title}
              </h2>

              <div className="rounded-lg border border-zinc-800 bg-black px-2 py-1 text-xs text-zinc-400">
                Solved {ch.solve_count}
              </div>
            </div>

            <p className="mt-3 text-sm leading-6 text-zinc-400">
              {ch.description}
            </p>

            <div className="mt-4 flex flex-wrap gap-2 text-xs">
              <span className="rounded-lg border border-zinc-800 bg-black px-2 py-1 text-zinc-300">
                {ch.category}
              </span>
              <span className="rounded-lg border border-blue-500/20 bg-blue-500/10 px-2 py-1 text-blue-300">
                {ch.score} pts
              </span>
            </div>

            {ch.hint && (
              <div className="mt-4 rounded-lg border border-zinc-800 bg-black/60 px-3 py-2 text-xs text-zinc-500">
                Hint: {ch.hint}
              </div>
            )}

            <div className="mt-5 flex gap-2">
              <input
                value={flags[ch.id] || ""}
                onChange={(e) =>
                  setFlags((prev) => ({
                    ...prev,
                    [ch.id]: e.target.value,
                  }))
                }
                placeholder="flag{...}"
                className="flex-1 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
              />

              <button
                onClick={() => submitFlag(ch.id)}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500"
              >
                Submit
              </button>
            </div>
          </div>
        ))}
      </section>

      {filteredChallenges.length === 0 && (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-10 text-center text-zinc-500">
          No challenges in this category.
        </div>
      )}
    </div>
  );
}