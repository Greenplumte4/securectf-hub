import { useEffect, useState } from "react";
import request from "../utils/request";

type ScoreboardItem = {
  rank: number;
  username: string;
  score: number;
};

export default function ScoreboardPage() {
  const [scoreboard, setScoreboard] = useState<ScoreboardItem[]>([]);
  const [live, setLive] = useState(false);

  const loadScoreboard = async () => {
    try {
      const res = await request.get("/scoreboard");
      setScoreboard(res.data.scoreboard || []);
    } catch (err: any) {
      alert(err?.response?.data?.error || "Failed to load scoreboard");
    }
  };

  useEffect(() => {
    loadScoreboard();

    const protocol = window.location.protocol === "https:" ? "wss" : "ws";
    const ws = new WebSocket(`${protocol}://${window.location.host}/ws/scoreboard`);

    ws.onopen = () => {
      setLive(true);
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.scoreboard) {
        setScoreboard(data.scoreboard);
      }
    };

    ws.onerror = () => {
      setLive(false);
      console.log("WebSocket error");
    };

    ws.onclose = () => {
      setLive(false);
    };

    return () => {
      ws.close();
    };
  }, []);

  const topThree = scoreboard.slice(0, 3);

  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950">
        <div className="grid gap-6 p-6 lg:grid-cols-[1.3fr_0.7fr]">
          <div>
            <div className="mb-2 text-xs uppercase tracking-[0.25em] text-blue-400">
              Live Rankings
            </div>
            <h1 className="text-3xl font-bold tracking-tight">Scoreboard</h1>
            <p className="mt-3 max-w-2xl text-sm text-zinc-400">
              Real-time standings update automatically when players solve challenges.
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-black p-5">
            <div className="text-sm font-semibold text-white">Connection</div>
            <div className="mt-4 flex items-center gap-3">
              <span
                className={`inline-block h-3 w-3 rounded-full ${
                  live ? "bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.8)]" : "bg-red-400"
                }`}
              />
              <span className="text-sm text-zinc-300">
                {live ? "Live updates enabled" : "Disconnected"}
              </span>
            </div>

            <div className="mt-4 text-sm text-zinc-500">
              Total Players: <span className="text-zinc-300">{scoreboard.length}</span>
            </div>
          </div>
        </div>
      </section>

      {topThree.length > 0 && (
        <section className="grid gap-4 md:grid-cols-3">
          {topThree.map((player, index) => {
            const styles = [
              "border-yellow-500/30 bg-yellow-500/10",
              "border-zinc-500/30 bg-zinc-500/10",
              "border-amber-700/30 bg-amber-700/10",
            ];

            const labels = ["🥇 1st", "🥈 2nd", "🥉 3rd"];

            return (
              <div
                key={player.username}
                className={`rounded-2xl border p-6 ${styles[index] || "border-zinc-800 bg-zinc-950"}`}
              >
                <div className="text-sm text-zinc-300">{labels[index] || `#${player.rank}`}</div>
                <div className="mt-3 text-2xl font-bold text-white">{player.username}</div>
                <div className="mt-2 text-sm text-zinc-400">Current Score</div>
                <div className="mt-1 text-3xl font-bold text-blue-400">{player.score}</div>
              </div>
            );
          })}
        </section>
      )}

      <section className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950">
        <div className="border-b border-zinc-800 bg-zinc-900/80 px-6 py-4">
          <h2 className="text-lg font-semibold text-white">Full Rankings</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-zinc-900 text-sm text-zinc-400">
              <tr>
                <th className="px-6 py-3">Rank</th>
                <th className="px-6 py-3">Player</th>
                <th className="px-6 py-3">Score</th>
              </tr>
            </thead>

            <tbody>
              {scoreboard.map((item) => (
                <tr
                  key={item.username}
                  className="border-t border-zinc-800 transition hover:bg-zinc-900"
                >
                  <td className="px-6 py-4 font-semibold text-white">
                    {item.rank <= 3 ? (
                      <span>
                        {item.rank === 1 && "🥇 "}
                        {item.rank === 2 && "🥈 "}
                        {item.rank === 3 && "🥉 "}
                        {item.rank}
                      </span>
                    ) : (
                      item.rank
                    )}
                  </td>

                  <td className="px-6 py-4 text-zinc-200">{item.username}</td>

                  <td className="px-6 py-4 font-semibold text-blue-400">
                    {item.score}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {scoreboard.length === 0 && (
          <div className="p-10 text-center text-zinc-500">No ranking data yet.</div>
        )}
      </section>
    </div>
  );
}