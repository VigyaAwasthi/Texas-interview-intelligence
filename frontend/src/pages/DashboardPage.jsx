import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../atoms";
import { InterviewCard } from "../molecules";
import { tokens } from "../utils/tokens";
import { useAuth } from "../hooks/useAuth";

const t = tokens;
const f = t.fontFamily;

export default function DashboardPage({ interviews, onDelete }) {
  const [search, setSearch] = useState("");
  const { user } = useAuth();
  const navigate = useNavigate();

  const filtered = interviews
    .filter((i) => i.company.toLowerCase().includes(search.toLowerCase()));

  return (
    <section aria-labelledby="dashboard-heading" className="animate-fadeIn">
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 32, flexWrap: "wrap", gap: 16 }}>
        <div>
          <h1 id="dashboard-heading" style={{ fontSize: 30, fontWeight: 800, color: t.dark1, fontFamily: f, letterSpacing: -0.5, margin: 0 }}>
            Interviews
          </h1>
          <p style={{ fontSize: 14, color: t.dark3, fontFamily: f, marginTop: 6 }}>
            Welcome back, {user?.name}. {interviews.length} interview{interviews.length !== 1 ? "s" : ""} total.
          </p>
        </div>
        <Button onClick={() => navigate("/new")} size="md">＋ New Interview</Button>
      </div>

      {/* Search */}
      <div style={{ position: "relative", maxWidth: 360, marginBottom: 24 }}>
        <span aria-hidden="true" style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", fontSize: 14, color: t.gray1 }}>⌕</span>
        <input
          type="search" value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Search companies..." aria-label="Search interviews"
          style={{
            width: "100%", fontFamily: f, fontSize: 14, padding: "10px 14px 10px 36px",
            borderRadius: t.radius.md, border: "1px solid rgba(0,0,0,0.06)", background: t.white, color: t.dark1,
          }}
        />
      </div>

      {/* List */}
      <div role="list" aria-label="Interview list" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {filtered.map((int) => (
          <div key={int.id} role="listitem">
            <InterviewCard interview={int} onClick={() => navigate(`/interview/${int.id}`)} onDelete={onDelete} />
          </div>
        ))}
      </div>

      {/* Empty state */}
      {filtered.length === 0 && (
        <div style={{ textAlign: "center", padding: "60px 20px" }}>
          <div aria-hidden="true" style={{ fontSize: 48, opacity: 0.3, marginBottom: 16 }}>📋</div>
          <h3 style={{ fontSize: 18, fontWeight: 700, color: t.dark1, fontFamily: f }}>No interviews found</h3>
          <p style={{ fontSize: 14, color: t.dark3, fontFamily: f, marginTop: 8, marginBottom: 20 }}>
            {search ? "Try a different search term." : "Create your first interview to get started."}
          </p>
          {!search && <Button onClick={() => navigate("/new")}>Create Interview</Button>}
        </div>
      )}
    </section>
  );
}
