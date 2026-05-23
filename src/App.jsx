import React, { useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  BarChart3,
  Bug,
  Keyboard,
  Layers,
  Lock,
  Plus,
  Search,
  ShieldCheck,
  Trophy,
  Users,
  Zap,
} from "lucide-react";

const modes = ["基礎練習", "基本練習", "応用練習", "検定対策練習", "模擬試験", "腕試し"];

const lessonMap = {
  基礎練習: [
    { title: "アルファベット範囲", items: ["A-G", "H-N", "O-U", "V-Z", "ミニテスト"] },
    { title: "中段練習", items: ["左手中段", "右手中段", "左右中段", "中段ミニテスト"] },
    { title: "上段練習", items: ["左手上段", "右手上段", "左右上中段", "上段ミニテスト"] },
    { title: "下段練習", items: ["左手下段", "右手下段", "左右下中段", "下段ミニテスト"] },
    { title: "ランダム練習", items: ["上中下段ランダム"] },
  ],
  基本練習: [
    { title: "50音練習", items: ["50音（あかさたな）", "50音（はまやらわ）"] },
    { title: "単語練習", items: ["2文字単語", "3文字単語", "4文字単語", "ミニテスト"] },
    { title: "濁音・半濁音・拗音・促音・長音", items: ["濁音・半濁音", "拗音・促音1文字", "拗音・促音3文字", "拗音・促音4文字", "長音", "濁音・半濁音・拗音・促音・長音 ミニテスト"] },
    { title: "ん練習", items: ["○ん○単語", "○ん○ん単語", "○っ○ん単語", "ん練習 ミニテスト"] },
  ],
  応用練習: [
    { title: "短文練習", items: ["短文練習 5文字", "短文練習 8文字", "短文練習 15文字"] },
    { title: "長文練習", items: ["長文練習 昔話", "長文練習 童話", "長文練習 童話", "長文練習 名作"] },
    { title: "記号練習", items: ["記号練習"] },
  ],
};

const examGroups = ["8級", "7級", "6級", "5級", "4級", "3級", "2級", "1級", "特級"].map((grade) => ({
  title: grade,
  items: grade === "8級" || grade === "7級" || grade === "6級"
    ? [`${grade} 単キー`, `${grade} カナ`, `${grade} 単語`]
    : [`${grade} カナ`, `${grade} 単語`, `${grade} 短文`],
}));
examGroups[5].items = ["3級 単語", "3級 短文", "3級 長文"];
examGroups[6].items = ["2級 単語", "2級 短文", "2級 長文"];
examGroups[7].items = ["1級 単語", "1級 短文", "1級 長文"];
examGroups[8].items = ["特級 単語", "特級 短文", "特級 長文"];

const emptyForm = {
  name: "",
  mode: "",
  lesson: "",
  grade: "",
  score: "",
  level: "",
  inputTime: "",
  inputChars: "",
  miss: "",
  wps: "",
  wpm: "",
  accuracy: "",
  weakKeys: "",
  memo: "",
};

const emptyBugForm = { title: "", page: "", priority: "ふつう", detail: "" };

const ignoreWords = [
  "練習メニュー",
  "メニュー",
  "タイピング練習",
  "腕試しレベルチェック",
  "タイピング技能検定",
  "ローマ字タイピング",
  "かなタイピング",
  "英語タイピング",
  "ログイン",
  "ランキング",
  "広告",
  "登録",
  "戻る",
  "次へ",
  "閉じる",
];

const labelToKey = {
  スコア: "score",
  Score: "score",
  score: "score",
  レベル: "level",
  Level: "level",
  level: "level",
  入力時間: "inputTime",
  時間: "inputTime",
  入力文字数: "inputChars",
  入力文字: "inputChars",
  ミス入力数: "miss",
  ミス: "miss",
  Miss: "miss",
  miss: "miss",
  WPM: "wpm",
  wpm: "wpm",
  WPS: "wps",
  wps: "wps",
  正確率: "accuracy",
  Accuracy: "accuracy",
  accuracy: "accuracy",
  苦手キー: "weakKeys",
  苦手なキー: "weakKeys",
};

const levelValues = ["Good!以上", "Good!", "S", "A+", "A", "A-", "B+", "B", "B-", "C+", "C", "C-", "D+", "D", "D-", "E+", "E", "E-"];

function fullWidthToHalfWidth(text) {
  let output = "";
  for (const char of String(text || "")) {
    const code = char.charCodeAt(0);
    if (code >= 65296 && code <= 65305) output += String.fromCharCode(code - 65248);
    else if (char === "．") output += ".";
    else if (char === "：" || char === ":") output += " : ";
    else output += char;
  }
  return output;
}

function getLevelFromScore(score) {
  const n = Number(score);
  if (n >= 300) return "Good!以上";
  if (n >= 277) return "Good!";
  if (n >= 260) return "S";
  if (n >= 243) return "A+";
  if (n >= 226) return "A";
  if (n >= 209) return "A-";
  if (n >= 192) return "B+";
  if (n >= 175) return "B";
  if (n >= 158) return "B-";
  if (n >= 141) return "C+";
  if (n >= 124) return "C";
  if (n >= 107) return "C-";
  if (n >= 90) return "D+";
  if (n >= 73) return "D";
  if (n >= 56) return "D-";
  if (n >= 39) return "E+";
  if (n >= 22) return "E";
  return "E-";
}

function useLevelText(score, accuracy) {
  const s = Number(score);
  const a = Number(accuracy);
  if (s >= 300 && a >= 97) return "爆速。長文・事務・チャット全部強い";
  if (s >= 226 && a >= 95) return "チャット・学校提出物はかなり快適";
  if (s >= 175) return "普段のPC利用はだいたいOK";
  if (s >= 107) return "文字入力はできる。正確さ練習で伸びる";
  return "まずはホームポジション練習がおすすめ";
}

function lessonRequired(mode) {
  return ["基礎練習", "基本練習", "応用練習", "検定対策練習", "模擬試験"].includes(mode);
}

function groupsForMode(mode) {
  if (mode === "検定対策練習" || mode === "模擬試験") return examGroups;
  return lessonMap[mode] || [];
}

function stripIgnoreWords(text) {
  let output = String(text || "");
  for (const word of ignoreWords) output = output.split(word).join(" ");
  return output;
}

function tokenize(text) {
  const normalized = stripIgnoreWords(fullWidthToHalfWidth(text))
    .replaceAll(String.fromCharCode(10), " ")
    .replaceAll(String.fromCharCode(13), " ");
  return normalized
    .split(new RegExp("\\s+"))
    .map((token) => token.trim())
    .filter(Boolean)
    .filter((token) => token !== ":");
}

function linesFromText(text) {
  return stripIgnoreWords(fullWidthToHalfWidth(text))
    .split(new RegExp("\\r?\\n"))
    .map((line) => line.trim())
    .filter(Boolean);
}

function keyOfToken(token) {
  for (const label of Object.keys(labelToKey)) {
    if (token === label || token.startsWith(label)) return labelToKey[label];
  }
  return "";
}

function numberIn(text) {
  const match = String(text || "").match(new RegExp("[0-9]+(?:\\.[0-9]+)?"));
  return match ? match[0] : "";
}

function cleanLevel(text) {
  const value = String(text || "").trim().split(new RegExp("\\s+"))[0] || "";
  return levelValues.includes(value) ? value : "";
}

function looksLikeValue(token) {
  return Boolean(numberIn(token) || cleanLevel(token));
}

function applyValue(result, key, value) {
  if (!key || !value || result[key]) return;
  if (["score", "miss", "wpm", "wps", "accuracy"].includes(key)) result[key] = numberIn(value);
  else if (key === "level") result[key] = cleanLevel(value);
  else result[key] = String(value || "").trim();
}

function parseLabelNearValue(raw, result) {
  const tokens = tokenize(raw);
  for (let i = 0; i < tokens.length; i += 1) {
    const key = keyOfToken(tokens[i]);
    if (!key) continue;
    const label = Object.keys(labelToKey).find((name) => tokens[i].startsWith(name)) || "";
    const sameTokenRest = label ? tokens[i].slice(label.length) : "";
    if (sameTokenRest && sameTokenRest !== ":") applyValue(result, key, sameTokenRest);
    for (let j = i + 1; j < Math.min(tokens.length, i + 6); j += 1) {
      if (keyOfToken(tokens[j])) break;
      applyValue(result, key, tokens[j]);
      if (result[key] && key !== "weakKeys") break;
    }
  }
}

function parseLinePairs(raw, result) {
  const lines = linesFromText(raw);
  for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
    const keys = tokenize(lines[lineIndex]).map(keyOfToken).filter(Boolean);
    if (keys.length < 2) continue;
    for (let next = lineIndex + 1; next < Math.min(lines.length, lineIndex + 4); next += 1) {
      const values = tokenize(lines[next]).filter((token) => !keyOfToken(token));
      if (values.filter(looksLikeValue).length < Math.min(2, keys.length)) continue;
      keys.forEach((key, index) => applyValue(result, key, values[index]));
      break;
    }
  }
}

function parseHeaderThenValues(raw, result) {
  const tokens = tokenize(raw);
  for (let start = 0; start < tokens.length; start += 1) {
    const keys = [];
    let index = start;
    while (index < tokens.length && keyOfToken(tokens[index])) {
      keys.push(keyOfToken(tokens[index]));
      index += 1;
    }
    if (keys.length < 2) continue;
    const values = [];
    for (let valueIndex = index; valueIndex < tokens.length && values.length < keys.length; valueIndex += 1) {
      if (keyOfToken(tokens[valueIndex])) break;
      if (looksLikeValue(tokens[valueIndex])) values.push(tokens[valueIndex]);
    }
    if (values.length >= 2) keys.forEach((key, valueIndex) => applyValue(result, key, values[valueIndex]));
  }
}

function parseLooseFallback(raw, result) {
  const tokens = tokenize(raw).filter((token) => !keyOfToken(token));
  const numbers = tokens.map(numberIn).filter(Boolean);
  const levels = tokens.map(cleanLevel).filter(Boolean);
  if (!result.score && numbers[0]) result.score = numbers[0];
  if (!result.level && levels[0]) result.level = levels[0];
  if (!result.accuracy) {
    const accuracyLike = numbers.find((n) => Number(n) > 80 && Number(n) <= 100 && n !== result.score);
    if (accuracyLike) result.accuracy = accuracyLike;
  }
  if (!result.wpm) {
    const wpmLike = numbers.find((n) => Number(n) >= 20 && Number(n) <= 1000 && n !== result.score && n !== result.accuracy);
    if (wpmLike) result.wpm = wpmLike;
  }
}

function parseEtypingText(raw) {
  const result = { score: "", level: "", inputTime: "", inputChars: "", miss: "", wpm: "", wps: "", accuracy: "", weakKeys: "" };
  parseLabelNearValue(raw, result);
  parseLinePairs(raw, result);
  parseHeaderThenValues(raw, result);
  parseLooseFallback(raw, result);
  return result;
}

function createRangeBookmarkletCode() {
  const codeParts = [
    "(()=>{",
    "if(document.getElementById('__etype_range_layer'))return;",
    "function visible(el){const s=getComputedStyle(el);return s.display!=='none'&&s.visibility!=='hidden'&&s.opacity!=='0'}",
    "function textItems(){const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode(n){const p=n.parentElement;if(!p||!n.nodeValue.trim()||!visible(p))return NodeFilter.FILTER_REJECT;const r=document.createRange();r.selectNodeContents(n);const rect=r.getBoundingClientRect();if(r.detach)r.detach();if(!rect.width&&!rect.height)return NodeFilter.FILTER_REJECT;return NodeFilter.FILTER_ACCEPT}});const out=[];let n;while((n=walker.nextNode())){const r=document.createRange();r.selectNodeContents(n);const rect=r.getBoundingClientRect();if(r.detach)r.detach();out.push({text:n.nodeValue.trim(),left:rect.left,top:rect.top,right:rect.right,bottom:rect.bottom})}return out}",
    "function groupLines(items){items.sort((a,b)=>Math.abs(a.top-b.top)<8?a.left-b.left:a.top-b.top);const lines=[];for(const item of items){const last=lines[lines.length-1];if(last&&Math.abs(last.top-item.top)<8){last.items.push(item)}else{lines.push({top:item.top,items:[item]})}}return lines.map(line=>({top:line.top,items:line.items.sort((a,b)=>a.left-b.left),text:line.items.sort((a,b)=>a.left-b.left).map(x=>x.text).join(' ')}))}",
    "const labels=['スコア','レベル','入力時間','入力文字数','ミス入力数','WPM','正確率','苦手キー'];",
    "function cleanValue(v){return String(v||'').replace('％','%').trim()}",
    "function pickValueAfter(label,line){const arr=line.items;const labelItem=arr.find(x=>x.text===label||x.text.indexOf(label)===0);if(!labelItem)return '';const values=arr.filter(x=>x.left>labelItem.right-2).map(x=>x.text).filter(x=>x&&x!=='-'&&labels.indexOf(x)===-1);return cleanValue(values.join(' '))}",
    "function autoResult(){const all=textItems();let resultTitle=all.find(x=>x.text.indexOf('今回のタイピング結果')!==-1);let scoped=all;if(resultTitle){scoped=all.filter(x=>x.top>resultTitle.top&&x.top<resultTitle.top+320&&x.left>resultTitle.left-30&&x.left<resultTitle.left+650)}const lines=groupLines(scoped);const found=[];for(const label of labels){let value='';for(const line of lines){if(line.text.indexOf('練習メニュー')!==-1)continue;if(line.text.indexOf(label)!==-1){value=pickValueAfter(label,line);if(value)break}}if(value)found.push(label+' '+value)}return found.join(String.fromCharCode(10))}",
    "function copyText(text){if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(()=>alert('コピーしました。はやとのサイトで「クリップボードから読み取る」を押してください。')).catch(()=>fallback(text));}else{fallback(text)}}",
    "function fallback(text){const ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.left='-9999px';document.body.appendChild(ta);ta.focus();ta.select();try{document.execCommand('copy');alert('コピーしました。はやとのサイトで「クリップボードから読み取る」を押してください。')}catch(e){alert('コピーできませんでした。下に表示する文字を手でコピーしてください。\n\n'+text)}ta.remove();}",
    "const auto=autoResult();if(auto&&auto.indexOf('スコア')!==-1){copyText(auto);return}",
    "let sx=0,sy=0,drag=false;const layer=document.createElement('div');layer.id='__etype_range_layer';Object.assign(layer.style,{position:'fixed',inset:'0',zIndex:'2147483647',cursor:'crosshair',background:'rgba(15,23,42,.12)',userSelect:'none'});",
    "const tip=document.createElement('div');tip.textContent='自動検出できませんでした。結果の表だけをドラッグで囲んでください / Escでキャンセル';Object.assign(tip.style,{position:'fixed',left:'16px',top:'16px',padding:'12px 16px',borderRadius:'16px',background:'#0f172a',color:'#fff',font:'700 14px sans-serif',boxShadow:'0 10px 30px rgba(0,0,0,.35)'});",
    "const box=document.createElement('div');Object.assign(box.style,{position:'fixed',border:'3px solid #22d3ee',background:'rgba(34,211,238,.18)',display:'none',pointerEvents:'none'});layer.appendChild(tip);layer.appendChild(box);",
    "function setBox(x1,y1,x2,y2){const l=Math.min(x1,x2),t=Math.min(y1,y2),w=Math.abs(x2-x1),h=Math.abs(y2-y1);Object.assign(box.style,{display:'block',left:l+'px',top:t+'px',width:w+'px',height:h+'px'});return{left:l,top:t,right:l+w,bottom:t+h,width:w,height:h}}",
    "function hit(a,b){return a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top}",
    "function collect(sel){const selected=textItems().filter(x=>hit(x,sel));return groupLines(selected).map(line=>line.text).join(String.fromCharCode(10))}",
    "function done(sel){layer.remove();if(sel.width<10||sel.height<10){alert('範囲が小さすぎます。もう一度やってください。');return}const raw=collect(sel);const parsed=autoResult();const text=(parsed&&parsed.indexOf('スコア')!==-1)?parsed:raw;if(!text.trim()){alert('囲った範囲から文字を読み取れませんでした。');return}copyText(text.slice(0,12000))}",
    "layer.addEventListener('mousedown',e=>{drag=true;sx=e.clientX;sy=e.clientY;setBox(sx,sy,sx,sy)});layer.addEventListener('mousemove',e=>{if(drag)setBox(sx,sy,e.clientX,e.clientY)});layer.addEventListener('mouseup',e=>{if(!drag)return;drag=false;done(setBox(sx,sy,e.clientX,e.clientY))});",
    "document.addEventListener('keydown',function esc(e){if(e.key==='Escape'){layer.remove();document.removeEventListener('keydown',esc)}});document.body.appendChild(layer);",
    "})();",
  ];
  return "javascript:" + codeParts.join("");
}

function buildRecord(form) {
  const score = Number(form.score);
  const isMock = form.mode === "模擬試験";
  const isBase = form.mode === "基礎練習";
  const needsLesson = lessonRequired(form.mode);
  return {
    id: Date.now(),
    name: form.name.trim(),
    mode: form.mode,
    lesson: needsLesson ? form.lesson : "-",
    score,
    level: isMock ? "-" : form.level || getLevelFromScore(score),
    inputTime: needsLesson && !isMock ? form.inputTime || "未入力" : "-",
    inputChars: needsLesson && !isMock ? form.inputChars || "未入力" : "-",
    miss: isMock ? "-" : Number(form.miss || 0),
    speedLabel: isMock ? "-" : isBase ? `${form.wps || "未入力"} WPS` : `${form.wpm || "未入力"} WPM`,
    accuracy: isMock ? "-" : Number(form.accuracy || 0),
    weakKeys: isMock ? "-" : form.weakKeys || "未入力",
    grade: isMock ? form.grade || "未入力" : "-",
    memo: form.memo || (isMock ? "模擬試験はスコアだけ" : useLevelText(score, form.accuracy)),
  };
}

function isValidForm(form) {
  if (!form.mode) return false;
  if (lessonRequired(form.mode) && !form.lesson) return false;
  if (!form.name.trim()) return false;
  return Number(form.score) > 0;
}

function isValidBugReport(form) {
  return Boolean(form.title.trim() && form.detail.trim());
}

function percentileLabel(record, records) {
  const sorted = [...records].sort((a, b) => Number(b.score) - Number(a.score));
  const rank = sorted.findIndex((r) => r.id === record.id) + 1;
  return `上位${Math.ceil((rank / sorted.length) * 100)}% / ${rank}位`;
}

const selfTests = [
  { name: "スコア読取", run: () => parseEtypingText("スコア 231 レベル A 正確率 97.8 WPM 255").score === "231" },
  { name: "表形式読取", run: () => parseEtypingText("スコア レベル 正確率 WPM" + String.fromCharCode(10) + "231 A 97.8 255").wpm === "255" },
  { name: "練習メニュー無視", run: () => parseEtypingText("練習メニュー スコア 231 レベル A").score === "231" },
  { name: "ブックマークレット", run: () => createRangeBookmarkletCode().startsWith("javascript:") },
  { name: "ブックマークレットが今回のタイピング結果を優先", run: () => createRangeBookmarkletCode().includes("今回のタイピング結果") },
  { name: "正規表現リテラルなし", run: () => !createRangeBookmarkletCode().includes("/\\s") },
];
if (typeof console !== "undefined") selfTests.forEach((t) => console.assert(t.run(), `Self test failed: ${t.name}`));

export default function ETypingScoreBoardPrototype() {
  const [records, setRecords] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [selectedMode, setSelectedMode] = useState("全部");
  const [search, setSearch] = useState("");
  const [importText, setImportText] = useState("");
  const [importMessage, setImportMessage] = useState("");
  const [bugForm, setBugForm] = useState(emptyBugForm);
  const [bugReports, setBugReports] = useState([]);
  const [ownerCode, setOwnerCode] = useState("");
  const [ownerUnlocked, setOwnerUnlocked] = useState(false);
  const importTextareaRef = useRef(null);

  const needsLesson = lessonRequired(form.mode);
  const canShowFields = Boolean(form.mode && (!needsLesson || form.lesson));
  const isMock = form.mode === "模擬試験";
  const isBase = form.mode === "基礎練習";

  const filteredRecords = useMemo(() => {
    return records
      .filter((r) => selectedMode === "全部" || r.mode === selectedMode)
      .filter((r) => r.name.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => Number(b.score) - Number(a.score));
  }, [records, selectedMode, search]);

  const stats = useMemo(() => {
    if (!filteredRecords.length) return { avgScore: 0, avgAccuracy: 0, best: null };
    const average = (key) => {
      const values = filteredRecords.map((r) => Number(r[key])).filter((n) => Number.isFinite(n));
      return values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0;
    };
    return { avgScore: Math.round(average("score")), avgAccuracy: average("accuracy").toFixed(1), best: filteredRecords[0] };
  }, [filteredRecords]);

  function importFromText(text) {
    const parsed = parseEtypingText(text);
    setForm((current) => ({
      ...current,
      mode: current.mode || "腕試し",
      score: parsed.score || current.score,
      level: parsed.level || current.level,
      inputTime: parsed.inputTime || current.inputTime,
      inputChars: parsed.inputChars || current.inputChars,
      miss: parsed.miss || current.miss,
      wpm: parsed.wpm || current.wpm,
      wps: parsed.wps || current.wps,
      accuracy: parsed.accuracy || current.accuracy,
      weakKeys: parsed.weakKeys || current.weakKeys,
    }));
    const found = Object.values(parsed).filter(Boolean).length;
    setImportMessage(parsed.score ? `${found}個読み取りました。スコア ${parsed.score} を入力しました。` : "スコアを見つけられませんでした。スコアの文字と数字を一緒に囲ってください。");
  }

  async function importFromClipboard() {
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) {
        setImportMessage("クリップボードが空です。先にe-typing側で範囲を囲ってコピーしてください。");
        return;
      }
      setImportText(text);
      importFromText(text);
    } catch {
      importTextareaRef.current?.focus();
      setImportMessage("直接読み取れませんでした。下の欄でCtrl+Vしてください。貼った瞬間に読み取ります。");
    }
  }

  function addRecord() {
    if (!isValidForm(form)) return;
    setRecords([buildRecord(form), ...records]);
    setForm(emptyForm);
  }

  function addBugReport() {
    if (!isValidBugReport(bugForm)) return;
    setBugReports([{ id: Date.now(), ...bugForm, page: bugForm.page || "未入力", status: "未確認", createdAt: new Date().toLocaleString("ja-JP") }, ...bugReports]);
    setBugForm(emptyBugForm);
  }

  return (
    <div className="min-h-screen bg-slate-950 p-4 text-slate-100 sm:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <Header count={records.length} />
        <div className="grid gap-4 md:grid-cols-4">
          <StatCard icon={<Users />} label="人数" value={`${filteredRecords.length}人`} />
          <StatCard icon={<BarChart3 />} label="平均スコア" value={stats.avgScore} />
          <StatCard icon={<Zap />} label="平均正確率" value={stats.avgAccuracy} />
          <StatCard icon={<Trophy />} label="最高スコア" value={stats.best ? stats.best.score : 0} />
        </div>
        <AutoImportPanel bookmarkletCode={createRangeBookmarkletCode()} importText={importText} setImportText={setImportText} importMessage={importMessage} importFromText={importFromText} importFromClipboard={importFromClipboard} importTextareaRef={importTextareaRef} />
        <ScoreInputPanel form={form} setForm={setForm} needsLesson={needsLesson} canShowFields={canShowFields} isMock={isMock} isBase={isBase} addRecord={addRecord} />
        <BugPanel bugForm={bugForm} setBugForm={setBugForm} addBugReport={addBugReport} bugReports={bugReports} ownerCode={ownerCode} setOwnerCode={setOwnerCode} ownerUnlocked={ownerUnlocked} setOwnerUnlocked={setOwnerUnlocked} unlockOwner={() => { if (ownerCode.trim() === "hayato") { setOwnerUnlocked(true); setOwnerCode(""); } }} />
        <RankingTable records={filteredRecords} search={search} setSearch={setSearch} selectedMode={selectedMode} setSelectedMode={setSelectedMode} />
      </div>
    </div>
  );
}

function Header({ count }) {
  return (
    <motion.header initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} className="rounded-3xl bg-gradient-to-br from-indigo-500 via-sky-500 to-cyan-400 p-6 shadow-2xl sm:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-sm font-medium text-white"><Keyboard size={16} /> e-typing練習スコア共有サイト案</div>
          <h1 className="text-3xl font-black tracking-tight text-white sm:text-5xl">Typing Score Hub</h1>
          <p className="mt-3 max-w-2xl text-white/90">e-typingの記録をまとめて、平均・順位・上位何%を見える化します。</p>
        </div>
        <div className="rounded-2xl bg-white/15 p-4 text-white backdrop-blur"><p className="text-sm opacity-90">現在の登録</p><p className="text-3xl font-black">{count}人</p></div>
      </div>
    </motion.header>
  );
}

function AutoImportPanel({ bookmarkletCode, importText, setImportText, importMessage, importFromText, importFromClipboard, importTextareaRef }) {
  const [copied, setCopied] = useState(false);
  async function copyCode() {
    try {
      await navigator.clipboard.writeText(bookmarkletCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      alert("コピーできませんでした。右クリックでリンクアドレスをコピーしてください。");
    }
  }
  return (
    <Card className="rounded-3xl border-slate-800 bg-slate-900/80 text-slate-100 shadow-xl">
      <CardContent className="p-5 sm:p-6">
        <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="rounded-3xl border border-cyan-400/30 bg-slate-950 p-5">
            <h2 className="mb-3 flex items-center gap-2 text-xl font-black"><Keyboard className="text-cyan-300" /> e-typing結果を範囲選択で自動入力</h2>
            <p className="text-sm leading-6 text-slate-300">e-typing結果画面でブックマークを押して、結果部分をドラッグで囲むと文字をコピーします。</p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <a href={bookmarkletCode} className="inline-flex rounded-2xl bg-cyan-400 px-5 py-4 font-black text-slate-950 shadow-lg hover:bg-cyan-300" onClick={(e) => { e.preventDefault(); alert("クリックではなく、ブックマークバーに登録してください。"); }}>e-typing結果を囲って取り込む</a>
              <button type="button" onClick={copyCode} className="rounded-2xl border border-slate-700 px-5 py-4 font-black text-slate-100 hover:border-cyan-300">コードをコピー</button>
            </div>
            {copied && <p className="mt-2 text-sm font-bold text-cyan-200">コピーしました。ブックマークのURL欄に貼ってください。</p>}
            <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-900 p-4 text-xs leading-5 text-slate-400"><p className="font-bold text-slate-300">使い方</p><p>1. ボタンをブックマークバーに登録</p><p>2. e-typing結果画面で押す</p><p>3. 結果部分を囲む</p><p>4. このサイトで「クリップボードから読み取る」</p></div>
          </div>
          <div className="rounded-3xl border border-slate-800 bg-slate-950 p-5">
            <h2 className="mb-3 text-xl font-black">コピーした結果を読み取る</h2>
            <Button onClick={importFromClipboard} className="mb-3 rounded-2xl bg-cyan-400 px-5 py-4 font-black text-slate-950 hover:bg-cyan-300">クリップボードから読み取る</Button>
            <textarea ref={importTextareaRef} className="min-h-[150px] w-full rounded-2xl border border-slate-700 bg-slate-900 px-3 py-3 text-sm outline-none focus:border-cyan-300" value={importText} onChange={(e) => setImportText(e.target.value)} onPaste={(e) => { const text = e.clipboardData.getData("text"); if (text) setTimeout(() => importFromText(text), 0); }} placeholder="うまくいかない時はここにCtrl+V" />
            <Button onClick={() => importFromText(importText)} className="mt-3 rounded-2xl bg-slate-100 px-5 py-4 font-black text-slate-950 hover:bg-white">貼り付け内容を読み取る</Button>
            {importMessage && <p className="mt-3 text-sm font-bold text-cyan-200">{importMessage}</p>}
            {importText && <details className="mt-3 rounded-2xl border border-slate-800 bg-slate-900 p-3 text-xs text-slate-300"><summary className="cursor-pointer font-bold text-slate-100">読み取った文字を確認</summary><pre className="mt-3 max-h-48 overflow-auto whitespace-pre-wrap break-words">{importText}</pre></details>}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ScoreInputPanel({ form, setForm, needsLesson, canShowFields, isMock, isBase, addRecord }) {
  function selectMode(mode) { setForm({ ...emptyForm, mode }); }
  function selectGrade(grade) { setForm({ ...form, grade, lesson: "" }); }
  function selectLesson(lesson) { setForm({ ...form, lesson }); }
  return (
    <Card className="rounded-3xl border-slate-800 bg-slate-900/80 text-slate-100 shadow-xl">
      <CardContent className="p-5 sm:p-6">
        <h2 className="mb-4 flex items-center gap-2 text-xl font-black"><Plus className="text-cyan-300" /> まず項目を選ぶ</h2>
        <div className="mb-5 grid gap-2 sm:grid-cols-3">{modes.map((m) => <OptionButton key={m} active={form.mode === m} onClick={() => selectMode(m)}>{m}</OptionButton>)}</div>
        {needsLesson && <LessonPicker form={form} onSelectGrade={selectGrade} onSelectLesson={selectLesson} />}
        {canShowFields && (
          <div className="mt-4">
            <h3 className="mb-3 text-lg font-black text-cyan-200">{form.mode}{needsLesson ? ` / ${form.lesson}` : ""} の記録を追加</h3>
            {isMock ? <MockFields form={form} setForm={setForm} /> : <NormalFields form={form} setForm={setForm} needsLesson={needsLesson} isBase={isBase} />}
            {!isMock && <textarea className="mt-3 min-h-24 w-full rounded-2xl border border-slate-700 bg-slate-950 px-3 py-3 outline-none focus:border-cyan-300" value={form.memo} onChange={(e) => setForm({ ...form, memo: e.target.value })} placeholder="メモ" />}
            <Button onClick={addRecord} className="mt-3 rounded-2xl bg-cyan-400 px-6 py-6 font-black text-slate-950 hover:bg-cyan-300">追加する</Button>
          </div>
        )}
        {!form.mode && <div className="rounded-3xl border border-dashed border-slate-700 bg-slate-950 p-6 text-slate-300">先に項目を選ぶと、入力欄が出ます。</div>}
        <div className="mt-5 rounded-3xl border border-slate-800 bg-slate-950 p-5"><h2 className="mb-3 flex items-center gap-2 text-xl font-black"><AlertTriangle className="text-yellow-300" /> 公開サイトで大事なこと</h2><p className="text-sm text-slate-300">名前は本名じゃなくてニックネーム推奨。このサイトは非公式の記録共有サイトです。</p></div>
      </CardContent>
    </Card>
  );
}

function MockFields({ form, setForm }) {
  return <div className="grid gap-3 sm:grid-cols-2"><Input label="名前" value={form.name} onChange={(v) => setForm({ ...form, name: v })} placeholder="例：はやと" /><Input label="スコア" type="number" value={form.score} onChange={(v) => setForm({ ...form, score: v })} placeholder="例：231" /></div>;
}

function NormalFields({ form, setForm, needsLesson, isBase }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Input label="名前" value={form.name} onChange={(v) => setForm({ ...form, name: v })} placeholder="例：はやと" />
      <Input label="スコア" type="number" value={form.score} onChange={(v) => setForm({ ...form, score: v, level: getLevelFromScore(Number(v || 0)) })} placeholder="例：231" />
      <Input label="レベル" value={form.level} onChange={(v) => setForm({ ...form, level: v })} placeholder="例：A" />
      {needsLesson && <><Input label="入力時間" value={form.inputTime} onChange={(v) => setForm({ ...form, inputTime: v })} placeholder="例：60秒" /><Input label="入力文字数" value={form.inputChars} onChange={(v) => setForm({ ...form, inputChars: v })} placeholder="例：180文字" /><Input label="WPS" type="number" value={form.wps} onChange={(v) => setForm({ ...form, wps: v })} placeholder="例：3.0" /></>}
      {!isBase && <Input label="WPM" type="number" value={form.wpm} onChange={(v) => setForm({ ...form, wpm: v })} placeholder="例：255" />}
      <Input label="ミス入力数" type="number" value={form.miss} onChange={(v) => setForm({ ...form, miss: v })} placeholder="例：6" />
      <Input label="正確率" type="number" value={form.accuracy} onChange={(v) => setForm({ ...form, accuracy: v })} placeholder="例：97.8" />
      <Input label="苦手キー" value={form.weakKeys} onChange={(v) => setForm({ ...form, weakKeys: v })} placeholder="例：R, T" />
    </div>
  );
}

function LessonPicker({ form, onSelectGrade, onSelectLesson }) {
  const isExam = form.mode === "模擬試験";
  const groups = groupsForMode(form.mode);
  if (isExam) {
    const selected = examGroups.find((g) => g.title === form.grade);
    return (
      <div className="mb-5 rounded-3xl border border-slate-800 bg-slate-950 p-5">
        <h3 className="mb-4 flex items-center gap-2 text-lg font-black text-cyan-200"><Layers size={20} /> 模擬試験の中身を選ぶ</h3>
        <p className="mb-2 text-sm font-bold text-slate-400">1. 何級か選ぶ</p>
        <div className="grid gap-2 sm:grid-cols-3">{examGroups.map((g) => <OptionButton key={g.title} active={form.grade === g.title} onClick={() => onSelectGrade(g.title)}>{g.title}</OptionButton>)}</div>
        {selected && <><p className="mb-2 mt-5 text-sm font-bold text-slate-400">2. {form.grade}の種類を選ぶ</p><div className="grid gap-2 sm:grid-cols-3">{selected.items.map((item) => <OptionButton key={item} active={form.lesson === item} onClick={() => onSelectLesson(item)}>{item.replace(`${form.grade} `, "")}</OptionButton>)}</div></>}
      </div>
    );
  }
  return (
    <div className="mb-5 rounded-3xl border border-slate-800 bg-slate-950 p-5">
      <h3 className="mb-4 flex items-center gap-2 text-lg font-black text-cyan-200"><Layers size={20} /> {form.mode}の中身を選ぶ</h3>
      <div className="space-y-4">{groups.map((group) => <div key={group.title}><p className="mb-2 text-sm font-bold text-slate-400">{group.title}</p><div className="grid gap-2 sm:grid-cols-3">{group.items.map((item, index) => <OptionButton key={`${item}-${index}`} active={form.lesson === item} onClick={() => onSelectLesson(item)}>{item}</OptionButton>)}</div></div>)}</div>
    </div>
  );
}

function BugPanel({ bugForm, setBugForm, addBugReport, bugReports, ownerCode, setOwnerCode, ownerUnlocked, unlockOwner, setOwnerUnlocked }) {
  return (
    <Card className="rounded-3xl border-slate-800 bg-slate-900/80 text-slate-100 shadow-xl">
      <CardContent className="p-5 sm:p-6">
        <div className="grid gap-4 lg:grid-cols-2">
          <div>
            <h2 className="mb-4 flex items-center gap-2 text-xl font-black"><Bug className="text-rose-300" /> バグ報告を入力</h2>
            <div className="grid gap-3 sm:grid-cols-2"><Input label="バグのタイトル" value={bugForm.title} onChange={(v) => setBugForm({ ...bugForm, title: v })} placeholder="例：追加ボタンが反応しない" /><Input label="場所" value={bugForm.page} onChange={(v) => setBugForm({ ...bugForm, page: v })} placeholder="例：入力画面" /></div>
            <textarea className="mt-3 min-h-28 w-full rounded-2xl border border-slate-700 bg-slate-950 px-3 py-3 outline-none focus:border-cyan-300" value={bugForm.detail} onChange={(e) => setBugForm({ ...bugForm, detail: e.target.value })} placeholder="何をしたら、どうなったか" />
            <Button onClick={addBugReport} className="mt-3 rounded-2xl bg-rose-300 px-6 py-6 font-black text-slate-950 hover:bg-rose-200">バグを送る</Button>
          </div>
          <div className="rounded-3xl border border-slate-800 bg-slate-950 p-5">
            <h2 className="mb-4 flex items-center gap-2 text-xl font-black">{ownerUnlocked ? <ShieldCheck className="text-cyan-300" /> : <Lock className="text-yellow-300" />}はやと専用の確認欄</h2>
            {!ownerUnlocked ? <div className="space-y-3"><Input label="はやと用コード" type="password" value={ownerCode} onChange={setOwnerCode} placeholder="コード" /><Button onClick={unlockOwner} className="rounded-2xl bg-cyan-400 px-6 py-6 font-black text-slate-950 hover:bg-cyan-300">開く</Button></div> : <div><div className="mb-3 flex items-center justify-between"><p className="text-sm text-slate-300">バグ報告 {bugReports.length}件</p><button type="button" onClick={() => setOwnerUnlocked(false)} className="rounded-full border border-slate-700 px-3 py-1 text-xs font-bold text-slate-300">ロック</button></div>{bugReports.length === 0 ? <p className="rounded-2xl border border-slate-800 bg-slate-900 p-4 text-sm text-slate-400">まだありません。</p> : bugReports.map((b) => <div key={b.id} className="mb-3 rounded-2xl border border-slate-800 bg-slate-900 p-4"><Badge>{b.status}</Badge><h3 className="mt-2 font-black">{b.title}</h3><p className="text-xs text-slate-400">場所：{b.page} / {b.createdAt}</p><p className="mt-2 whitespace-pre-wrap text-sm text-slate-300">{b.detail}</p></div>)}</div>}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function RankingTable({ records, search, setSearch, selectedMode, setSelectedMode }) {
  return (
    <Card className="rounded-3xl border-slate-800 bg-slate-900/80 text-slate-100 shadow-xl">
      <CardContent className="p-5 sm:p-6">
        <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"><h2 className="flex items-center gap-2 text-xl font-black"><Trophy className="text-yellow-300" /> ランキング</h2><div className="flex flex-col gap-3 sm:flex-row"><div className="relative"><Search className="absolute left-3 top-3.5 text-slate-500" size={18} /><input className="w-full rounded-2xl border border-slate-700 bg-slate-950 py-3 pl-10 pr-3 outline-none focus:border-cyan-300 sm:w-56" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="名前で検索" /></div><select className="rounded-2xl border border-slate-700 bg-slate-950 px-3 py-3 outline-none focus:border-cyan-300" value={selectedMode} onChange={(e) => setSelectedMode(e.target.value)}><option>全部</option>{modes.map((m) => <option key={m}>{m}</option>)}</select></div></div>
        <div className="overflow-x-auto rounded-2xl border border-slate-800"><table className="w-full min-w-[1100px] text-left text-sm"><thead className="bg-slate-950 text-slate-300"><tr>{["順位", "名前", "項目", "練習内容", "スコア", "レベル", "入力時間", "入力文字数", "ミス入力数", "速度", "正確率", "苦手キー", "級/段", "使える目安"].map((h) => <Th key={h}>{h}</Th>)}</tr></thead><tbody>{records.length === 0 ? <tr><Td colSpan={14}>まだ記録はありません。</Td></tr> : records.map((r, i) => <tr key={r.id} className="border-t border-slate-800 hover:bg-slate-800/50"><Td><div className="font-black text-cyan-300">{i + 1}位</div><div className="text-xs text-slate-400">{percentileLabel(r, records)}</div></Td><Td className="font-bold">{r.name}</Td><Td>{r.mode}</Td><Td>{r.lesson}</Td><Td className="text-lg font-black text-yellow-300">{r.score}</Td><Td>{r.level === "-" ? <span className="text-slate-500">-</span> : <Badge>{r.level}</Badge>}</Td><Td>{r.inputTime}</Td><Td>{r.inputChars}</Td><Td>{r.miss}</Td><Td>{r.speedLabel}</Td><Td>{r.accuracy}</Td><Td>{r.weakKeys}</Td><Td>{r.grade === "-" ? <span className="text-slate-500">対象外</span> : <Badge>{r.grade}</Badge>}</Td><Td>{r.memo}</Td></tr>)}</tbody></table></div>
      </CardContent>
    </Card>
  );
}

function OptionButton({ children, active, onClick }) { return <button type="button" onClick={onClick} className={`rounded-2xl border px-3 py-3 text-left text-sm font-bold transition ${active ? "border-cyan-300 bg-cyan-400 text-slate-950" : "border-slate-700 bg-slate-900 text-slate-200 hover:border-cyan-400"}`}>{children}</button>; }
function Badge({ children }) { return <span className="rounded-full bg-cyan-400/15 px-3 py-1 font-bold text-cyan-200">{children}</span>; }
function Card({ children, className = "" }) { return <div className={className}>{children}</div>; }
function CardContent({ children, className = "" }) { return <div className={className}>{children}</div>; }
function Button({ children, onClick, className = "", type = "button" }) { return <button type={type} onClick={onClick} className={className}>{children}</button>; }
function StatCard({ icon, label, value }) { return <Card className="rounded-3xl border-slate-800 bg-slate-900/80 text-slate-100 shadow-xl"><CardContent className="p-5"><div className="mb-3 inline-flex rounded-2xl bg-cyan-400/10 p-3 text-cyan-300">{icon}</div><p className="text-sm text-slate-400">{label}</p><p className="text-3xl font-black">{value}</p></CardContent></Card>; }
function Input({ label, value, onChange, placeholder, type = "text" }) { return <label className="space-y-1"><span className="text-sm text-slate-300">{label}</span><input type={type} className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-3 py-3 outline-none focus:border-cyan-300" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} /></label>; }
function Th({ children }) { return <th className="px-4 py-3 font-bold">{children}</th>; }
function Td({ children, className = "", colSpan }) { return <td colSpan={colSpan} className={`px-4 py-4 align-top ${className}`}>{children}</td>; }
