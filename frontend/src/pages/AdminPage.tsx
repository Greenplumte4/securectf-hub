import { useEffect, useState } from "react";
import request from "../utils/request";
import {
  createChallengeApi,
  deleteChallengeApi,
  getAdminChallengesApi,
  toggleChallengeVisibilityApi,
} from "../api/challenge";

type Challenge = {
  id: number;
  title: string;
  description: string;
  category: string;
  hint: string;
  score: number;
  is_visible: boolean;
};

export default function AdminPage() {
  const [contestTitle, setContestTitle] = useState("");
  const [contestDesc, setContestDesc] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [rankVisible, setRankVisible] = useState(true);

  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [category, setCategory] = useState("");
  const [hint, setHint] = useState("");
  const [flag, setFlag] = useState("");
  const [score, setScore] = useState(100);

  const [challenges, setChallenges] = useState<Challenge[]>([]);

  const loadChallenges = async () => {
    try {
      const res = await getAdminChallengesApi();
      setChallenges(res.data.challenges || []);
    } catch (e: any) {
      alert(e?.response?.data?.error || "Load challenges failed");
    }
  };

  useEffect(() => {
    loadChallenges();
  }, []);

  const createContest = async () => {
    try {
      await request.post("/admin/contest", {
        title: contestTitle,
        description: contestDesc,
        start_time: new Date(startTime).toISOString(),
        end_time: new Date(endTime).toISOString(),
        rank_visible: rankVisible,
      });

      alert("Contest created");
      setContestTitle("");
      setContestDesc("");
      setStartTime("");
      setEndTime("");
      setRankVisible(true);
    } catch (e: any) {
      alert(e?.response?.data?.error || "Create contest failed");
    }
  };

  const createChallenge = async () => {
    try {
      await createChallengeApi({
        title,
        description: desc,
        category,
        hint,
        flag,
        score,
      });

      alert("Challenge created");
      setTitle("");
      setDesc("");
      setCategory("");
      setHint("");
      setFlag("");
      setScore(100);

      loadChallenges();
    } catch (e: any) {
      alert(e?.response?.data?.error || "Create challenge failed");
    }
  };

  const toggleVisibility = async (id: number) => {
    try {
      await toggleChallengeVisibilityApi(id);
      loadChallenges();
    } catch (e: any) {
      alert(e?.response?.data?.error || "Toggle visibility failed");
    }
  };

  const deleteChallenge = async (id: number) => {
    const ok = window.confirm("Delete this challenge?");
    if (!ok) return;

    try {
      await deleteChallengeApi(id);
      loadChallenges();
    } catch (e: any) {
      alert(e?.response?.data?.error || "Delete challenge failed");
    }
  };

  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950">
        <div className="grid gap-6 p-6 lg:grid-cols-[1.3fr_0.7fr]">
          <div>
            <div className="mb-2 text-xs uppercase tracking-[0.25em] text-blue-400">
              Control Center
            </div>
            <h1 className="text-3xl font-bold tracking-tight">Admin Panel</h1>
            <p className="mt-3 max-w-2xl text-sm text-zinc-400">
              Configure the contest, create challenges, and manage visibility from one place.
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-black p-5">
            <div className="text-sm font-semibold text-white">Admin Notes</div>
            <ul className="mt-4 space-y-2 text-sm text-zinc-400">
              <li>• New challenges are hidden by default.</li>
              <li>• Contest time controls submissions.</li>
              <li>• Scoreboard visibility can be toggled.</li>
              <li>• Publish only when ready.</li>
            </ul>
          </div>
        </div>
      </section>

      <div className="grid gap-8 xl:grid-cols-2">
        <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-white">Create Contest</h2>
            <p className="mt-1 text-sm text-zinc-500">
              Set the active competition window and scoreboard visibility.
            </p>
          </div>

          <div className="space-y-4">
            <input
              placeholder="Contest title"
              value={contestTitle}
              onChange={(e) => setContestTitle(e.target.value)}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 text-white outline-none focus:border-blue-500"
            />

            <textarea
              placeholder="Contest description"
              value={contestDesc}
              onChange={(e) => setContestDesc(e.target.value)}
              className="min-h-[110px] w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 text-white outline-none focus:border-blue-500"
            />

            <div className="grid gap-4 md:grid-cols-2">
              <input
                type="datetime-local"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 text-white outline-none focus:border-blue-500"
              />

              <input
                type="datetime-local"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 text-white outline-none focus:border-blue-500"
              />
            </div>

            <label className="flex items-center gap-3 rounded-lg border border-zinc-800 bg-black px-4 py-3 text-sm text-zinc-300">
              <input
                type="checkbox"
                checked={rankVisible}
                onChange={(e) => setRankVisible(e.target.checked)}
              />
              Make scoreboard visible
            </label>

            <button
              onClick={createContest}
              className="w-full rounded-lg bg-blue-600 px-4 py-3 font-medium text-white hover:bg-blue-500"
            >
              Create Contest
            </button>
          </div>
        </section>

        <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-white">Create Challenge</h2>
            <p className="mt-1 text-sm text-zinc-500">
              Add a new challenge. It stays hidden until published.
            </p>
          </div>

          <div className="space-y-4">
            <input
              placeholder="Challenge title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 text-white outline-none focus:border-blue-500"
            />

            <textarea
              placeholder="Challenge description"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              className="min-h-[110px] w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 text-white outline-none focus:border-blue-500"
            />

            <div className="grid gap-4 md:grid-cols-2">
              <input
                placeholder="Category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 text-white outline-none focus:border-blue-500"
              />

              <input
                type="number"
                value={score}
                onChange={(e) => setScore(Number(e.target.value))}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 text-white outline-none focus:border-blue-500"
              />
            </div>

            <input
              placeholder="Hint"
              value={hint}
              onChange={(e) => setHint(e.target.value)}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 text-white outline-none focus:border-blue-500"
            />

            <input
              placeholder="flag{...}"
              value={flag}
              onChange={(e) => setFlag(e.target.value)}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 text-white outline-none focus:border-blue-500"
            />

            <button
              onClick={createChallenge}
              className="w-full rounded-lg bg-emerald-600 px-4 py-3 font-medium text-white hover:bg-emerald-500"
            >
              Create Challenge
            </button>
          </div>
        </section>
      </div>

      <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-white">Challenge Management</h2>
            <p className="mt-1 text-sm text-zinc-500">
              Publish, hide, and delete challenges.
            </p>
          </div>

          <div className="rounded-lg border border-zinc-800 bg-black px-3 py-2 text-sm text-zinc-400">
            Total: {challenges.length}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="border-b border-zinc-800 text-sm text-zinc-400">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Score</th>
                <th className="px-4 py-3">Visibility</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>

            <tbody>
              {challenges.map((ch) => (
                <tr key={ch.id} className="border-b border-zinc-800/60">
                  <td className="px-4 py-4 text-zinc-400">{ch.id}</td>
                  <td className="px-4 py-4 text-white">{ch.title}</td>
                  <td className="px-4 py-4 text-zinc-300">{ch.category}</td>
                  <td className="px-4 py-4 text-blue-400">{ch.score}</td>
                  <td className="px-4 py-4">
                    <span
                      className={`rounded-lg px-2 py-1 text-xs ${
                        ch.is_visible
                          ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/20"
                          : "bg-zinc-800 text-zinc-400 border border-zinc-700"
                      }`}
                    >
                      {ch.is_visible ? "Visible" : "Hidden"}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => toggleVisibility(ch.id)}
                        className="rounded-lg bg-blue-600 px-3 py-2 text-sm text-white hover:bg-blue-500"
                      >
                        {ch.is_visible ? "Hide" : "Publish"}
                      </button>

                      <button
                        onClick={() => deleteChallenge(ch.id)}
                        className="rounded-lg bg-red-600 px-3 py-2 text-sm text-white hover:bg-red-500"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {challenges.length === 0 && (
            <div className="py-10 text-center text-zinc-500">
              No challenges found.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}