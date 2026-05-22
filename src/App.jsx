import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  Bug,
  Lock,
  ShieldCheck,
  BarChart3,
  Keyboard,
  Layers,
  Plus,
  Search,
  Trophy,
  Users,
  Zap,
} from "lucide-react";

const modes = [
  "基礎練習",
  "基本練習",
  "応用練習",
  "検定対策練習",
  "模擬試験",
  "腕試し",
];

const basicPracticeGroups = [
  {
    title: "アルファベット範囲",
    items: ["A-G", "H-N", "O-U", "V-Z", "ミニテスト"],
  },
  {
    title: "中段練習",
    items: ["左手中段", "右手中段", "左右中段", "中段ミニテスト"],
  },
  {
    title: "上段練習",
    items: ["左手上段", "右手上段", "左右上中段", "上段ミニテスト"],
  },
  {
    title: "下段練習",
    items: ["左手下段", "右手下段", "左右下中段", "下段ミニテスト"],
  },
  {
    title: "ランダム練習",
    items: ["上中下段ランダム"],
  },
];

const mainPracticeGroups = [
  {
    title: "50音練習",
    items: ["50音（あかさたな）", "50音（はまやらわ）"],
  },
  {
    title: "単語練習",
    items: ["2文字単語", "3文字単語", "4文字単語", "ミニテスト"],
  },
  {
    title: "濁音・半濁音・拗音・促音・長音",
    items: [
      "濁音・半濁音",
      "拗音・促音1文字",
      "拗音・促音3文字",
      "拗音・促音4文字",
      "長音",
      "濁音・半濁音・拗音・促音・長音 ミニテスト",
    ],
  },
  {
    title: "ん練習",
    items: ["○ん○単語", "○ん○ん単語", "○っ○ん単語", "ん練習 ミニテスト"],
  },
];

const appliedPracticeGroups = [
  {
    title: "短文練習",
    items: ["短文練習 5文字", "短文練習 8文字", "短文練習 15文字"],
  },
  {
    title: "長文練習",
    items: ["長文練習 昔話", "長文練習 童話", "長文練習 童話", "長文練習 名作"],
  },
  {
    title: "記号練習",
    items: ["記号練習"],
  },
];

const examPrepGroups = [
  {
    title: "8級",
    items: ["8級 単キー", "8級 カナ", "8級 単語"],
  },
  {
    title: "7級",
    items: ["7級 単キー", "7級 カナ", "7級 単語"],
  },
  {
    title: "6級",
    items: ["6級 単キー", "6級 カナ", "6級 単語"],
  },
  {
    title: "5級",
    items: ["5級 カナ", "5級 単語", "5級 短文"],
  },
  {
    title: "4級",
    items: ["4級 カナ", "4級 単語", "4級 短文"],
  },
  {
    title: "3級",
    items: ["3級 単語", "3級 短文", "3級 長文"],
  },
  {
    title: "2級",
    items: ["2級 単語", "2級 短文", "2級 長文"],
  },
  {
    title: "1級",
    items: ["1級 単語", "1級 短文", "1級 長文"],
  },
  {
    title: "特級",
    items: ["特級 単語", "特級 短文", "特級 長文"],
  },
];

const initialRecords = [];

function getEtypingLevel(score) {
  if (score >= 300) return "Good!以上";
  if (score >= 277) return "Good!";
  if (score >= 260) return "S";
  if (score >= 243) return "A+";
  if (score >= 226) return "A";
  if (score >= 209) return "A-";
  if (score >= 192) return "B+";
  if (score >= 175) return "B";
  if (score >= 158) return "B-";
  if (score >= 141) return "C+";
  if (score >= 124) return "C";
  if (score >= 107) return "C-";
  if (score >= 90) return "D+";
  if (score >= 73) return "D";
  if (score >= 56) return "D-";
  if (score >= 39) return "E+";
  if (score >= 22) return "E";
  return "E-";
}

function getUseLevel(score, accuracy) {
  const numericAccuracy = Number(accuracy);
  if (score >= 300 && numericAccuracy >= 97) return "爆速。長文・事務・チャット全部強い";
  if (score >= 226 && numericAccuracy >= 95) return "チャット・学校提出物はかなり快適";
  if (score >= 175) return "普段のPC利用はだいたいOK";
  if (score >= 107) return "文字入力はできる。正確さ練習で伸びる";
  return "まずはホームポジション練習がおすすめ";
}

function percentileLabel(record, records) {
  const sorted = [...records].sort((a, b) => Number(b.score) - Number(a.score));
  const rank = sorted.findIndex((r) => r.id === record.id) + 1;
  const topPercent = Math.ceil((rank / sorted.length) * 100);
  return `上位${topPercent}% / ${rank}位`;
}

function getLessonGroups(mode) {
  if (mode === "基礎練習") return basicPracticeGroups;
  if (mode === "基本練習") return mainPracticeGroups;
  if (mode === "応用練習") return appliedPracticeGroups;
  if (mode === "検定対策練習" || mode === "模擬試験") return examPrepGroups;
  return [];
}

function modeNeedsLesson(mode) {
  return ["基礎練習", "基本練習", "応用練習", "検定対策練習", "模擬試験"].includes(mode);
}

function buildRecord(form) {
  const score = Number(form.score);
  const accuracy = Number(form.accuracy);
  const isFoundationPractice = form.mode === "基礎練習";
  const isMockExam = form.mode === "模擬試験";
  const needsLesson = modeNeedsLesson(form.mode);

  const speedLabel = isMockExam
    ? "-"
    : isFoundationPractice
      ? `${form.wps || "未入力"} WPS`
      : `${form.wpm || "未入力"} WPM`;

  return {
    id: Date.now(),
    name: form.name.trim(),
    mode: form.mode,
    lesson: needsLesson ? form.lesson : "-",
    score,
    level: isMockExam ? "-" : form.level || getEtypingLevel(score),
    inputTime: needsLesson && !isMockExam ? form.inputTime || "未入力" : "-",
    inputChars: needsLesson && !isMockExam ? form.inputChars || "未入力" : "-",
    miss: isMockExam ? "-" : Number(form.miss || 0),
    speedLabel,
    accuracy: isMockExam ? "-" : accuracy || 0,
    weakKeys: isMockExam ? "-" : form.weakKeys || "未入力",
    grade: isMockExam ? form.grade || "未入力" : "-",
    memo: form.memo || (isMockExam ? "模擬試験はスコアだけ" : getUseLevel(score, accuracy || 0)),
  };
}

function isValidForm(form) {
  if (!form.mode) return false;
  if (modeNeedsLesson(form.mode) && !form.lesson) return false;
  if (!form.name.trim()) return false;
  return Number(form.score) > 0;
}

const emptyForm = {
  name: "",
  mode: "",
  lesson: "",
  score: "",
  level: "",
  inputTime: "",
  inputChars: "",
  miss: "",
  wps: "",
  wpm: "",
  accuracy: "",
  weakKeys: "",
  grade: "",
  memo: "",
};

const initialBugReports = [];

const emptyBugForm = {
  title: "",
  detail: "",
  page: "",
  priority: "ふつう",
};

function isOwnerCodeCorrect(code) {
  return code.trim() === "hayato";
}

function isValidBugReport(bugForm) {
  return Boolean(bugForm.title.trim() && bugForm.detail.trim());
}

const selfTests = [
  {
    name: "模擬試験はスコアだけの記録になる",
    run: () => {
      const record = buildRecord({
        ...emptyForm,
        name: "テスト",
        mode: "模擬試験",
        grade: "8級",
        lesson: "8級 単キー",
        score: "123",
        accuracy: "99",
        wpm: "200",
        weakKeys: "A",
      });
      return (
        record.level === "-" &&
        record.accuracy === "-" &&
        record.speedLabel === "-" &&
        record.weakKeys === "-" &&
        record.grade === "8級"
      );
    },
  },
  {
    name: "腕試しはレッスン選択なしで登録できる",
    run: () => isValidForm({ ...emptyForm, name: "テスト", mode: "腕試し", score: "200" }),
  },
  {
    name: "基礎練習はレッスン未選択だと登録できない",
    run: () => !isValidForm({ ...emptyForm, name: "テスト", mode: "基礎練習", score: "200" }),
  },
  {
    name: "はやと用コードが正しいと管理者モードを開ける",
    run: () => isOwnerCodeCorrect("hayato"),
  },
  {
    name: "空のバグ報告は登録しない",
    run: () => !isValidBugReport({ ...emptyBugForm, title: "", detail: "" }),
  },
];

if (typeof console !== "undefined") {
  selfTests.forEach((test) => {
    console.assert(test.run(), `Self test failed: ${test.name}`);
  });
}

export default function ETypingScoreBoardPrototype() {
  const [records, setRecords] = useState(initialRecords);
  const [selectedMode, setSelectedMode] = useState("全部");
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [bugReports, setBugReports] = useState(initialBugReports);
  const [bugForm, setBugForm] = useState(emptyBugForm);
  const [ownerCode, setOwnerCode] = useState("");
  const [ownerUnlocked, setOwnerUnlocked] = useState(false);

  const isFoundationPractice = form.mode === "基礎練習";
  const isMockExam = form.mode === "模擬試験";
  const needsLesson = modeNeedsLesson(form.mode);
  const lessonGroups = getLessonGroups(form.mode);
  const canShowFields = Boolean(form.mode && (!needsLesson || form.lesson));

  const filteredRecords = useMemo(() => {
    return records
      .filter((record) => selectedMode === "全部" || record.mode === selectedMode)
      .filter((record) => record.name.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => Number(b.score) - Number(a.score));
  }, [records, selectedMode, search]);

  const stats = useMemo(() => {
    if (!filteredRecords.length) {
      return { avgScore: 0, avgAccuracy: 0, best: null };
    }

    const avg = (key) => {
      const values = filteredRecords
        .map((record) => Number(record[key]))
        .filter((value) => Number.isFinite(value));
      if (!values.length) return 0;
      return values.reduce((sum, value) => sum + value, 0) / values.length;
    };

    return {
      avgScore: Math.round(avg("score")),
      avgAccuracy: avg("accuracy").toFixed(1),
      best: filteredRecords[0],
    };
  }, [filteredRecords]);

  function addRecord() {
    if (!isValidForm(form)) return;
    setRecords([buildRecord(form), ...records]);
    setForm(emptyForm);
  }

  function selectMode(mode) {
    setForm({ ...emptyForm, mode });
  }

  function selectMockGrade(grade) {
    setForm({ ...form, grade, lesson: "" });
  }

  function selectLesson(lesson) {
    setForm({ ...form, lesson });
  }

  function addBugReport() {
    if (!isValidBugReport(bugForm)) return;

    const report = {
      id: Date.now(),
      title: bugForm.title.trim(),
      detail: bugForm.detail.trim(),
      page: bugForm.page.trim() || "未入力",
      priority: bugForm.priority,
      status: "未確認",
      createdAt: new Date().toLocaleString("ja-JP"),
    };

    setBugReports([report, ...bugReports]);
    setBugForm(emptyBugForm);
  }

  function unlockOwnerPanel() {
    if (isOwnerCodeCorrect(ownerCode)) {
      setOwnerUnlocked(true);
      setOwnerCode("");
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 p-4 text-slate-100 sm:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <motion.header
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl bg-gradient-to-br from-indigo-500 via-sky-500 to-cyan-400 p-6 shadow-2xl sm:p-8"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-sm font-medium text-white">
                <Keyboard size={16} /> e-typing練習スコア共有サイト案
              </div>
              <h1 className="text-3xl font-black tracking-tight text-white sm:text-5xl">
                Typing Score Hub
              </h1>
              <p className="mt-3 max-w-2xl text-white/90">
                基礎練習・基本練習・応用練習・検定対策練習・模擬試験・腕試しのスコアをまとめて、平均・順位・上位何%・使えるレベルを自動で見える化します。
              </p>
            </div>
            <div className="rounded-2xl bg-white/15 p-4 text-white backdrop-blur">
              <p className="text-sm opacity-90">現在の登録</p>
              <p className="text-3xl font-black">{records.length}人</p>
            </div>
          </div>
        </motion.header>

        <div className="grid gap-4 md:grid-cols-4">
          <StatCard icon={<Users />} label="人数" value={`${filteredRecords.length}人`} />
          <StatCard icon={<BarChart3 />} label="平均スコア" value={stats.avgScore} />
          <StatCard icon={<Zap />} label="平均正確率" value={stats.avgAccuracy} />
          <StatCard icon={<Trophy />} label="最高スコア" value={stats.best ? stats.best.score : 0} />
        </div>

        <Card className="rounded-3xl border-slate-800 bg-slate-900/80 text-slate-100 shadow-xl">
          <CardContent className="p-5 sm:p-6">
            <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
              <div>
                <h2 className="mb-4 flex items-center gap-2 text-xl font-black">
                  <Plus className="text-cyan-300" /> まず項目を選ぶ
                </h2>

                <div className="mb-5 grid gap-2 sm:grid-cols-3">
                  {modes.map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => selectMode(mode)}
                      className={`rounded-2xl border px-4 py-3 text-left font-bold transition ${
                        form.mode === mode
                          ? "border-cyan-300 bg-cyan-400 text-slate-950"
                          : "border-slate-700 bg-slate-950 text-slate-200 hover:border-cyan-400"
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>

                {!form.mode && (
                  <div className="rounded-3xl border border-dashed border-slate-700 bg-slate-950 p-6 text-slate-300">
                    先に「基礎練習」「基本練習」「応用練習」「検定対策練習」「模擬試験」「腕試し」から選ぶと、入力欄が出ます。
                  </div>
                )}

                {needsLesson && (
                  <LessonPicker
                    form={form}
                    isMockExam={isMockExam}
                    lessonGroups={lessonGroups}
                    onSelectGrade={selectMockGrade}
                    onSelectLesson={selectLesson}
                  />
                )}

                {canShowFields && (
                  <>
                    <h3 className="mb-3 text-lg font-black text-cyan-200">
                      {form.mode}
                      {needsLesson ? ` / ${form.lesson}` : ""} の記録を追加
                    </h3>

                    {isMockExam ? (
                      <div className="grid gap-3 sm:grid-cols-2">
                        <Input
                          label="名前"
                          value={form.name}
                          onChange={(value) => setForm({ ...form, name: value })}
                          placeholder="例：はやと"
                        />
                        <Input
                          label="スコア"
                          type="number"
                          value={form.score}
                          onChange={(value) => setForm({ ...form, score: value })}
                          placeholder="例：231"
                        />
                      </div>
                    ) : (
                      <div className="grid gap-3 sm:grid-cols-2">
                        <Input
                          label="名前"
                          value={form.name}
                          onChange={(value) => setForm({ ...form, name: value })}
                          placeholder="例：はやと"
                        />
                        <Input
                          label="スコア"
                          type="number"
                          value={form.score}
                          onChange={(value) =>
                            setForm({ ...form, score: value, level: getEtypingLevel(Number(value || 0)) })
                          }
                          placeholder="例：231"
                        />
                        <Input
                          label="レベル"
                          value={form.level}
                          onChange={(value) => setForm({ ...form, level: value })}
                          placeholder="例：A、B+、Good!"
                        />
                        {needsLesson && (
                          <>
                            <Input
                              label="入力時間"
                              value={form.inputTime}
                              onChange={(value) => setForm({ ...form, inputTime: value })}
                              placeholder="例：60秒"
                            />
                            <Input
                              label="入力文字数"
                              value={form.inputChars}
                              onChange={(value) => setForm({ ...form, inputChars: value })}
                              placeholder="例：180文字"
                            />
                            <Input
                              label="WPS"
                              type="number"
                              value={form.wps}
                              onChange={(value) => setForm({ ...form, wps: value })}
                              placeholder="例：3.0"
                            />
                          </>
                        )}
                        {!isFoundationPractice && (
                          <Input
                            label="WPM"
                            type="number"
                            value={form.wpm}
                            onChange={(value) => setForm({ ...form, wpm: value })}
                            placeholder="例：255"
                          />
                        )}
                        <Input
                          label="ミス入力数"
                          type="number"
                          value={form.miss}
                          onChange={(value) => setForm({ ...form, miss: value })}
                          placeholder="例：6"
                        />
                        <Input
                          label="正確率"
                          type="number"
                          value={form.accuracy}
                          onChange={(value) => setForm({ ...form, accuracy: value })}
                          placeholder="例：97.8"
                        />
                        <Input
                          label="苦手キー"
                          value={form.weakKeys}
                          onChange={(value) => setForm({ ...form, weakKeys: value })}
                          placeholder="例：R, T, P"
                        />
                      </div>
                    )}

                    {!isMockExam && (
                      <textarea
                        className="mt-3 min-h-[90px] w-full rounded-2xl border border-slate-700 bg-slate-950 px-3 py-3 outline-none focus:border-cyan-300"
                        value={form.memo}
                        onChange={(event) => setForm({ ...form, memo: event.target.value })}
                        placeholder="メモ：練習内容、テーマ、感想など"
                      />
                    )}

                    <Button
                      onClick={addRecord}
                      className="mt-3 rounded-2xl bg-cyan-400 px-6 py-6 font-black text-slate-950 hover:bg-cyan-300"
                    >
                      追加する
                    </Button>
                  </>
                )}
              </div>

              <div className="rounded-3xl border border-slate-800 bg-slate-950 p-5">
                <h2 className="mb-3 flex items-center gap-2 text-xl font-black">
                  <AlertTriangle className="text-yellow-300" /> 公開サイトで大事なこと
                </h2>
                <div className="space-y-3 text-sm leading-6 text-slate-300">
                  <p>
                    名前は本名じゃなくてニックネーム推奨。公開ランキングなので、学校名・住所・連絡先は入力させない設計が安全です。
                  </p>
                  <p>
                    e-typing公式っぽく見せすぎないように、「非公式の記録共有サイト」と書くのがおすすめです。
                  </p>
                  <p>
                    スコアは手入力スタートが安全。公式サイトを勝手に自動取得する仕組みは作らない方が安心です。
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <BugReportPanel
          bugForm={bugForm}
          setBugForm={setBugForm}
          addBugReport={addBugReport}
          bugReports={bugReports}
          ownerCode={ownerCode}
          setOwnerCode={setOwnerCode}
          ownerUnlocked={ownerUnlocked}
          unlockOwnerPanel={unlockOwnerPanel}
          setOwnerUnlocked={setOwnerUnlocked}
        />

        <Card className="rounded-3xl border-slate-800 bg-slate-900/80 text-slate-100 shadow-xl">
          <CardContent className="p-5 sm:p-6">
            <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <h2 className="flex items-center gap-2 text-xl font-black">
                <Trophy className="text-yellow-300" /> ランキング
              </h2>
              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative">
                  <Search className="absolute left-3 top-3.5 text-slate-500" size={18} />
                  <input
                    className="w-full rounded-2xl border border-slate-700 bg-slate-950 py-3 pl-10 pr-3 outline-none focus:border-cyan-300 sm:w-56"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="名前で検索"
                  />
                </div>
                <select
                  className="rounded-2xl border border-slate-700 bg-slate-950 px-3 py-3 outline-none focus:border-cyan-300"
                  value={selectedMode}
                  onChange={(event) => setSelectedMode(event.target.value)}
                >
                  <option>全部</option>
                  {modes.map((mode) => (
                    <option key={mode}>{mode}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-800">
              <table className="w-full min-w-[1100px] text-left text-sm">
                <thead className="bg-slate-950 text-slate-300">
                  <tr>
                    <Th>順位</Th>
                    <Th>名前</Th>
                    <Th>項目</Th>
                    <Th>練習内容</Th>
                    <Th>スコア</Th>
                    <Th>レベル</Th>
                    <Th>入力時間</Th>
                    <Th>入力文字数</Th>
                    <Th>ミス入力数</Th>
                    <Th>速度</Th>
                    <Th>正確率</Th>
                    <Th>苦手キー</Th>
                    <Th>級/段</Th>
                    <Th>使える目安</Th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRecords.map((record, index) => (
                    <tr key={record.id} className="border-t border-slate-800 hover:bg-slate-800/50">
                      <Td>
                        <div className="font-black text-cyan-300">{index + 1}位</div>
                        <div className="text-xs text-slate-400">{percentileLabel(record, filteredRecords)}</div>
                      </Td>
                      <Td className="font-bold">{record.name}</Td>
                      <Td>{record.mode}</Td>
                      <Td>{record.lesson || "-"}</Td>
                      <Td className="text-lg font-black text-yellow-300">{record.score}</Td>
                      <Td>
                        {record.level === "-" ? (
                          <span className="text-slate-500">-</span>
                        ) : (
                          <span className="rounded-full bg-cyan-400/15 px-3 py-1 font-bold text-cyan-200">
                            {record.level}
                          </span>
                        )}
                      </Td>
                      <Td>{record.inputTime}</Td>
                      <Td>{record.inputChars}</Td>
                      <Td>{record.miss}</Td>
                      <Td>{record.speedLabel}</Td>
                      <Td>{record.accuracy}</Td>
                      <Td>{record.weakKeys}</Td>
                      <Td>
                        {record.grade === "-" ? (
                          <span className="text-slate-500">対象外</span>
                        ) : (
                          <span className="rounded-full bg-cyan-400/15 px-3 py-1 font-bold text-cyan-200">
                            {record.grade}
                          </span>
                        )}
                      </Td>
                      <Td>{record.memo || getUseLevel(record.score, record.accuracy)}</Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function LessonPicker({ form, isMockExam, lessonGroups, onSelectGrade, onSelectLesson }) {
  return (
    <div className="mb-5 rounded-3xl border border-slate-800 bg-slate-950 p-5">
      <h3 className="mb-4 flex items-center gap-2 text-lg font-black text-cyan-200">
        <Layers size={20} /> {form.mode}の中身を選ぶ
      </h3>

      {isMockExam ? (
        <div className="space-y-5">
          <div>
            <p className="mb-2 text-sm font-bold text-slate-400">1. 何級か選ぶ</p>
            <div className="grid gap-2 sm:grid-cols-3">
              {examPrepGroups.map((group) => (
                <button
                  key={group.title}
                  type="button"
                  onClick={() => onSelectGrade(group.title)}
                  className={`rounded-2xl border px-3 py-3 text-left text-sm font-bold transition ${
                    form.grade === group.title
                      ? "border-cyan-300 bg-cyan-400 text-slate-950"
                      : "border-slate-700 bg-slate-900 text-slate-200 hover:border-cyan-400"
                  }`}
                >
                  {group.title}
                </button>
              ))}
            </div>
          </div>

          {form.grade && (
            <div>
              <p className="mb-2 text-sm font-bold text-slate-400">2. {form.grade}の種類を選ぶ</p>
              <div className="grid gap-2 sm:grid-cols-3">
                {(examPrepGroups.find((group) => group.title === form.grade)?.items || []).map((item, itemIndex) => {
                  const itemName = item.replace(`${form.grade} `, "");
                  return (
                    <button
                      key={`${item}-${itemIndex}`}
                      type="button"
                      onClick={() => onSelectLesson(item)}
                      className={`rounded-2xl border px-3 py-3 text-left text-sm font-bold transition ${
                        form.lesson === item
                          ? "border-cyan-300 bg-cyan-400 text-slate-950"
                          : "border-slate-700 bg-slate-900 text-slate-200 hover:border-cyan-400"
                      }`}
                    >
                      {itemName}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {lessonGroups.map((group) => (
            <div key={group.title}>
              <p className="mb-2 text-sm font-bold text-slate-400">{group.title}</p>
              <div className="grid gap-2 sm:grid-cols-3">
                {group.items.map((item, itemIndex) => (
                  <button
                    key={`${item}-${itemIndex}`}
                    type="button"
                    onClick={() => onSelectLesson(item)}
                    className={`rounded-2xl border px-3 py-3 text-left text-sm font-bold transition ${
                      form.lesson === item
                        ? "border-cyan-300 bg-cyan-400 text-slate-950"
                        : "border-slate-700 bg-slate-900 text-slate-200 hover:border-cyan-400"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function BugReportPanel({
  bugForm,
  setBugForm,
  addBugReport,
  bugReports,
  ownerCode,
  setOwnerCode,
  ownerUnlocked,
  unlockOwnerPanel,
  setOwnerUnlocked,
}) {
  return (
    <Card className="rounded-3xl border-slate-800 bg-slate-900/80 text-slate-100 shadow-xl">
      <CardContent className="p-5 sm:p-6">
        <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
          <div>
            <h2 className="mb-4 flex items-center gap-2 text-xl font-black">
              <Bug className="text-rose-300" /> バグ報告を入力
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label="バグのタイトル"
                value={bugForm.title}
                onChange={(value) => setBugForm({ ...bugForm, title: value })}
                placeholder="例：追加ボタンが反応しない"
              />
              <Input
                label="場所"
                value={bugForm.page}
                onChange={(value) => setBugForm({ ...bugForm, page: value })}
                placeholder="例：模擬試験の入力画面"
              />
              <label className="space-y-1 sm:col-span-2">
                <span className="text-sm text-slate-300">優先度</span>
                <select
                  className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-3 py-3 outline-none focus:border-cyan-300"
                  value={bugForm.priority}
                  onChange={(event) => setBugForm({ ...bugForm, priority: event.target.value })}
                >
                  <option>低め</option>
                  <option>ふつう</option>
                  <option>高め</option>
                  <option>緊急</option>
                </select>
              </label>
            </div>
            <textarea
              className="mt-3 min-h-[110px] w-full rounded-2xl border border-slate-700 bg-slate-950 px-3 py-3 outline-none focus:border-cyan-300"
              value={bugForm.detail}
              onChange={(event) => setBugForm({ ...bugForm, detail: event.target.value })}
              placeholder="何をしたら、どうなったかをくわしく書く"
            />
            <Button
              onClick={addBugReport}
              className="mt-3 rounded-2xl bg-rose-300 px-6 py-6 font-black text-slate-950 hover:bg-rose-200"
            >
              バグを送る
            </Button>
            <p className="mt-3 text-xs leading-5 text-slate-400">
              送られた内容は、右の管理者モードを開いたときだけ表示されます。
            </p>
          </div>

          <div className="rounded-3xl border border-slate-800 bg-slate-950 p-5">
            <h2 className="mb-4 flex items-center gap-2 text-xl font-black">
              {ownerUnlocked ? <ShieldCheck className="text-cyan-300" /> : <Lock className="text-yellow-300" />}
              はやと専用の確認欄
            </h2>

            {!ownerUnlocked ? (
              <div className="space-y-3">
                <p className="text-sm leading-6 text-slate-300">
                  バグ一覧はロック中です。はやと用コードを入れると見れます。
                </p>
                <Input
                  label="はやと用コード"
                  type="password"
                  value={ownerCode}
                  onChange={setOwnerCode}
                  placeholder="コードを入力"
                />
                <Button
                  onClick={unlockOwnerPanel}
                  className="rounded-2xl bg-cyan-400 px-6 py-6 font-black text-slate-950 hover:bg-cyan-300"
                >
                  開く
                </Button>
              </div>
            ) : (
              <div>
                <div className="mb-3 flex items-center justify-between gap-3">
                  <p className="text-sm text-slate-300">バグ報告 {bugReports.length}件</p>
                  <button
                    type="button"
                    onClick={() => setOwnerUnlocked(false)}
                    className="rounded-full border border-slate-700 px-3 py-1 text-xs font-bold text-slate-300 hover:border-cyan-300"
                  >
                    ロックする
                  </button>
                </div>

                <div className="max-h-[360px] space-y-3 overflow-auto pr-1">
                  {bugReports.map((report) => (
                    <div key={report.id} className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-rose-300/15 px-3 py-1 text-xs font-bold text-rose-200">
                          {report.priority}
                        </span>
                        <span className="rounded-full bg-cyan-400/15 px-3 py-1 text-xs font-bold text-cyan-200">
                          {report.status}
                        </span>
                      </div>
                      <h3 className="font-black text-white">{report.title}</h3>
                      <p className="mt-1 text-xs text-slate-400">場所：{report.page} / {report.createdAt}</p>
                      <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-300">{report.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function Card({ children, className = "" }) {
  return <div className={className}>{children}</div>;
}

function CardContent({ children, className = "" }) {
  return <div className={className}>{children}</div>;
}

function Button({ children, onClick, className = "", type = "button" }) {
  return (
    <button type={type} onClick={onClick} className={className}>
      {children}
    </button>
  );
}

function StatCard({ icon, label, value }) {
  return (
    <Card className="rounded-3xl border-slate-800 bg-slate-900/80 text-slate-100 shadow-xl">
      <CardContent className="p-5">
        <div className="mb-3 inline-flex rounded-2xl bg-cyan-400/10 p-3 text-cyan-300">{icon}</div>
        <p className="text-sm text-slate-400">{label}</p>
        <p className="text-3xl font-black">{value}</p>
      </CardContent>
    </Card>
  );
}

function Input({ label, value, onChange, placeholder, type = "text" }) {
  return (
    <label className="space-y-1">
      <span className="text-sm text-slate-300">{label}</span>
      <input
        type={type}
        className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-3 py-3 outline-none focus:border-cyan-300"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
      />
    </label>
  );
}

function Th({ children }) {
  return <th className="px-4 py-3 font-bold">{children}</th>;
}

function Td({ children, className = "" }) {
  return <td className={`px-4 py-4 align-top ${className}`}>{children}</td>;
}
