import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "../atoms";
import { tokens } from "../utils/tokens";
import { useAuth } from "../hooks/useAuth";

const t = tokens;
const f = t.fontFamily;

/* ═══════════════════════════════════════════════
   FULL MOCK DATA — all 5 interviews
   ═══════════════════════════════════════════════ */
const DATA = {
  "1": {
    sections: [
      {
        title: "Company Overview", confidence: "Confirmed",
        text: "Petrolia Energy Corp is a Houston-based independent oil and gas company focused on the acquisition, development, and production of crude oil and natural gas properties primarily in the Gulf Coast region of Texas. Founded in 2004, the company has established itself as a nimble operator in the mid-stream segment, with particular expertise in mature field revitalization using enhanced recovery techniques.",
        correction: "We were actually founded in 2006, not 2004. Also, our primary focus has shifted more toward the Permian Basin in the last 18 months, not just Gulf Coast.",
      },
      {
        title: "Market Context", confidence: "Confirmed",
        text: "The Texas energy sector continues to dominate the national landscape, producing approximately 43% of U.S. crude oil. Petrolia operates in the highly competitive Gulf Coast basin, where mid-size operators face pressure from both major integrated companies and smaller agile firms. The shift toward ESG compliance and renewable energy diversification has created both challenges and opportunities for traditional oil and gas companies.",
        correction: "The 43% figure sounds about right. One thing worth noting is that we're also exploring geothermal applications for some of our depleted wells.",
      },
      {
        title: "Recent News & Developments", confidence: "Likely",
        text: "In late 2025, Petrolia announced a partnership with Texas A&M's Energy Institute to explore carbon capture applications in mature wells. The company also reported a 12% increase in production volume in Q3 2025, outperforming sector averages.",
      },
      {
        title: "Key People", confidence: "Likely",
        text: "Sarah Mitchell (VP Operations) joined from Chevron in 2022 and has driven operational efficiency improvements. CEO James Whitfield has led the company since 2018, with a focus on strategic acquisitions in the Permian Basin.",
        correction: "Sarah actually joined in 2023, not 2022. And James has been CEO since 2016, not 2018.",
      },
      {
        title: "Texas Context", confidence: "Confirmed",
        text: "Petrolia is deeply embedded in the Texas energy ecosystem, with operations spanning Harris, Brazoria, and Galveston counties. The company employs approximately 340 Texans and has partnerships with multiple Texas universities for research collaboration.",
      },
      {
        title: "Knowledge Gaps", confidence: "Uncertain",
        text: "We have limited visibility into their specific ESG strategy and timeline, their technology adoption roadmap beyond carbon capture, and the financial details of their Texas A&M partnership. Their workforce development initiatives and succession planning are also unclear.",
      },
    ],
    brief: {
      whatWeKnow: "Petrolia Energy Corp has positioned itself as a mid-size Texas energy operator with a distinct focus on mature field revitalization. Their 2025 partnership with Texas A&M's Energy Institute signals a strategic interest in carbon capture and next-generation energy applications. With approximately 340 employees across Gulf Coast and Permian Basin operations, the company appears to be at an inflection point between traditional oil & gas and energy transition investments.",
      questions: [
        { num: "01", cat: "Strategy", text: "From our research, it looks like Petrolia is building toward a model where depleted wells become multi-use energy assets. How close is that to your actual strategic thinking?", follow: "What was the moment that convinced leadership this was the right direction?", selected: true },
        { num: "02", cat: "Partnership", text: "Take me back to when the Texas A&M partnership was first being discussed. What were you hoping to get out of it, and how has reality compared?", follow: "If you could redesign the partnership from scratch, what would you change?", selected: true },
        { num: "03", cat: "Operations", text: "Help me understand how mature field revitalization actually works in practice. What do you see in depleted wells that the big companies miss?", follow: "Walk me through a specific example where you saw value others didn't.", selected: false },
        { num: "04", cat: "Workforce", text: "We have a hypothesis that your university partnerships are driven as much by workforce pipeline needs as by research. Is there truth to that?", follow: "What would an ideal university-to-industry talent pipeline look like?", selected: false },
        { num: "05", cat: "Ecosystem", text: "Walk me through the ecosystem that makes Petrolia's business work. Who are the three relationships you couldn't operate without?", follow: "How has that ecosystem changed in the last five years?", selected: true },
        { num: "06", cat: "Vision", text: "What's happening in the Texas energy sector right now that most outsiders haven't noticed yet, but will matter in 3-5 years?", follow: "How is Petrolia positioning itself to take advantage of that shift?", selected: false },
      ],
      gaps: [
        "Specific ESG strategy and implementation timeline",
        "Technology roadmap beyond carbon capture",
        "Financial structure of the Texas A&M partnership",
        "Succession planning and leadership pipeline",
        "Workforce development initiatives",
      ],
    },
    packet: {
      opening: "Thank you for taking the time to speak with us at Texas A&M University. As part of our ongoing research into the Texas business ecosystem, we've been studying companies like Petrolia Energy that are shaping the state's economic future. We used AI to compile some preliminary research, but we know it's imperfect — your expertise matters far more than any algorithm.",
      summaries: [
        { title: "About Petrolia Energy", text: "From what we found, Petrolia Energy Corp is a Houston-based independent oil and gas company specializing in mature field revitalization using enhanced recovery techniques, with growing operations in the Permian Basin region." },
        { title: "Your Market Position", text: "Our research suggests Petrolia occupies an interesting niche between major integrated companies and smaller independents, with recent moves into carbon capture and potentially geothermal applications." },
        { title: "Texas Connections", text: "We were excited to learn about the partnership with Texas A&M's Energy Institute and your significant presence across multiple Texas counties, employing several hundred Texans." },
      ],
      questions: [
        "Our research suggests Petrolia may be evolving toward a model where well infrastructure serves multiple energy purposes. We'd love to hear how you think about the future of your well assets.",
        "We're curious about your experience partnering with Texas A&M's Energy Institute. What has that collaboration looked like in practice?",
        "We'd love to understand the art and science of mature field revitalization. What does your team see in depleted wells that others miss?",
        "We're trying to understand the ecosystem of relationships that makes Texas energy businesses work. Who are the key people in your orbit?",
        "What trends in the Texas energy sector do you think most outsiders are missing?",
      ],
      closing: "There are no wrong answers here — even a quick note about what we got right or wrong helps us prepare a much better conversation. We look forward to speaking with you on February 24.",
    },
    feedback: {
      timeline: [
        { event: "Interview created", date: "Feb 17, 2026 · 2:30 PM", color: t.blue },
        { event: "Packet link generated", date: "Feb 17, 2026 · 2:35 PM", color: "#FF6B35" },
        { event: "Interviewee viewed packet", date: "Feb 18, 2026 · 9:12 AM", color: t.dark3 },
        { event: "Feedback submitted", date: "Feb 18, 2026 · 10:45 AM", color: t.green },
      ],
      selectedQs: [0, 1, 4],
      extra: "A few things that might help: We're in the middle of what we internally call a 'well lifecycle management' pivot — the idea that our well infrastructure can serve multiple energy purposes over decades. Also, we're actively hiring data scientists and geothermal engineers, which is a big shift from our traditional petroleum engineering focus.",
    },
  },

  "2": {
    sections: [
      {
        title: "Company Overview", confidence: "Confirmed",
        text: "Lone Star Robotics is an Austin-based startup specializing in autonomous robotic systems for agricultural applications. Founded in 2023 by David Chen, a former Tesla Autopilot engineer, the company develops AI-powered harvesting and monitoring robots designed specifically for Texas crops including cotton, sorghum, and pecans.",
      },
      {
        title: "Market Context", confidence: "Confirmed",
        text: "The agricultural robotics market is projected to reach $20B by 2028. Texas, as the second-largest agricultural state, presents massive opportunity. Key competitors include John Deere's autonomous division, Blue River Technology, and several Israeli agtech startups entering the U.S. market.",
      },
      {
        title: "Recent News & Developments", confidence: "Likely",
        text: "Lone Star Robotics completed a $4.2M seed round in mid-2025 led by Austin Ventures. They recently announced a pilot program with three cotton farms in the Lubbock area and are reportedly in talks with Texas A&M's AgriLife Extension Service.",
      },
      {
        title: "Key People", confidence: "Likely",
        text: "David Chen (CEO) brings autonomous systems experience from Tesla and Waymo. CTO Maria Santos has a background in computer vision from UT Austin's robotics lab. The team has grown to approximately 28 employees.",
      },
      {
        title: "Texas Context", confidence: "Confirmed",
        text: "Located in Austin's growing tech corridor, Lone Star Robotics benefits from proximity to UT Austin's engineering talent pipeline and Texas A&M's agricultural research network. The company is positioned at the intersection of Austin's tech ecosystem and Texas's massive agricultural economy.",
      },
      {
        title: "Knowledge Gaps", confidence: "Uncertain",
        text: "Limited information on their specific revenue model (hardware sales vs. robotics-as-a-service), their burn rate and runway post-seed round, IP portfolio details, and specific results from the Lubbock pilot program.",
      },
    ],
    brief: {
      whatWeKnow: "Lone Star Robotics represents the intersection of Austin's tech ecosystem and Texas agriculture, led by a Tesla Autopilot veteran. Their focus on Texas-specific crops rather than generic agriculture suggests deep market understanding and a deliberate go-to-market strategy.",
      questions: [
        { num: "01", cat: "Strategy", text: "When you chose to focus specifically on Texas crops rather than broader agriculture, what data point or insight made Texas the clear choice?", follow: "Would you expand beyond Texas if the opportunity arose?", selected: false },
        { num: "02", cat: "Technology", text: "Help me understand what makes harvesting cotton with a robot fundamentally different from other crops. What are the technical challenges unique to Texas agriculture?", follow: "How does the Texas climate affect your robot design decisions?", selected: false },
        { num: "03", cat: "Partnership", text: "We noticed you may be in talks with Texas A&M's AgriLife Extension. What would an ideal university partnership look like for a startup at your stage?", follow: "What can a university provide that VCs or corporate partners can't?", selected: false },
        { num: "04", cat: "Vision", text: "What's something happening at the intersection of AI and agriculture that most people outside the industry haven't noticed yet?", follow: "How is Lone Star positioning to capitalize on that trend?", selected: false },
      ],
      gaps: [
        "Revenue model specifics — hardware sales vs. robotics-as-a-service",
        "Lubbock pilot program results and farmer feedback",
        "Burn rate and timeline to Series A",
        "IP portfolio and competitive moat beyond team expertise",
      ],
    },
    packet: {
      opening: "Thank you for agreeing to speak with us. We've done some preliminary research on Lone Star Robotics and would love your perspective on what we found — especially where our AI got things wrong.",
      summaries: [
        { title: "About Lone Star Robotics", text: "An Austin-based startup developing autonomous harvesting and monitoring robots for Texas-specific crops like cotton, sorghum, and pecans." },
        { title: "Your Market Position", text: "Positioned at the intersection of Austin's tech ecosystem and Texas agriculture, competing in a market projected to reach $20B by 2028." },
      ],
      questions: [
        "What made Texas crops the clear focus over broader agricultural robotics?",
        "What does the ideal university-startup partnership look like for a company at your stage?",
        "What trends at the intersection of AI and agriculture are most outsiders missing?",
      ],
      closing: "We look forward to learning from your experience building at the frontier of agricultural technology.",
    },
    feedback: null,
  },

  "3": {
    sections: [
      { title: "Company Overview", confidence: "Likely", text: "Rio Grande Medical Systems is a San Antonio-based healthcare technology company developing telemedicine platforms and remote patient monitoring solutions for rural Texas communities. The company appears to focus on underserved populations along the Texas-Mexico border region." },
      { title: "Market Context", confidence: "Confirmed", text: "Rural healthcare access remains a critical challenge in Texas, with over 150 counties designated as medically underserved. The telehealth market has grown 38x since 2020, creating significant opportunity for companies serving rural populations." },
      { title: "Recent News & Developments", confidence: "Uncertain", text: "Limited recent public information available. The company may have participated in a Texas Health and Human Services pilot program in late 2025." },
      { title: "Knowledge Gaps", confidence: "Uncertain", text: "Significant gaps in our understanding of their technology stack, revenue model, current customer base, regulatory compliance approach, and leadership team beyond the COO." },
    ],
    brief: {
      whatWeKnow: "Rio Grande Medical appears to operate at a critical intersection: rural healthcare access, telemedicine technology, and border community health. Limited public information makes this interview especially valuable.",
      questions: [
        { num: "01", cat: "Strategy", text: "We understand you're focused on rural Texas communities. What specifically about the border region shapes how you build your product?", follow: "How do bilingual and cross-border healthcare needs affect your platform design?", selected: false },
        { num: "02", cat: "Technology", text: "Help me understand the real-world constraints of delivering telemedicine in rural Texas. What infrastructure challenges do you face that urban telehealth companies don't?", follow: "How do you handle connectivity issues in remote areas?", selected: false },
      ],
      gaps: ["Technology stack details", "Revenue model", "Customer base size", "Regulatory approach", "Funding history"],
    },
    packet: {
      opening: "Thank you for speaking with us. We're particularly interested in learning about healthcare delivery in underserved Texas communities.",
      summaries: [{ title: "About Rio Grande Medical", text: "A San Antonio-based healthcare technology company developing telemedicine solutions for rural Texas communities." }],
      questions: ["What shapes your approach to building healthcare technology for the border region?", "What infrastructure challenges are unique to rural Texas telehealth?"],
      closing: "Your perspective on rural healthcare delivery will be incredibly valuable to our research.",
    },
    feedback: null,
  },

  "4": {
    sections: [
      { title: "Company Overview", confidence: "Confirmed", text: "Brazos Valley Brewing Co is a craft brewery located in Bryan, Texas, adjacent to the Texas A&M campus. Founded by Marcus Williams in 2019, the brewery has become a local staple, producing Texas-inspired craft beers with ingredients sourced from local Texas farms where possible." },
      { title: "Market Context", confidence: "Confirmed", text: "The Texas craft beer market has grown to over $6B annually, with 400+ independent breweries operating statewide. The Brazos Valley region, anchored by Bryan-College Station's university population, represents a growing craft beer market with strong consumer demand for locally-produced beverages." },
      { title: "Recent News & Developments", confidence: "Likely", text: "Brazos Valley Brewing recently expanded its taproom and began distributing to H-E-B locations in the Bryan-College Station area. The brewery has been mentioned in several Texas craft beer publications for their use of locally-sourced Texas hops and grains." },
      { title: "Key People", confidence: "Confirmed", text: "Marcus Williams (Owner/Head Brewer) has a background in food science from Texas A&M. He previously worked at several Texas craft breweries before opening his own. The team includes approximately 12 full-time employees." },
      { title: "Knowledge Gaps", confidence: "Uncertain", text: "Limited visibility into their financial performance, expansion plans beyond Bryan-College Station, supply chain specifics, and plans for potential partnerships with Texas A&M's food science program." },
    ],
    brief: {
      whatWeKnow: "Brazos Valley Brewing represents the intersection of local entrepreneurship, Texas agriculture, and university-town economics. Their proximity to A&M and focus on local sourcing suggest natural partnership opportunities.",
      questions: [
        { num: "01", cat: "Strategy", text: "When you decided to open a brewery in Bryan rather than Austin or other craft beer hubs, what made this market the right fit?", follow: "Has being next to a major university been an advantage or challenge?", selected: false },
        { num: "02", cat: "Ecosystem", text: "Walk me through your supply chain. Where do you source ingredients, and how important is the 'Texas-sourced' angle to your brand?", follow: "What would it take for Texas to develop a stronger local hops industry?", selected: false },
        { num: "03", cat: "Vision", text: "What's changing in Texas craft beer that most people haven't noticed yet?", follow: "Where does Brazos Valley Brewing fit in that future?", selected: false },
      ],
      gaps: ["Financial performance", "Expansion plans", "Supply chain details", "University partnership potential"],
    },
    packet: {
      opening: "Thank you for chatting with us. We love what you're building in Bryan and are curious to learn more about craft brewing in the Brazos Valley.",
      summaries: [
        { title: "About Brazos Valley Brewing", text: "A Bryan-based craft brewery producing Texas-inspired beers with locally sourced ingredients, founded by a Texas A&M food science graduate." },
        { title: "Your Market Position", text: "Part of Texas's $6B craft beer market, anchored in the university town of Bryan-College Station." },
      ],
      questions: ["Why Bryan over other Texas beer markets?", "How important is local sourcing to your brand and business model?", "What's changing in Texas craft beer?"],
      closing: "We're fans of what you're building and look forward to learning more.",
    },
    feedback: null,
  },

  "5": {
    sections: [
      { title: "Company Overview", confidence: "Likely", text: "AgriTech Solutions is a College Station-based agricultural technology company focused on precision farming tools and data analytics for Texas row crop operations. The company appears to leverage satellite imagery and IoT sensors to help farmers optimize irrigation, fertilization, and pest management." },
      { title: "Market Context", confidence: "Confirmed", text: "Precision agriculture is a $9B global market expected to double by 2030. Texas, with 127M acres of farmland and increasing water scarcity concerns, represents a critical market for precision farming technologies that can optimize resource usage." },
      { title: "Knowledge Gaps", confidence: "Uncertain", text: "Limited public information about their specific product offerings, customer base size, funding history, and competitive differentiation from established players like Climate Corp and Trimble." },
    ],
    brief: {
      whatWeKnow: "AgriTech Solutions operates in the precision agriculture space from College Station, suggesting strong ties to Texas A&M's agricultural research ecosystem.",
      questions: [
        { num: "01", cat: "Technology", text: "Help me understand what precision farming actually looks like on a Texas cotton or sorghum farm. What data points matter most?", follow: "How does water scarcity in Texas shape your product priorities?", selected: false },
        { num: "02", cat: "Partnership", text: "Being based in College Station, what's your relationship with Texas A&M's agricultural research programs?", follow: "How do academic research timelines align with startup speed?", selected: false },
      ],
      gaps: ["Product details", "Customer base", "Funding history", "Competitive differentiation"],
    },
    packet: {
      opening: "Thank you for speaking with us. Precision agriculture in Texas is a topic we're deeply interested in.",
      summaries: [{ title: "About AgriTech Solutions", text: "A College Station-based precision agriculture company using satellite imagery and IoT sensors for Texas row crop operations." }],
      questions: ["What does precision farming look like day-to-day on a Texas farm?", "How does being in College Station connect you to A&M's research ecosystem?"],
      closing: "Your perspective on the future of Texas agriculture will be extremely valuable.",
    },
    feedback: null,
  },
};

/* ─── Small Components ─── */

function CatTag({ cat }) {
  const colors = { Strategy: t.maroon, Partnership: t.amber, Operations: "#FF6B35", Workforce: t.green, Ecosystem: t.purple, Vision: t.blue, Technology: "#5856D6", Market: t.blue };
  const c = colors[cat] || t.dark3;
  return <span style={{ fontSize: 11, fontWeight: 600, fontFamily: f, padding: "2px 8px", borderRadius: t.radius.pill, color: c, background: c + "14", letterSpacing: 0.3 }}>{cat}</span>;
}

/* card wrapper */
const Card = ({ children, style }) => (
  <div style={{ background: t.surface, borderRadius: t.radius.lg, border: "1px solid rgba(0,0,0,0.06)", padding: "24px 28px", ...style }}>{children}</div>
);

/* ═══ PACKET TAB — editable, approvable ═══ */
function PacketTab({ interview: int, data: d }) {
  const [editing, setEditing] = useState(false);
  const [approved, setApproved] = useState(false);
  const [approvedBy, setApprovedBy] = useState(null);
  const [email, setEmail] = useState(int.contactEmail || "");
  const [editOpening, setEditOpening] = useState(d.packet.opening);
  const [editSummaries, setEditSummaries] = useState(d.packet.summaries.map(s => ({ ...s })));
  const [editQuestions, setEditQuestions] = useState([...d.packet.questions]);
  const [editClosing, setEditClosing] = useState(d.packet.closing);

  const { user } = useAuthFromContext();

  const handleApprove = () => {
    setApproved(true);
    setApprovedBy(user?.name || user?.email || "User");
    setEditing(false);
  };

  const updateSummary = (i, field, val) => {
    setEditSummaries(prev => prev.map((s, j) => j === i ? { ...s, [field]: val } : s));
  };

  const updateQuestion = (i, val) => {
    setEditQuestions(prev => prev.map((q, j) => j === i ? val : q));
  };

  const ta = { width: "100%", fontFamily: f, fontSize: 14, padding: "10px 14px", borderRadius: t.radius.md, border: "1.5px solid rgba(0,0,0,0.1)", background: t.bg, color: t.dark1, resize: "vertical", lineHeight: 1.6 };

  return (
    <div role="tabpanel" style={{ display: "flex", flexDirection: "column", gap: 16 }}>

      {/* Approved Banner */}
      {approved && (
        <div style={{ background: "rgba(52,199,89,0.06)", border: "1px solid rgba(52,199,89,0.2)", borderRadius: t.radius.lg, padding: "14px 20px", display: "flex", alignItems: "center", gap: 12, animation: "slideDown 0.3s ease" }}>
          <span style={{ fontSize: 18, color: t.green }}>✓</span>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: t.green, fontFamily: f }}>Packet Approved</div>
            <div style={{ fontSize: 12, color: t.dark3, fontFamily: f, marginTop: 1 }}>Approved by {approvedBy} · {new Date().toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</div>
          </div>
        </div>
      )}

      {/* Email + Share */}
      <Card style={{ padding: "16px 20px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 12 }}>
          <div style={{ flex: 1, minWidth: 200 }}>
            <label style={{ fontSize: 13, fontWeight: 600, color: t.dark2, fontFamily: f, display: "block", marginBottom: 6 }}>Interviewee Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Enter interviewee email" style={{ width: "100%", fontFamily: f, fontSize: 14, padding: "10px 14px", borderRadius: t.radius.md, border: "1.5px solid rgba(0,0,0,0.1)", background: t.bg, color: t.dark1 }} />
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <Button variant="secondary" size="sm">Copy Link</Button>
            <Button size="sm" disabled={!email || !approved}>✉ Send Packet</Button>
          </div>
        </div>
        {!approved && email && <p style={{ fontSize: 12, color: t.amber, fontFamily: f, marginTop: 8, fontWeight: 500 }}>Approve the packet below before sending.</p>}
      </Card>

      {/* Action Bar */}
      {!approved && (
        <div style={{ display: "flex", gap: 8 }}>
          <Button variant={editing ? "secondary" : "ghost"} size="sm" onClick={() => setEditing(!editing)}>
            {editing ? "Cancel Editing" : "✏ Edit Before Approving"}
          </Button>
          <button onClick={handleApprove} style={{
            fontFamily: f, fontSize: 14, fontWeight: 700, padding: "8px 18px",
            borderRadius: t.radius.md, cursor: "pointer", marginLeft: "auto",
            background: t.white, color: t.green, border: `1.5px solid ${t.green}`,
            transition: t.transition.fast, display: "inline-flex", alignItems: "center", gap: 6,
          }}
            onMouseEnter={e => { e.currentTarget.style.background = "rgba(52,199,89,0.06)"; }}
            onMouseLeave={e => { e.currentTarget.style.background = t.white; }}
          >
            ✓ Approve
          </button>
        </div>
      )}

      {/* Packet Preview / Edit */}
      <div style={{ background: t.surface, borderRadius: t.radius.xl, border: approved ? "2px solid rgba(52,199,89,0.3)" : "2px solid rgba(0,0,0,0.08)", overflow: "hidden", transition: t.transition.normal }}>
        {/* Maroon Header */}
        <div style={{ background: t.maroon, padding: "24px 32px", textAlign: "center" }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: "rgba(255,255,255,0.5)", fontFamily: f, letterSpacing: 2, marginBottom: 4 }}>TEXAS A&M UNIVERSITY</div>
          <div style={{ fontSize: 20, fontWeight: 700, color: t.white, fontFamily: f }}>Interview Preparation Packet</div>
          <div style={{ fontSize: 13, color: "rgba(255,255,255,0.6)", fontFamily: f, marginTop: 6 }}>Prepared for {int.contact} · {int.company}</div>
        </div>

        <div style={{ padding: "28px 32px" }}>
          {/* Opening */}
          {editing ? (
            <div style={{ marginBottom: 24 }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: t.dark3, fontFamily: f, marginBottom: 6, display: "block" }}>OPENING MESSAGE</label>
              <textarea value={editOpening} onChange={e => setEditOpening(e.target.value)} rows={4} style={ta} />
            </div>
          ) : (
            <div style={{ background: t.surfaceHover, borderRadius: t.radius.md, padding: "18px 22px", marginBottom: 24 }}>
              <p style={{ fontSize: 14, color: t.dark3, fontFamily: f, lineHeight: 1.65, margin: 0 }}>{editOpening}</p>
            </div>
          )}

          {/* Summary Sections */}
          {editSummaries.map((sec, i) => (
            <div key={i} style={{ marginBottom: 16, paddingBottom: 16, borderBottom: i < editSummaries.length - 1 ? "1px solid rgba(0,0,0,0.06)" : "none" }}>
              {editing ? (
                <>
                  <input value={sec.title} onChange={e => updateSummary(i, "title", e.target.value)} style={{ ...ta, fontWeight: 700, fontSize: 15, marginBottom: 8, background: "transparent", border: "1.5px solid rgba(0,0,0,0.08)" }} />
                  <textarea value={sec.text} onChange={e => updateSummary(i, "text", e.target.value)} rows={3} style={ta} />
                </>
              ) : (
                <>
                  <h4 style={{ fontSize: 15, fontWeight: 700, color: t.dark1, fontFamily: f, margin: "0 0 8px" }}>{sec.title}</h4>
                  <p style={{ fontSize: 14, color: t.dark3, fontFamily: f, lineHeight: 1.65, margin: 0 }}>{sec.text}</p>
                </>
              )}
            </div>
          ))}

          {/* Correction Prompt */}
          <div style={{ background: "rgba(255,159,10,0.04)", border: "1px solid rgba(255,159,10,0.15)", borderRadius: t.radius.md, padding: "14px 18px", margin: "20px 0" }}>
            <p style={{ fontSize: 13, fontWeight: 600, color: t.amber, fontFamily: f, margin: 0 }}>✏ Did we get anything wrong? Let us know — it helps us prepare a better conversation.</p>
          </div>

          {/* Questions */}
          <div style={{ marginTop: 20 }}>
            <h4 style={{ fontSize: 16, fontWeight: 700, color: t.dark1, fontFamily: f, margin: "0 0 4px" }}>Questions We're Considering</h4>
            <p style={{ fontSize: 13, color: t.dark3, fontFamily: f, margin: "0 0 14px" }}>Select 2-3 that interest you most.</p>
            {editQuestions.map((q, i) => (
              <div key={i} style={{ display: "flex", gap: 14, alignItems: "flex-start", padding: "14px 16px", borderRadius: t.radius.md, border: "1px solid rgba(0,0,0,0.06)", marginBottom: 8 }}>
                <div style={{ width: 22, height: 22, borderRadius: 6, border: "2px solid rgba(0,0,0,0.12)", flexShrink: 0, marginTop: 1 }} />
                {editing ? (
                  <textarea value={q} onChange={e => updateQuestion(i, e.target.value)} rows={2} style={{ ...ta, flex: 1 }} />
                ) : (
                  <p style={{ fontSize: 14, color: t.dark2, fontFamily: f, lineHeight: 1.5, margin: 0 }}>{q}</p>
                )}
              </div>
            ))}
          </div>

          {/* Closing */}
          {editing ? (
            <div style={{ marginTop: 20 }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: t.dark3, fontFamily: f, marginBottom: 6, display: "block" }}>CLOSING MESSAGE</label>
              <textarea value={editClosing} onChange={e => setEditClosing(e.target.value)} rows={2} style={ta} />
            </div>
          ) : (
            <p style={{ fontSize: 13, color: t.dark3, fontFamily: f, lineHeight: 1.6, marginTop: 24, fontStyle: "italic" }}>{editClosing}</p>
          )}
        </div>
      </div>
    </div>
  );
}

/* helper to access auth inside PacketTab */
function useAuthFromContext() {
  return useAuth();
}

/* ═══ GENERATE PROFILE FROM INTERVIEW DATA ═══ 
   When no preset data exists, build a realistic profile from form fields */
function generateProfileFromInterview(int) {
  const loc = int.location || "Texas";
  const ind = int.industry || "the industry";
  const contact = int.contact || "the team";
  const title = int.title || "";
  const company = int.company;
  const qs = int.questions || 6;

  return {
    sections: [
      {
        title: "Company Overview",
        text: `${company} is a ${loc}-based company operating in the ${ind} sector. ${title ? `Our primary contact is ${contact}, ${title}.` : `Our primary contact is ${contact}.`} The company has been identified as a relevant player in the Texas ${ind.toLowerCase()} landscape and was selected for this interview to better understand their operations, strategy, and role within the regional ecosystem.`,
      },
      {
        title: "Market Context",
        text: `The ${ind.toLowerCase()} sector in Texas continues to evolve with significant activity across the state. ${company} operates within this competitive landscape, where both established players and emerging companies are vying for market share. Understanding their specific positioning and competitive advantages will be a key focus of this interview.`,
      },
      {
        title: "Recent News & Developments",
        text: `Our AI research identified ${company} as an active participant in the ${loc} ${ind.toLowerCase()} ecosystem. Further details about recent developments, partnerships, and strategic initiatives will be explored during the interview itself — this is one of the key areas where direct conversation will be most valuable.`,
      },
      {
        title: "Key People",
        text: `${contact}${title ? ` (${title})` : ""} is our primary point of contact at ${company}. Additional leadership team details and organizational structure will be explored during the conversation. Understanding the team's background and expertise will help contextualize the company's strategic direction.`,
      },
      {
        title: "Texas Context",
        text: `Based in ${loc}, ${company} is part of the broader Texas ${ind.toLowerCase()} ecosystem. Their geographic positioning provides access to regional markets, talent pools, and institutional partnerships including potential connections with Texas A&M University's research and extension networks.`,
      },
      {
        title: "Knowledge Gaps",
        text: `As this is a newly generated profile, there are several areas where our automated research has limited visibility. These include: the company's specific competitive advantages, detailed financial performance, technology stack and innovation pipeline, workforce composition and growth trajectory, and the nature of any existing university or institutional partnerships. These gaps represent valuable areas for interview exploration.`,
      },
    ],
    brief: {
      whatWeKnow: `${company} is a ${loc}-based organization in the ${ind.toLowerCase()} space. Our initial research identified them as a relevant player for our Texas business ecosystem study. ${contact}${title ? `, ${title},` : ""} has agreed to speak with us. The interview will focus on understanding their operations, market positioning, and connections within the Texas economic landscape.`,
      questions: [
        { num: "01", cat: "Strategy", text: `Tell us about ${company}'s founding story. What problem were you trying to solve, and how has that mission evolved?`, follow: "What's the biggest strategic shift you've made in the last two years?", selected: false },
        { num: "02", cat: "Market", text: `How would you describe ${company}'s position in the ${loc} ${ind.toLowerCase()} market? Who do you see as your closest peers or competitors?`, follow: "What differentiates you from those competitors in the eyes of your customers?", selected: false },
        { num: "03", cat: "Challenges", text: `What are the biggest challenges facing ${company} right now, and how are you addressing them?`, follow: "Which of those challenges is most unique to operating in Texas specifically?", selected: false },
        { num: "04", cat: "Ecosystem", text: `Walk me through the ecosystem of relationships that makes ${company}'s business work. Who are the key partners, suppliers, or institutions you rely on?`, follow: "How have those relationships evolved over time?", selected: false },
        { num: "05", cat: "Vision", text: `Where do you see ${company} in three to five years? What would success look like?`, follow: "What needs to go right for that vision to become reality?", selected: false },
        ...(qs > 5 ? [{ num: "06", cat: "Technology", text: `How is technology changing the way ${company} operates? Are there specific innovations or tools that have been transformative?`, follow: "What technology investments are you most excited about going forward?", selected: false }] : []),
        ...(qs > 6 ? [{ num: "07", cat: "Workforce", text: `Tell me about your team. What does talent look like at ${company}, and how do you find and retain the right people in ${loc}?`, follow: "Do you have any connections with Texas universities for talent or research?", selected: false }] : []),
        ...(qs > 7 ? [{ num: "08", cat: "Partnership", text: `Are there partnerships — with universities, government, or other companies — that have been particularly valuable for ${company}?`, follow: "What would an ideal partnership with Texas A&M look like?", selected: false }] : []),
      ].slice(0, qs),
      gaps: [
        "Detailed competitive positioning and market share",
        "Financial performance and growth trajectory",
        "Technology stack and innovation pipeline",
        "Workforce composition and hiring plans",
        "Existing institutional or university partnerships",
      ],
    },
    packet: {
      opening: `Thank you for taking the time to speak with us at Texas A&M University. As part of our ongoing research into the Texas business ecosystem, we've been studying companies like ${company} that are shaping the state's economic future. We used AI to compile some preliminary research, but we know it's imperfect — your expertise matters far more than any algorithm.`,
      summaries: [
        { title: `About ${company}`, text: `From what we found, ${company} is a ${loc}-based organization operating in the ${ind.toLowerCase()} sector. We're interested in learning more about your founding story, current operations, and strategic direction.` },
        { title: "Your Market Position", text: `Our research identified ${company} as a relevant player in the Texas ${ind.toLowerCase()} landscape. We'd love to understand how you see your own positioning and what sets you apart from others in the space.` },
        { title: "Texas Connections", text: `We're particularly interested in how ${company} fits into the broader Texas economic ecosystem — your relationships with other companies, institutions, and communities in the region.` },
      ],
      questions: [
        `We'd love to hear the founding story behind ${company}. What problem were you originally trying to solve?`,
        `How would you describe your position in the ${loc} ${ind.toLowerCase()} market?`,
        `What are the biggest challenges and opportunities you see right now?`,
        `Who are the key relationships that make your business work?`,
        `Where do you see ${company} in three to five years?`,
      ],
      closing: `There are no wrong answers here — even a quick note about what we got right or wrong helps us prepare a much better conversation. We look forward to speaking with you soon.`,
    },
    feedback: null,
  };
}

/* ═══════════════════════════════════════════════
   MAIN DETAIL PAGE
   ═══════════════════════════════════════════════ */
export default function InterviewDetailPage({ interviews }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tab, setTab] = useState("profile");

  // Always reset to Company Profile when switching interviews
  useEffect(() => {
    setTab("profile");
  }, [id]);

  const int = interviews.find((i) => i.id === id);
  if (!int) return <div style={{ padding: 60, textAlign: "center" }}><p style={{ fontSize: 15, color: t.dark3, fontFamily: f }}>Interview not found.</p><Button variant="secondary" onClick={() => navigate("/")}>Back to Dashboard</Button></div>;

  // Use preset data if available, otherwise generate from interview info
  const d = DATA[id] || generateProfileFromInterview(int);

  const hasFeedback = d.feedback !== null;

  const tabs = [
    { key: "profile", label: "Company Profile" },
    { key: "brief",   label: "Interviewer Brief" },
    { key: "packet",  label: "Interviewee Packet" },
    ...(hasFeedback ? [{ key: "feedback", label: "Feedback" }] : []),
    { key: "notes",   label: "Notes" },
  ];

  return (
    <section aria-labelledby="detail-heading" className="animate-fadeIn">

      {/* ── Back ── */}
      <nav aria-label="Breadcrumb">
        <button onClick={() => navigate("/")} style={{ fontFamily: f, fontSize: 14, color: t.dark3, background: "none", border: "none", cursor: "pointer", marginBottom: 16, padding: 0 }}>
          ‹ Back
        </button>
      </nav>

      {/* ── Header ── */}
      <div style={{ marginBottom: 6 }}>
        <h1 id="detail-heading" style={{ fontSize: 28, fontWeight: 800, color: t.dark1, fontFamily: f, margin: 0, letterSpacing: -0.5 }}>{int.company}</h1>
      </div>
      <p style={{ fontSize: 14, color: t.dark3, fontFamily: f, marginBottom: 24 }}>
        {int.location} · {int.contact}{int.title ? `, ${int.title}` : ""} · {int.date}
      </p>

      {/* ── Tabs ── */}
      <div role="tablist" aria-label="Interview sections" style={{ display: "flex", borderBottom: "1px solid rgba(0,0,0,0.08)", marginBottom: 28, gap: 0, overflowX: "auto" }}>
        {tabs.map(tb => (
          <button key={tb.key} role="tab" aria-selected={tab === tb.key} onClick={() => setTab(tb.key)}
            style={{
              fontFamily: f, fontSize: 14, fontWeight: 600, padding: "12px 20px", whiteSpace: "nowrap",
              background: "none", border: "none", cursor: "pointer",
              color: tab === tb.key ? t.dark1 : t.dark3,
              borderBottom: tab === tb.key ? `2.5px solid ${t.maroon}` : "2.5px solid transparent",
              transition: t.transition.fast,
            }}
          >{tb.label}</button>
        ))}
      </div>

      {/* ══════════════════════════════════
          TAB: COMPANY PROFILE
         ══════════════════════════════════ */}
      {tab === "profile" && (
        <div role="tabpanel" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {d.sections.map((sec, i) => (
            <Card key={i}>
              <div style={{ marginBottom: 14 }}>
                <h3 style={{ fontSize: 16, fontWeight: 700, color: t.dark1, fontFamily: f, margin: 0 }}>{sec.title}</h3>
              </div>
              <p style={{ fontSize: 14, color: t.dark3, fontFamily: f, lineHeight: 1.7, margin: 0 }}>{sec.text}</p>
              {sec.correction && (
                <div style={{ marginTop: 16, padding: "14px 18px", borderRadius: t.radius.md, background: "rgba(52,199,89,0.04)", border: "1px solid rgba(52,199,89,0.12)" }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: t.green, fontFamily: f, marginBottom: 6 }}>Interviewee Correction</div>
                  <p style={{ fontSize: 13, color: t.dark2, fontFamily: f, lineHeight: 1.6, margin: 0, fontStyle: "italic" }}>"{sec.correction}"</p>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* ══════════════════════════════════
          TAB: INTERVIEWER BRIEF
         ══════════════════════════════════ */}
      {tab === "brief" && (
        <div role="tabpanel" style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {/* What We Know */}
          <Card>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: t.maroon, fontFamily: f, margin: "0 0 12px" }}>What We Think We Know</h3>
            <p style={{ fontSize: 14, color: t.dark3, fontFamily: f, lineHeight: 1.7, margin: 0 }}>{d.brief.whatWeKnow}</p>
          </Card>

          {/* Questions */}
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: t.maroon, fontFamily: f, margin: "0 0 14px" }}>Interview Questions</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {d.brief.questions.map((q, i) => (
                <div key={i} style={{
                  background: q.selected ? "rgba(52,199,89,0.03)" : t.surface,
                  borderRadius: t.radius.lg,
                  border: q.selected ? "1.5px solid rgba(52,199,89,0.3)" : "1px solid rgba(0,0,0,0.06)",
                  padding: "18px 22px",
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: t.gray1, fontFamily: t.fontMono }}>{q.num}</span>
                    <CatTag cat={q.cat} />
                    {q.selected && <span style={{ fontSize: 11, fontWeight: 700, color: t.green, fontFamily: f }}>★ Interviewee interested</span>}
                  </div>
                  <p style={{ fontSize: 14, fontWeight: 600, color: t.dark1, fontFamily: f, lineHeight: 1.55, margin: "0 0 8px" }}>{q.text}</p>
                  <div style={{ paddingLeft: 12, borderLeft: "2px solid rgba(0,0,0,0.06)" }}>
                    <p style={{ fontSize: 13, color: t.dark3, fontFamily: f, lineHeight: 1.5, margin: 0 }}>↳ {q.follow}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Knowledge Gaps */}
          {d.brief.gaps && d.brief.gaps.length > 0 && (
            <div style={{ background: "rgba(255,59,48,0.03)", borderRadius: t.radius.lg, border: "1px solid rgba(255,59,48,0.1)", padding: "20px 24px" }}>
              <h3 style={{ fontSize: 14, fontWeight: 700, color: t.red, fontFamily: f, margin: "0 0 10px" }}>Knowledge Gaps to Explore</h3>
              {d.brief.gaps.map((g, i) => (
                <p key={i} style={{ fontSize: 13, color: t.dark3, fontFamily: f, lineHeight: 1.55, margin: "4px 0", paddingLeft: 12, borderLeft: "2px solid rgba(255,59,48,0.15)" }}>{g}</p>
              ))}
            </div>
          )}

          {/* Actions */}
          <div style={{ display: "flex", gap: 8 }}>
            <Button variant="secondary" size="sm">⬇ Download PDF</Button>
            <Button variant="secondary" size="sm">◫ Copy to Clipboard</Button>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════
          TAB: INTERVIEWEE PACKET
         ══════════════════════════════════ */}
      {tab === "packet" && (
        <PacketTab interview={int} data={d} />
      )}

      {/* ══════════════════════════════════
          TAB: FEEDBACK
         ══════════════════════════════════ */}
      {tab === "feedback" && d.feedback && (
        <div role="tabpanel" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Timeline */}
          <Card>
            <div style={{ fontSize: 11, fontWeight: 700, color: t.dark3, fontFamily: f, letterSpacing: 1.2, marginBottom: 16 }}>TIMELINE</div>
            {d.feedback.timeline.map((ev, i) => (
              <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 14, marginBottom: i < d.feedback.timeline.length - 1 ? 14 : 0 }}>
                <div style={{ width: 10, height: 10, borderRadius: 5, background: ev.color, marginTop: 5, flexShrink: 0 }} />
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: t.dark1, fontFamily: f }}>{ev.event}</div>
                  <div style={{ fontSize: 12, color: t.dark3, fontFamily: f, marginTop: 1 }}>{ev.date}</div>
                </div>
              </div>
            ))}
          </Card>

          {/* Corrections shown already in Profile tab — link there */}
          <Card>
            <div style={{ fontSize: 11, fontWeight: 700, color: t.dark3, fontFamily: f, letterSpacing: 1.2, marginBottom: 12 }}>CORRECTIONS SUBMITTED</div>
            <p style={{ fontSize: 14, color: t.dark3, fontFamily: f, lineHeight: 1.6, margin: "0 0 12px" }}>
              The interviewee corrected 3 sections. View them in the <button onClick={() => setTab("profile")} style={{ background: "none", border: "none", color: t.maroon, fontWeight: 700, cursor: "pointer", fontFamily: f, fontSize: 14, textDecoration: "underline", textUnderlineOffset: 2, padding: 0 }}>Company Profile</button> tab.
            </p>
          </Card>

          {/* Selected Questions */}
          <Card>
            <div style={{ fontSize: 11, fontWeight: 700, color: t.dark3, fontFamily: f, letterSpacing: 1.2, marginBottom: 16 }}>QUESTIONS SELECTED BY INTERVIEWEE</div>
            {d.feedback.selectedQs.map((qi) => {
              const q = d.packet.questions[qi];
              return q ? (
                <div key={qi} style={{ padding: "12px 16px", borderRadius: t.radius.md, background: "rgba(52,199,89,0.04)", marginBottom: 8, display: "flex", gap: 10, alignItems: "flex-start" }}>
                  <span aria-hidden="true" style={{ color: t.green, fontSize: 14, marginTop: 1 }}>★</span>
                  <p style={{ fontSize: 14, color: t.dark1, fontFamily: f, lineHeight: 1.5, margin: 0 }}>{q}</p>
                </div>
              ) : null;
            })}
          </Card>

          {/* Additional Context */}
          {d.feedback.extra && (
            <Card>
              <div style={{ fontSize: 11, fontWeight: 700, color: t.dark3, fontFamily: f, letterSpacing: 1.2, marginBottom: 12 }}>ADDITIONAL CONTEXT FROM INTERVIEWEE</div>
              <p style={{ fontSize: 14, color: t.dark2, fontFamily: f, lineHeight: 1.65, margin: 0, fontStyle: "italic" }}>"{d.feedback.extra}"</p>
            </Card>
          )}

          <Button>✦ Incorporate Feedback & Update Brief</Button>
        </div>
      )}

      {/* ══════════════════════════════════
          TAB: NOTES
         ══════════════════════════════════ */}
      {tab === "notes" && (
        <div role="tabpanel">
          <Card>
            <div style={{ fontSize: 11, fontWeight: 700, color: t.dark3, fontFamily: f, letterSpacing: 1.2, marginBottom: 16 }}>INTERVIEW NOTES</div>
            <textarea
              placeholder="Add your notes during or after the interview..."
              aria-label="Interview notes"
              style={{
                width: "100%", minHeight: 200, fontFamily: f, fontSize: 14,
                padding: "14px 16px", borderRadius: t.radius.md,
                border: "1.5px solid rgba(0,0,0,0.1)", background: t.bg,
                color: t.dark1, resize: "vertical", lineHeight: 1.6,
              }}
            />
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 14 }}>
              {["Key Insight", "Follow-Up Needed", "Market Intel", "Contact Info", "Opportunity"].map((tag) => (
                <button key={tag} style={{
                  fontFamily: f, fontSize: 12, fontWeight: 500, padding: "4px 12px",
                  borderRadius: t.radius.pill, cursor: "pointer",
                  border: "1px solid rgba(0,0,0,0.1)", background: "transparent", color: t.dark3,
                  transition: t.transition.fast,
                }}>+ {tag}</button>
              ))}
            </div>
            <div style={{ marginTop: 20, textAlign: "right" }}>
              <Button size="sm">Save Notes</Button>
            </div>
          </Card>
        </div>
      )}
    </section>
  );
}
