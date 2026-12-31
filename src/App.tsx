import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, BookOpen, Check, Heart, MapPin, RotateCcw, Sparkles, Star, Trophy, Volume2, VolumeX, X } from "./icons";
import { memories, quiz, finalLetter } from "./content";
import "./interactions.css";

type Scene = "intro" | "memories" | "trial" | "artifact" | "ending";
type Save = { scene: Scene; seen: string[]; answers: string[]; questionIndex: number };
const KEY = "azeroth-year-we-shared";
function restore(): Save {
  const fallback: Save = { scene: "intro", seen: [], answers: [], questionIndex: 0 };
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (!raw || typeof raw !== "object") return fallback;
    const value = raw as Partial<Save>;
    const scenes: Scene[] = ["intro", "memories", "trial", "artifact", "ending"];
    return {
      scene: scenes.includes(value.scene as Scene) ? value.scene as Scene : "intro",
      seen: Array.isArray(value.seen) ? value.seen.filter((id): id is string => typeof id === "string" && memories.some(m => m.id === id)) : [],
      answers: Array.isArray(value.answers) ? value.answers.filter((id): id is string => typeof id === "string" && quiz.some(q => q.id === id)) : [],
      questionIndex: Number.isInteger(value.questionIndex) ? Math.min(Math.max(value.questionIndex as number, 0), quiz.length) : 0,
    };
  } catch { return fallback; }
}

export default function App() {
  const saved = useMemo(restore, []);
  const [scene, setScene] = useState<Scene>(saved.scene);
  const [seen, setSeen] = useState(saved.seen);
  const [answers, setAnswers] = useState(saved.answers);
  const [questionIndex, setQuestionIndex] = useState(saved.questionIndex);
  const [activeMemory, setActiveMemory] = useState<string | null>(null);
  const [activePortrait, setActivePortrait] = useState<"lilt" | "rugga" | null>(null);
  const [feedback, setFeedback] = useState<"correct" | "wrong" | "">("");
  const [sound, setSound] = useState(false);
  const [musicReady, setMusicReady] = useState(false);
  const [achievement, setAchievement] = useState("");
  const musicRef = useRef<HTMLAudioElement>(null);
  const currentMemory = memories.find(m => m.id === activeMemory);
  const currentQuestion = quiz[questionIndex];

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify({ scene, seen, answers, questionIndex } satisfies Save)); }, [scene, seen, answers, questionIndex]);
  useEffect(() => {
    let cancelled = false;
    let objectUrl: string | null = null;
    const parts = Array.from({ length: 12 }, (_, index) => `assets/audio/elwynn-forest.part${String(index + 1).padStart(2, "0")}`);
    void Promise.all(parts.map(path => fetch(path).then(response => {
      if (!response.ok) throw new Error("Unable to load the music track");
      return response.arrayBuffer();
    }))).then(chunks => {
      if (cancelled || !musicRef.current) return;
      objectUrl = URL.createObjectURL(new Blob(chunks, { type: "audio/mpeg" }));
      musicRef.current.src = objectUrl;
      musicRef.current.load();
      setMusicReady(true);
    }).catch(() => { if (!cancelled) setSound(false); });
    return () => { cancelled = true; if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, []);
  useEffect(() => {
    const music = musicRef.current;
    if (!music || !musicReady) return;
    if (sound) {
      music.volume = .38;
      void music.play().catch(() => setSound(false));
    } else music.pause();
  }, [sound, musicReady]);
  useEffect(() => { if (!achievement) return; const timer = window.setTimeout(() => setAchievement(""), 2800); return () => window.clearTimeout(timer); }, [achievement]);
  useEffect(() => { if (!currentMemory && !activePortrait) return; const close = (e: KeyboardEvent) => { if (e.key === "Escape") { setActiveMemory(null); setActivePortrait(null); } }; window.addEventListener("keydown", close); return () => window.removeEventListener("keydown", close); }, [currentMemory, activePortrait]);

  const progress = scene === "intro" ? 0 : scene === "memories" ? 8 + Math.round(seen.length * 10) : scene === "trial" ? 50 + Math.round(answers.length / quiz.length * 25) : scene === "artifact" ? 85 : 100;
  function openMemory(id: string) {
    const first = !seen.includes(id);
    setSeen(old => old.includes(id) ? old : [...old, id]);
    setActiveMemory(id);
    if (first) setAchievement(memories.find(m => m.id === id)?.achievement ?? "Memory restored");
  }
  function answer(value: string) {
    if (!currentQuestion) return;
    if (value === currentQuestion.answer) {
      setFeedback("correct"); setAnswers(old => old.includes(currentQuestion.id) ? old : [...old, currentQuestion.id]);
      window.setTimeout(() => { setFeedback(""); setQuestionIndex(i => Math.min(i + 1, quiz.length)); }, 700);
    } else { setFeedback("wrong"); window.setTimeout(() => setFeedback(""), 1200); }
  }
  function restart() { localStorage.removeItem(KEY); setScene("intro"); setSeen([]); setAnswers([]); setQuestionIndex(0); setFeedback(""); setActiveMemory(null); }

  return <main className="game-shell">
    <div className="starfield" aria-hidden="true"/><div className="horizon" aria-hidden="true"/>
    <audio ref={musicRef} loop preload="none" aria-hidden="true"/>
    <header className="topbar"><a className="brand" href="#top" aria-label="The Chronicle of Two Souls"><span className="crest">✦</span><span>THE CHRONICLE<br/><small>OF TWO SOULS</small></span></a><div className="top-actions"><button className="icon-button" aria-label={sound ? "Turn sound off" : "Turn sound on"} aria-pressed={sound} onClick={() => setSound(v => !v)}>{sound ? <Volume2 size={17}/> : <VolumeX size={17}/>}</button><span className="year-tag">WINTER VEIL · 2027</span></div></header>
    <section className="hero" id="top"><div className="eyebrow"><i/> ALLIANCE · PERSONAL QUEST <i/></div><h1>AZEROTH<br/><em>The Year We Shared</em></h1><p className="tagline">One year. Two heroes. Countless memories. One unfinished quest.</p><div className="progress-wrap"><div className="progress-label"><span>CHRONICLE RESTORED</span><strong>{progress}%</strong></div><div className="progress-track"><div className="progress-fill" style={{ width: `${progress}%` }}/></div></div></section>
    <section className="quest-frame" key={scene}>
      <div className="frame-corner tl">✧</div><div className="frame-corner tr">✧</div><div className="frame-corner bl">✧</div><div className="frame-corner br">✧</div>
      {scene === "intro" && <div className="quest-content intro"><div className="panel-kicker"><Sparkles size={15}/> INCOMING MESSAGE · KEEPER OF MOMENTS</div><div className="letter-seal">✦</div><div className="parchment"><div className="letter-label">A LETTER FOR THE CHAMPION</div><h2>Champion Lilt,</h2><p>The final page of this year is waiting to be written. Four memories have slipped from the Chronicle of Two Souls, scattered across the places and moments only you would know.</p><p>Restore them, face the Trials of Time, and claim the heart of a story still unfolding. Your companion is waiting just beyond the final page.</p><div className="signature">— The Keeper of Moments</div></div><button className="primary-button" onClick={() => setScene("memories")}>ACCEPT THE QUEST <ArrowRight size={16}/></button><div className="scene-note">A quiet winter adventure · about 5–10 minutes</div></div>}
      {scene === "memories" && <div className="quest-content"><div className="panel-kicker"><BookOpen size={15}/> CHAPTER I · FOUR LOST MEMORIES</div><h2>Echoes across the year</h2><p className="muted">Choose a sealed chapter to restore its page to the Chronicle.</p><div className="memory-grid">{memories.map((m,i) => <button className={`memory-tile ${seen.includes(m.id) ? "unlocked" : ""}`} key={m.id} onClick={() => openMemory(m.id)}><span className="memory-top"><span>PAGE 0{i+1}</span><span>{seen.includes(m.id) ? "✦ RESTORED" : "✧ SEALED"}</span></span><strong>{m.title}</strong><small>{m.subtitle}</small><span className="tile-rule"/></button>)}</div>{seen.length === memories.length && <div className="advance-row"><span className="ready-label"><Check size={15}/> All four memories restored</span><button className="primary-button" onClick={() => setScene("trial")}>ENTER THE VAULT <ArrowRight size={16}/></button></div>}</div>}
      {scene === "trial" && <div className="quest-content"><div className="panel-kicker"><MapPin size={15}/> CHAPTER II · TRIALS OF TIME</div><h2>A test of shared memories</h2><p className="muted">{quiz.length} runes guard the final chamber. Each one remembers a little piece of us.</p>{currentQuestion ? <div className={`quiz-card ${feedback}`}><div className="question-count">RUNE {questionIndex + 1} OF {quiz.length}<span>{answers.length} RESTORED</span></div><h3>{currentQuestion.question}</h3><div className="answer-list">{currentQuestion.options.map(option => <button key={option} disabled={feedback === "correct"} onClick={() => answer(option)}>{option}<ArrowRight size={15}/></button>)}</div>{feedback && <div className="feedback" role="status">{feedback === "correct" ? <><Check size={16}/> Correct. The memory answers.</> : <>Not quite, champion. Try another rune.</>}</div>}</div> : <div className="success-card"><div className="success-emblem"><Trophy size={28}/></div><h3>Keeper of Memories</h3><p>All {quiz.length} runes have been restored. The final chamber is open.</p><button className="primary-button" onClick={() => setScene("artifact")}>CONTINUE <ArrowRight size={16}/></button></div>}</div>}
      {scene === "artifact" && <div className="quest-content artifact-panel"><div className="panel-kicker"><Star size={15}/> CHAPTER III · THE KEEPER'S GIFT</div><div className="artifact-stage"><div className="artifact-reveal" aria-hidden="true"/><iframe className="artifact-model-frame" src="assets/heart-of-two-worlds.html?embed=1" title="Timeless Love, an interactive legendary pocket watch. Drag to rotate and click to open the lid." sandbox="allow-scripts"/><span className="artifact-spark s1">✦</span><span className="artifact-spark s2">✧</span><span className="artifact-spark s3">✦</span></div><div className="rarity">✧ &nbsp; LEGENDARY · ONE OF A KIND · SOULBOUND &nbsp; ✧</div><h2>The Watch Between Two Worlds</h2><p className="artifact-copy">Engraved with the name Timeless Love, this watch keeps two worlds close. Every shared meal, familiar street, and quiet laugh is held in its ticking heart.</p><p className="artifact-hint">DRAG TO TURN THE WATCH · CLICK TO OPEN ITS HEART</p><div className="item-stats"><span>RELIC NAME <b>TIMELESS LOVE</b></span><span>SOULBOUND <b>YES</b></span><span>DISCOVERED BY <b>LILT</b></span></div><button className="primary-button" onClick={() => setScene("ending")}>OPEN THE FINAL CHAPTER <ArrowRight size={16}/></button></div>}
      {scene === "ending" && <div className="quest-content ending-panel"><div className="panel-kicker"><Heart size={15}/> THE NEXT CHAPTER · FROM BIG RUGGA И</div><div className="ending-portraits"><button className="portrait-trigger" onClick={() => setActivePortrait("lilt")} aria-label="View Lilt's portrait"><figure className="polaroid portrait lilt-portrait"><img src="assets/memories/lilt-skyborne.webp" alt=""/><figcaption>LILT</figcaption></figure></button><div className="portrait-link" aria-hidden="true">✦<span>+</span>✦</div><button className="portrait-trigger" onClick={() => setActivePortrait("rugga")} aria-label="View Big Rugga И's portrait"><figure className="polaroid portrait rugga-portrait"><img src="assets/memories/big-rugga.webp" alt=""/><figcaption>BIG RUGGA И</figcaption></figure></button></div><p className="portrait-hint">✧ CLICK A PORTRAIT TO REVEAL ITS LEGEND ✧</p><h2>For Lilt, from Big Rugga И</h2><div className="letter ending-letter">{finalLetter.split("\n").map((line,i) => <p key={i}>{line || " "}</p>)}</div><div className="final-achievement"><Trophy size={20}/><div><small>ACHIEVEMENT UNLOCKED</small><strong>The Best Adventure Is Yet to Come</strong></div></div><div className="new-year">HAPPY NEW YEAR, MY LOVE <span>✦</span> 2027</div><button className="text-button" onClick={restart}><RotateCcw size={14}/> Replay the adventure</button></div>}
    </section>
    <footer><span>FOR THE ALLIANCE</span><i>✦</i><span>MADE WITH LOVE BY BIG RUGGA И</span></footer>
    {achievement && <div className="achievement-toast" role="status"><div className="toast-icon"><Trophy size={19}/></div><div><small>ACHIEVEMENT UNLOCKED</small><strong>{achievement}</strong></div></div>}
    {currentMemory && <div className="modal-backdrop" onClick={() => setActiveMemory(null)}><section className="memory-modal" role="dialog" aria-modal="true" aria-labelledby="memory-title" onClick={e => e.stopPropagation()}><button className="close-button" aria-label="Close memory" onClick={() => setActiveMemory(null)}><X size={18}/></button><figure className={`polaroid modal-photo ${currentMemory.id === "streets" ? "landscape-photo" : ""}`}><img src={currentMemory.image} alt={currentMemory.imageAlt}/><figcaption>{currentMemory.caption}</figcaption></figure><div className="modal-content"><div className="rarity">MEMORY RESTORED · 2026</div><h2 id="memory-title">{currentMemory.title}</h2><h3>{currentMemory.subtitle}</h3><p>{currentMemory.body}</p><div className="achievement-line"><Trophy size={16}/> {currentMemory.achievement}</div><button className="primary-button" onClick={() => setActiveMemory(null)}>KEEP THIS MEMORY <Heart size={15}/></button></div></section></div>}
    {activePortrait && <div className="portrait-backdrop" onClick={() => setActivePortrait(null)}><section className={`portrait-reveal ${activePortrait === "rugga" ? "reveal-rugga" : "reveal-lilt"}`} role="dialog" aria-modal="true" aria-label={`${activePortrait === "lilt" ? "Lilt" : "Big Rugga И"} portrait`} onClick={e => e.stopPropagation()} onPointerMove={e => { if (e.pointerType !== "mouse") return; const rect = e.currentTarget.getBoundingClientRect(); const card = e.currentTarget.querySelector<HTMLElement>(".reveal-polaroid"); if (!card) return; card.style.setProperty("--tilt-x", `${((e.clientY - rect.top) / rect.height - 0.5) * -5}deg`); card.style.setProperty("--tilt-y", `${((e.clientX - rect.left) / rect.width - 0.5) * 7}deg`); }} onPointerLeave={e => { const card = e.currentTarget.querySelector<HTMLElement>(".reveal-polaroid"); card?.style.setProperty("--tilt-x", "0deg"); card?.style.setProperty("--tilt-y", "0deg"); }}><button className="close-button" aria-label="Close portrait" onClick={() => setActivePortrait(null)}><X size={18}/></button><div className="legendary-burst" aria-hidden="true"/><figure className="polaroid reveal-polaroid"><img src={activePortrait === "lilt" ? "assets/memories/lilt-skyborne.webp" : "assets/memories/big-rugga.webp"} alt={activePortrait === "lilt" ? "Lilt's character" : "Big Rugga И's character"}/><figcaption>{activePortrait === "lilt" ? "LILT · SKYBORNE" : "BIG RUGGA И"}</figcaption></figure><div className="portrait-reveal-label"><span>✦ LEGENDARY PORTRAIT ✦</span><strong>{activePortrait === "lilt" ? "Lilt" : "Big Rugga И"}</strong><small>CLICK OUTSIDE OR PRESS ESC TO CLOSE</small></div></section></div>}
  </main>;
}
