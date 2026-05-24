import { useState, useEffect } from "react";

// ─── BAC 2026 ────────────────────────────────────────────────────────────────
// Épreuves terminales (60 coefs)
const BAC_TERMINAL = [
  { id: "fr_ecrit",   name: "Français — Écrit",   coef: 5,  group: "Anticipées (1ère)" },
  { id: "fr_oral",    name: "Français — Oral",    coef: 5,  group: "Anticipées (1ère)" },
  { id: "philo",      name: "Philosophie",         coef: 8,  group: "Terminale" },
  { id: "grand_oral", name: "Grand Oral",          coef: 10, group: "Terminale" },
  { id: "spe1",       name: "Spécialité 1",        coef: 16, group: "Terminale" },
  { id: "spe2",       name: "Spécialité 2",        coef: 16, group: "Terminale" },
];

// Contrôle continu (40 coefs)
const BAC_CC = [
  { id: "spe_abandon", name: "Spécialité abandonnée (1ère)", coef: 8,  group: "Contrôle continu" },
  { id: "hg",          name: "Histoire-Géographie",          coef: 6,  group: "Contrôle continu" },
  { id: "lv1",         name: "Langue Vivante A",             coef: 6,  group: "Contrôle continu" },
  { id: "lv2",         name: "Langue Vivante B",             coef: 6,  group: "Contrôle continu" },
  { id: "ens_sci",     name: "Enseignement Scientifique",    coef: 6,  group: "Contrôle continu" },
  { id: "eps_bac",     name: "EPS",                         coef: 6,  group: "Contrôle continu" },
  { id: "emc_bac",     name: "EMC",                         coef: 2,  group: "Contrôle continu" },
];

// Options — intégrées au CC, pas de bonus (2 coefs/an)
const BAC_OPTIONS = [
  { id: "opt1", name: "Option (2 ans — Terminale + 1ère)", coef: 4 },
  { id: "opt2", name: "Option (Terminale seulement)",       coef: 2 },
];

// ─── BREVET 2026 ──────────────────────────────────────────────────────────────
// Épreuves finales sur 480 pts
const BREVET_TERMINAL = [
  { id: "b_fr",     name: "Français",           pts: 100, coef: 2,   group: "Épreuves écrites" },
  { id: "b_maths",  name: "Mathématiques",      pts: 100, coef: 2,   group: "Épreuves écrites", hint: "Inclut 20 min d'automatismes" },
  { id: "b_sci",    name: "Sciences",           pts: 100, coef: 2,   group: "Épreuves écrites", hint: "2 disciplines tirées au sort" },
  { id: "b_hg",     name: "Histoire-Géographie",pts: 75,  coef: 1.5, group: "Épreuves écrites" },
  { id: "b_emc",    name: "EMC",                pts: 25,  coef: 0.5, group: "Épreuves écrites" },
  { id: "b_oral",   name: "Oral (Soutenance)",  pts: 100, coef: 2,   group: "Épreuve orale" },
];
// CC = 320 pts (moyenne de 3e, toutes disciplines égales)

const getMentionBac = (avg) => {
  if (avg === null) return null;
  if (avg >= 16) return { label: "Très Bien",   color: "#34d399", emoji: "🏆" };
  if (avg >= 14) return { label: "Bien",         color: "#60a5fa", emoji: "⭐" };
  if (avg >= 12) return { label: "Assez Bien",   color: "#fbbf24", emoji: "✅" };
  if (avg >= 10) return { label: "Admis",        color: "#a78bfa", emoji: "🎓" };
  return            { label: "Insuffisant",      color: "#f87171", emoji: "⚠️" };
};

const getMentionBrevet = (avg) => {
  if (avg === null) return null;
  if (avg >= 18) return { label: "TB avec félicitations",  color: "#f0abfc", emoji: "🌟" };
  if (avg >= 16) return { label: "Très Bien",              color: "#34d399", emoji: "🏆" };
  if (avg >= 14) return { label: "Bien",                   color: "#60a5fa", emoji: "⭐" };
  if (avg >= 12) return { label: "Assez Bien",             color: "#fbbf24", emoji: "✅" };
  if (avg >= 10) return { label: "Admis",                  color: "#a78bfa", emoji: "🎓" };
  return             { label: "Non admis",                  color: "#f87171", emoji: "⚠️" };
};

// ─── INPUT ────────────────────────────────────────────────────────────────────
function NoteInput({ value, onChange, max = 20, placeholder = "—" }) {
  return (
    <input
      type="number"
      min="0"
      max={max}
      step="0.5"
      placeholder={placeholder}
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
      style={{
        width: max === 20 ? 72 : 90,
        background: "#0c0c18",
        border: `1.5px solid ${value !== "" && value !== undefined ? "rgba(139,92,246,0.5)" : "#1e1e30"}`,
        borderRadius: 8,
        color: value !== "" && value !== undefined ? "#c4b5fd" : "#e8e8f0",
        fontFamily: "'Space Mono', monospace",
        fontSize: 15,
        fontWeight: 700,
        textAlign: "center",
        padding: "8px 4px",
        outline: "none",
        MozAppearance: "textfield",
        WebkitAppearance: "none",
      }}
    />
  );
}

// ─── SUBJECT ROW ──────────────────────────────────────────────────────────────
function SubjectRow({ subject, value, onChange, showPts = false }) {
  return (
    <div style={{
      display: "flex",
      alignItems: "center",
      gap: 12,
      background: value !== "" && value !== undefined ? "rgba(139,92,246,0.05)" : "#0f0f1c",
      border: `1px solid ${value !== "" && value !== undefined ? "rgba(139,92,246,0.2)" : "#1a1a28"}`,
      borderRadius: 12,
      padding: "13px 16px",
      transition: "all 0.2s",
    }}>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: "#d1d5db" }}>{subject.name}</div>
        {subject.hint && <div style={{ fontSize: 10, color: "#4b5563", fontFamily: "'Space Mono',monospace", marginTop: 2 }}>{subject.hint}</div>}
      </div>
      <div style={{
        fontFamily: "'Space Mono', monospace",
        fontSize: 10,
        color: "#6366f1",
        background: "rgba(99,102,241,0.1)",
        padding: "3px 8px",
        borderRadius: 6,
      }}>
        {showPts ? `${subject.pts} pts` : `coef ${subject.coef}`}
      </div>
      <NoteInput value={value} onChange={onChange} />
    </div>
  );
}

// ─── MAIN ─────────────────────────────────────────────────────────────────────
export default function ExamCalc() {
  const [exam, setExam] = useState("bac");
  const [notes, setNotes] = useState({});
  const [ccPoints, setCcPoints] = useState(""); // brevet CC sur 320
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);

  const setNote = (id, val) => {
    setNotes(p => ({ ...p, [id]: val === "" ? "" : Math.min(20, Math.max(0, parseFloat(val) || 0)) }));
    setAnalysis(null);
  };

  // ── CALCUL BAC ──
  const calcBac = () => {
    const allSubjects = [...BAC_TERMINAL, ...BAC_CC, ...BAC_OPTIONS];
    let pts = 0, coefs = 0;
    for (const s of allSubjects) {
      const n = notes[s.id];
      if (n !== "" && n !== undefined) {
        pts += parseFloat(n) * s.coef;
        coefs += s.coef;
      }
    }
    if (coefs === 0) return null;
    return (pts / coefs).toFixed(2);
  };

  // ── CALCUL BREVET ──
  // Épreuves finales sur 480 pts, CC sur 320 pts → total sur 800 → moyenne /20 = total/40
  const calcBrevet = () => {
    let finalPts = 0, filledFinal = false;
    for (const s of BREVET_TERMINAL) {
      const n = notes[s.id];
      if (n !== "" && n !== undefined) {
        // note /20 → convertie en points (pts = note * pts_max / 20)
        finalPts += (parseFloat(n) / 20) * s.pts;
        filledFinal = true;
      }
    }
    const cc = parseFloat(ccPoints);
    if (!filledFinal && isNaN(cc)) return null;
    const total = finalPts + (isNaN(cc) ? 0 : cc);
    return (total / 40).toFixed(2); // /800 * 20 = /40
  };

  const avg = exam === "bac" ? calcBac() : calcBrevet();
  const mention = exam === "bac" ? getMentionBac(avg ? parseFloat(avg) : null)
                                 : getMentionBrevet(avg ? parseFloat(avg) : null);

  const terminalSubjects = exam === "bac" ? BAC_TERMINAL : BREVET_TERMINAL;
  const filledTerminal = terminalSubjects.filter(s => notes[s.id] !== "" && notes[s.id] !== undefined).length;

  // ── ANALYSE IA ──
  const getAnalysis = async () => {
    setLoading(true); setAnalysis(null);
    const lines = [];
    if (exam === "bac") {
      [...BAC_TERMINAL, ...BAC_CC].forEach(s => {
        const n = notes[s.id];
        if (n !== "" && n !== undefined) lines.push(`${s.name} (coef ${s.coef}) : ${n}/20`);
      });
    } else {
      BREVET_TERMINAL.forEach(s => {
        const n = notes[s.id];
        if (n !== "" && n !== undefined) lines.push(`${s.name} (${s.pts} pts) : ${n}/20`);
      });
      if (ccPoints) lines.push(`Contrôle continu : ${ccPoints}/320 pts`);
    }

    const prompt = `Tu es un conseiller scolaire expert pour les examens français 2026.
Voici les notes d'un élève au ${exam === "bac" ? "Baccalauréat général" : "Brevet des collèges (DNB)"} :

${lines.join("\n")}

Moyenne calculée : ${avg}/20 — Mention estimée : ${mention?.label ?? "non qualifiée"}

Donne une analyse personnalisée concise et directe avec :
1. 📊 Diagnostic (2 phrases max : où en est l'élève, qu'est-ce qui fait pencher la balance)
2. 🎯 Top 3 priorités absolues à travailler MAINTENANT (matières à fort coefficient avec note faible)
3. 💡 Stratégie finale (conseil concret pour les dernières semaines)
4. 💪 Message de motivation sincère et personnalisé

Sois direct, bienveillant, concret. Pas de blabla. Utilise des émojis pour la lisibilité.`;

    try {
      const res = await fetch("/api/analyse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{ role: "user", content: prompt }],
        }),
      });
      const data = await res.json();
      setAnalysis(data.content?.find(b => b.type === "text")?.text || "Erreur.");
    } catch {
      setAnalysis("❌ Erreur de connexion. Réessaie.");
    }
    setLoading(false);
  };

  const canAnalyse = filledTerminal >= 2;

  return (
    <div style={{ minHeight: "100vh", background: "#080812", fontFamily: "'Syne', sans-serif", color: "#e8e8f0", paddingBottom: 80 }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=Space+Mono:wght@400;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        input[type=number]::-webkit-inner-spin-button,
        input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; }
        input[type=number] { -moz-appearance: textfield; }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-thumb { background: #2a2a40; border-radius: 2px; }

        .dot { width:8px;height:8px;background:#8b5cf6;border-radius:50%;animation:bounce 1.2s infinite; }
        .dot:nth-child(2){animation-delay:.2s}.dot:nth-child(3){animation-delay:.4s}
        @keyframes bounce{0%,80%,100%{transform:scale(.6);opacity:.4}40%{transform:scale(1);opacity:1}}

        .tab-btn {
          flex: 1; padding: 11px 0; border: 1.5px solid #1e1e30;
          background: transparent; color: #6b7280;
          font-family: 'Syne',sans-serif; font-size: 13px; font-weight: 700;
          cursor: pointer; transition: all .2s; letter-spacing: .5px;
        }
        .tab-btn:first-child { border-radius: 10px 0 0 10px; }
        .tab-btn:last-child  { border-radius: 0 10px 10px 0; border-left: none; }
        .tab-btn.active { background: rgba(139,92,246,.15); border-color: #8b5cf6; color: #c4b5fd; }

        .analyse-btn {
          width: 100%; padding: 17px; border: none; border-radius: 14px;
          background: linear-gradient(135deg, #7c3aed, #8b5cf6, #a855f7);
          color: #fff; font-family: 'Syne',sans-serif; font-size: 15px; font-weight: 800;
          cursor: pointer; letter-spacing: .5px; transition: all .2s;
        }
        .analyse-btn:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 10px 30px rgba(139,92,246,.4); }
        .analyse-btn:disabled { opacity: .45; cursor: not-allowed; transform: none; box-shadow: none; }

        .section-label {
          font-size: 10px; font-family: 'Space Mono',monospace;
          color: #4b5563; letter-spacing: 2px; text-transform: uppercase;
          margin: 20px 0 10px; padding-left: 2px;
        }
      `}</style>

      {/* ── HERO ── */}
      <div style={{
        background: "linear-gradient(160deg, #0a0a18 0%, #0d0d1f 60%, #0a101f 100%)",
        padding: "52px 20px 36px",
        textAlign: "center",
        position: "relative",
        overflow: "hidden",
      }}>
        <div style={{
          position: "absolute", top: "-30%", left: "50%", transform: "translateX(-50%)",
          width: 500, height: 350,
          background: "radial-gradient(ellipse, rgba(139,92,246,0.12) 0%, transparent 70%)",
          pointerEvents: "none",
        }} />
        <div style={{
          display: "inline-block", background: "rgba(139,92,246,0.12)",
          border: "1px solid rgba(139,92,246,0.25)", color: "#a78bfa",
          padding: "5px 14px", borderRadius: 20,
          fontFamily: "'Space Mono',monospace", fontSize: 11, letterSpacing: 1,
          marginBottom: 18,
        }}>
          SESSION 2025 / 2026
        </div>
        <h1 style={{
          fontSize: "clamp(30px,7vw,52px)", fontWeight: 800, lineHeight: 1.1,
          background: "linear-gradient(135deg,#fff 0%,#a78bfa 50%,#e879f9 100%)",
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          backgroundClip: "text", marginBottom: 10,
        }}>
          Calcule ta moyenne<br />& booste tes chances
        </h1>
        <p style={{ color: "#6b7280", fontFamily: "'Space Mono',monospace", fontSize: 12 }}>
          Modalités officielles 2026 · Analyse IA personnalisée
        </p>

        {/* Tabs */}
        <div style={{ display: "flex", maxWidth: 300, margin: "28px auto 0" }}>
          <button className={`tab-btn ${exam === "bac" ? "active" : ""}`}
            onClick={() => { setExam("bac"); setNotes({}); setAnalysis(null); setCcPoints(""); }}>
            Baccalauréat
          </button>
          <button className={`tab-btn ${exam === "brevet" ? "active" : ""}`}
            onClick={() => { setExam("brevet"); setNotes({}); setAnalysis(null); setCcPoints(""); }}>
            Brevet DNB
          </button>
        </div>
      </div>

      <div style={{ maxWidth: 660, margin: "0 auto", padding: "28px 16px" }}>

        {/* ── RESULT CARD ── */}
        <div style={{
          background: "linear-gradient(135deg,#0f0f1c,#12121f)",
          border: "1px solid #1e1e32",
          borderRadius: 20, padding: "24px 24px 20px",
          textAlign: "center", marginBottom: 28, position: "relative", overflow: "hidden",
        }}>
          <div style={{
            position: "absolute", top: 0, left: 0, right: 0, height: 1,
            background: "linear-gradient(90deg,transparent,#8b5cf6,transparent)",
          }} />
          <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 11, color: "#4b5563", letterSpacing: 1, marginBottom: 6 }}>
            MOYENNE ESTIMÉE
          </div>
          <div style={{
            fontFamily: "'Space Mono',monospace", fontSize: 60, fontWeight: 700, lineHeight: 1,
            color: mention?.color ?? "#2a2a40",
          }}>
            {avg ?? "—"}
            {avg && <span style={{ fontSize: 22, opacity: .4 }}>/20</span>}
          </div>
          {mention && (
            <div style={{
              display: "inline-flex", alignItems: "center", gap: 6,
              background: `${mention.color}18`, color: mention.color,
              border: `1px solid ${mention.color}40`,
              padding: "7px 18px", borderRadius: 50, fontSize: 12, fontWeight: 700, marginTop: 10,
            }}>
              {mention.emoji} {mention.label}
            </div>
          )}
          {/* Progress */}
          <div style={{ marginTop: 18 }}>
            <div style={{ height: 3, background: "#1a1a28", borderRadius: 2, overflow: "hidden" }}>
              <div style={{
                height: "100%",
                width: `${(filledTerminal / terminalSubjects.length) * 100}%`,
                background: "linear-gradient(90deg,#7c3aed,#e879f9)",
                borderRadius: 2, transition: "width .4s ease",
              }} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "'Space Mono',monospace", fontSize: 10, color: "#4b5563", marginTop: 5 }}>
              <span>Épreuves renseignées</span>
              <span>{filledTerminal}/{terminalSubjects.length}</span>
            </div>
          </div>
        </div>

        {/* ══════════════ BAC ══════════════ */}
        {exam === "bac" && (
          <>
            <div className="section-label">⚡ Épreuves terminales · 60 coefs</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 7, marginBottom: 6 }}>
              {BAC_TERMINAL.map(s => (
                <SubjectRow key={s.id} subject={s} value={notes[s.id]} onChange={v => setNote(s.id, v)} />
              ))}
            </div>

            <div className="section-label">📋 Contrôle continu · 40 coefs</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 7, marginBottom: 6 }}>
              {BAC_CC.map(s => (
                <SubjectRow key={s.id} subject={s} value={notes[s.id]} onChange={v => setNote(s.id, v)} />
              ))}
            </div>

            <div className="section-label">🎨 Options (intégrées au CC)</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 7, marginBottom: 24 }}>
              {BAC_OPTIONS.map(s => (
                <SubjectRow key={s.id} subject={s} value={notes[s.id]} onChange={v => setNote(s.id, v)} />
              ))}
            </div>

            <div style={{
              background: "rgba(99,102,241,0.06)", border: "1px solid rgba(99,102,241,0.15)",
              borderRadius: 12, padding: "12px 16px", marginBottom: 24, fontSize: 12,
              color: "#6b7280", fontFamily: "'Space Mono',monospace", lineHeight: 1.6,
            }}>
              ℹ️ Les options n'offrent plus de points bonus depuis 2026 — leurs notes sont directement intégrées au contrôle continu (+2 ou +4 coefs selon les années de suivi).
            </div>
          </>
        )}

        {/* ══════════════ BREVET ══════════════ */}
        {exam === "brevet" && (
          <>
            <div className="section-label">⚡ Épreuves finales · 480 pts (60%)</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 7, marginBottom: 6 }}>
              {BREVET_TERMINAL.map(s => (
                <SubjectRow key={s.id} subject={s} value={notes[s.id]} onChange={v => setNote(s.id, v)} showPts />
              ))}
            </div>

            <div className="section-label">📋 Contrôle continu · 320 pts (40%)</div>
            <div style={{
              background: "#0f0f1c", border: "1px solid #1a1a28", borderRadius: 12,
              padding: "14px 16px", display: "flex", alignItems: "center", gap: 12, marginBottom: 8,
            }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#d1d5db" }}>Moyenne annuelle de 3ème</div>
                <div style={{ fontSize: 10, color: "#4b5563", fontFamily: "'Space Mono',monospace", marginTop: 3 }}>
                  Calculée par ton collège · toutes disciplines à poids égal · sur 320 pts
                </div>
              </div>
              <div style={{
                fontFamily: "'Space Mono',monospace", fontSize: 10, color: "#6366f1",
                background: "rgba(99,102,241,0.1)", padding: "3px 8px", borderRadius: 6,
              }}>
                320 pts
              </div>
              <input
                type="number" min="0" max="320" step="1" placeholder="ex: 220"
                value={ccPoints}
                onChange={e => { setCcPoints(e.target.value); setAnalysis(null); }}
                style={{
                  width: 90, background: "#0c0c18",
                  border: `1.5px solid ${ccPoints ? "rgba(139,92,246,0.5)" : "#1e1e30"}`,
                  borderRadius: 8, color: ccPoints ? "#c4b5fd" : "#e8e8f0",
                  fontFamily: "'Space Mono',monospace", fontSize: 14, fontWeight: 700,
                  textAlign: "center", padding: "8px 4px", outline: "none",
                }}
              />
            </div>

            <div style={{
              background: "rgba(248,180,240,0.05)", border: "1px solid rgba(240,171,252,0.15)",
              borderRadius: 12, padding: "12px 16px", marginBottom: 24, fontSize: 12,
              color: "#6b7280", fontFamily: "'Space Mono',monospace", lineHeight: 1.6,
            }}>
              🌟 Nouveauté 2026 : mention <span style={{ color: "#f0abfc" }}>"Très Bien avec félicitations du jury"</span> pour une moyenne ≥ 18/20.
            </div>
          </>
        )}

        {/* ── BOUTON ANALYSE ── */}
        <button className="analyse-btn" onClick={getAnalysis} disabled={loading || !canAnalyse}>
          {loading ? "Analyse en cours…" : "✨ Obtenir mon analyse personnalisée"}
        </button>

        {!canAnalyse && !loading && (
          <p style={{ textAlign: "center", color: "#4b5563", fontFamily: "'Space Mono',monospace", fontSize: 10, marginTop: 8 }}>
            Renseigne au moins 2 épreuves terminales pour débloquer l'analyse
          </p>
        )}

        {/* ── ANALYSE ── */}
        {loading && (
          <div style={{
            background: "#0c0c18", border: "1px solid rgba(139,92,246,0.2)",
            borderRadius: 16, padding: 28, marginTop: 20, textAlign: "center",
          }}>
            <div style={{ display: "flex", gap: 6, justifyContent: "center", marginBottom: 12 }}>
              <div className="dot"/><div className="dot"/><div className="dot"/>
            </div>
            <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 11, color: "#4b5563" }}>
              L'IA analyse ton profil…
            </div>
          </div>
        )}

        {analysis && !loading && (
          <div style={{
            background: "#0c0c18", border: "1px solid rgba(139,92,246,0.25)",
            borderRadius: 16, padding: 24, marginTop: 20,
            whiteSpace: "pre-wrap", lineHeight: 1.8, fontSize: 14, color: "#c4c4d4",
            position: "relative", overflow: "hidden",
          }}>
            <div style={{
              position: "absolute", top: 0, left: 0, right: 0, height: 1,
              background: "linear-gradient(90deg,transparent,#8b5cf6,transparent)",
            }} />
            {analysis}
          </div>
        )}
      </div>
    </div>
  );
}
