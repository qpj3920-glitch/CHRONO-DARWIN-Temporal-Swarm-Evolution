import LiveRun from "@/components/LiveRun";
import PlaytestForm from "@/components/PlaytestForm";
import SpliceMatrix from "@/components/SpliceMatrix";
import Telemetry from "@/components/Telemetry";
import { ArrowDown, ArrowRight, BrandMark, CheckIcon, LockIcon } from "@/components/Icons";

const PHASES = [
  {
    index: "01",
    stage: "Morphology",
    title: "Splice the chassis.",
    body: "Graft genes into one runner. Every trait adds mass, power draw and neural load — and every gram changes how the swarm fails.",
    meta: "128 genes · 06 classes",
  },
  {
    index: "02",
    stage: "Evolution",
    title: "Release the swarm.",
    body: "Neural genomes steer 64 runners through gates, pressure plates and sentinels. Fitness is earned in the arena, not authored in a menu.",
    meta: "64 runners · 12s epochs",
  },
  {
    index: "03",
    stage: "Locking",
    title: "Freeze what worked.",
    body: "Lock the run that cleared the beacon and it becomes a causal ghost: a replayable branch every later generation must trail.",
    meta: "05 lockable layers",
  },
  {
    index: "04",
    stage: "Stacking",
    title: "Edit across generations.",
    body: "New runners inherit the locked field. Splice again, re-witness the arena, then test whether the fix survives its own past.",
    meta: "gen-01 → gen-05",
  },
  {
    index: "05",
    stage: "Paradox",
    title: "Respect the butterfly.",
    body: "Collide with a ghost and the branch severs. Your edits can erase the ancestor that saved you, and the loop charges you for it.",
    meta: "−500 fitness / desync",
  },
];

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <header className="site-header">
        <div className="container site-header__inner">
          <a className="brand" href="#top" aria-label="CHRONO-DARWIN, back to top">
            <BrandMark size={24} className="brand__mark" />
            <span className="brand__name">
              <span>CHRONO</span>
              <span className="brand__slash">//</span>
              <span>DARWIN</span>
            </span>
          </a>

          <nav className="site-nav" aria-label="Primary">
            <a href="#mechanics">Mechanics</a>
            <a href="#splice">Splice matrix</a>
            <a href="#telemetry">Telemetry</a>
            <a href="#access">Access</a>
          </nav>

          <div className="header-build">
            <span className="live-dot" />
            <span className="micro">Build 0.9.4</span>
          </div>

          <div className="site-header__cta">
            <a className="btn btn--primary btn--sm" href="#access">
              <span className="btn__long">Playtest access</span>
              <span className="btn__short">Playtest</span>
              <ArrowRight size={13} />
            </a>
          </div>
        </div>
      </header>

      <main id="main">
        <section className="hero" id="top">
          <div className="container hero__inner">
            <div className="hero__copy">
              <p className="eyebrow hero__eyebrow">
                <span className="live-dot" />
                Build 0.9.4 — Loop active
              </p>

              <h1>
                <span>Every</span>
                <span>extinction</span>
                <span>
                  is a <span className="accent-word">variable.</span>
                </span>
              </h1>

              <p className="hero__lede">
                A tactical evolution roguelike. Rewind a dying biosphere, splice traits across forty million years, and
                ship a species that survives your own edits.
              </p>

              <div className="hero__ctas">
                <a className="btn btn--primary" href="#access">
                  Request playtest access
                  <ArrowRight size={14} />
                </a>
                <a className="btn btn--ghost" href="#run">
                  Open the loop console
                  <ArrowDown size={14} />
                </a>
              </div>

              <dl className="hero__specs">
                <div className="hero__spec">
                  <dt>40M</dt>
                  <dd>Years per run</dd>
                </div>
                <div className="hero__spec">
                  <dt>128</dt>
                  <dd>Splice genes</dd>
                </div>
                <div className="hero__spec">
                  <dt>64</dt>
                  <dd>Runners / gen</dd>
                </div>
                <div className="hero__spec">
                  <dt>05</dt>
                  <dd>Lockable layers</dd>
                </div>
              </dl>
            </div>

            <div className="hero__console" id="run">
              <LiveRun />
              <div className="hero__console-note">
                <span>Simulated preview // deterministic demo</span>
                <span>1× / 4× / 16× time dilation</span>
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="mechanics">
          <div className="container">
            <header className="section-head">
              <div>
                <p className="section-head__kicker">01 // Loop mechanics</p>
                <h2 className="section-title">Five layers between you and a working species.</h2>
              </div>
              <p className="section-sub">
                Each run is a twelve-second loop. Assemble, evolve, lock, stack — then live with the paradox you
                introduced. The arena never resets the ghost of what you already approved.
              </p>
            </header>

            <ol className="phases">
              {PHASES.map((phase) => (
                <li className="phase" key={phase.index}>
                  <div className="phase__num">
                    <span>Layer {phase.index}</span>
                    <span>{phase.stage}</span>
                  </div>
                  <h3 className="phase__title">{phase.title}</h3>
                  <p className="phase__body">{phase.body}</p>
                  <p className="phase__meta">{phase.meta}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="interlude" aria-label="Design principle">
          <div className="container">
            <blockquote>
              <p className="interlude__mark">Architect&apos;s log // slice 012</p>
              <p>
                You don&apos;t control the creature.
                <br />
                You control the <em>selection pressure.</em>
              </p>
              <footer>
                <span className="chip chip--live">
                  <span className="live-dot" style={{ width: 4, height: 4 }} />
                  Causal field active
                </span>
                <span className="chip">40M years, no save scumming</span>
                <span className="chip">Run 0.9.4 / basin 04</span>
              </footer>
            </blockquote>
          </div>
        </section>

        <section className="section" id="splice">
          <div className="container">
            <header className="section-head">
              <div>
                <p className="section-head__kicker">02 // Splice matrix</p>
                <h2 className="section-title">Each trait costs mass, power and neurons.</h2>
              </div>
              <p className="section-sub">
                128 genes across six classes. Graft them into a morphology and watch the growth budget close — the
                genes that win the arena are rarely the ones that fit the chassis.
              </p>
            </header>
            <SpliceMatrix />
          </div>
        </section>

        <section className="section" id="telemetry">
          <div className="container">
            <header className="section-head">
              <div>
                <p className="section-head__kicker">03 // Run telemetry</p>
                <h2 className="section-title">Fitness compounds. So does the wreckage.</h2>
              </div>
              <p className="section-sub">
                A 25-generation review run, from first gait to a 942-fitness lineage. Scrub the curve; every collapse
                in the log has a physical cause and a place in the causal field.
              </p>
            </header>
            <Telemetry />
          </div>
        </section>

        <section className="section access" id="access">
          <div className="container">
            <header className="section-head">
              <div>
                <p className="section-head__kicker">04 // Playtest access</p>
                <h2 className="section-title">Ship a species that survives your edits.</h2>
              </div>
              <p className="section-sub">
                Wave 04 is a closed test: five baselines, weekly mutation resets, and a survey that actually changes
                the next build. Bring a morphology you trust. We&apos;ll take care of the extinction.
              </p>
            </header>

            <div className="access-grid">
              <div className="access-copy">
                <p className="access-lead">
                  Requests are batched by platform. Every operator gets one build key, one arena preset and a direct
                  line into the balance notes.
                </p>

                <dl className="access-list">
                  <div>
                    <dt>Wave</dt>
                    <dd>04 / Q1 2026</dd>
                  </div>
                  <div>
                    <dt>Seats</dt>
                    <dd>500 operators</dd>
                  </div>
                  <div>
                    <dt>Format</dt>
                    <dd>Remote / NDA optional</dd>
                  </div>
                  <div>
                    <dt>Builds</dt>
                    <dd>Windows · Steam Deck · Mac</dd>
                  </div>
                </dl>

                <div className="build-card">
                  <p className="build-card__head">
                    <span className="live-dot" />
                    Build 0.9.4 // Calibration
                  </p>
                  <ul>
                    <li>
                      <CheckIcon size={12} />
                      Five lockable generations per run
                    </li>
                    <li>
                      <CheckIcon size={12} />
                      128 genes, six splice classes
                    </li>
                    <li>
                      <CheckIcon size={12} />
                      Deterministic 60 Hz physics
                    </li>
                    <li>
                      <LockIcon size={12} />
                      No cloud saves — the loop is the save
                    </li>
                  </ul>
                </div>
              </div>

              <PlaytestForm />
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container">
          <div className="site-footer__top">
            <div>
              <a className="brand" href="#top" aria-label="CHRONO-DARWIN, back to top">
                <BrandMark size={22} />
                <span className="brand__name">
                  <span>CHRONO</span>
                  <span className="brand__slash">//</span>
                  <span>DARWIN</span>
                </span>
              </a>
              <p className="site-footer__copy">
                Temporal Swarm Evolution. A tactical evolution roguelike from Void Biome Studio. Simulated telemetry
                shown throughout; build 0.9.4 is a closed calibration branch.
              </p>
            </div>

            <nav className="site-footer__links" aria-label="Footer">
              <a href="#mechanics">Mechanics</a>
              <a href="#splice">Splice matrix</a>
              <a href="#telemetry">Telemetry</a>
              <a href="#access">Playtest access</a>
              <a href="#top">Back to top ↑</a>
            </nav>
          </div>

          <div className="site-footer__bottom">
            <span>© 2026 Void Biome Studio. All timelines reserved.</span>
            <span className="site-footer__status">
              <i />
              Build 0.9.4 / causal field stable
            </span>
          </div>
        </div>
      </footer>
    </>
  );
}
