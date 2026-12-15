import { useEffect, useMemo, useState } from "react"
import {
  demoEvents,
  demoJobs,
  demoTalent,
  demoTeams,
  readPersistentData,
  type ActivityKind,
  type ActivityRecord,
  type ApplicationRecord,
  type ApplicationStatus,
  type Job,
  type PersistentData,
  type RaceEvent,
  type TalentProfile,
  type Team,
} from "./platform-data"

type IconName = "arrow" | "bookmark" | "briefcase" | "calendar" | "chart" | "check" | "chevron" | "clock" | "location" | "moon" | "plus" | "search" | "sliders" | "sun" | "team" | "travel" | "user" | "x"

type IconProps = {
  name: IconName
  size?: number
}

const filters: Record<string, string[]> = {
  Category: ["Vehicle Dynamics", "Race Ops", "Telemetry / Data"],
  Series: ["GT3", "WEC", "Formula"],
  Location: ["Trackside", "Base"],
  Contract: ["Full-time", "Permanent", "Season", "Contract", "Internship"],
}

const applicationStatuses: ApplicationStatus[] = [
  "Applied",
  "Team review",
  "Interview",
  "Offer",
  "Declined",
]

const activityWindows = ["7 days", "30 days", "Season"] as const

const paddockImage =
  "https://images.unsplash.com/photo-1784619588743-eee1323bf6b1?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&q=85&w=1600"

let lastLocalId = 0

function nextLocalId() {
  lastLocalId = Math.max(Date.now(), lastLocalId + 1)
  return lastLocalId
}

function formatDate(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
}

function Icon({ name, size = 18 }: IconProps) {
  const paths: Record<IconName, React.ReactNode> = {
    arrow: <path d="M5 12h14m-5-5 5 5-5 5" />,
    bookmark: <path d="M6 4.5h12v15l-6-3.5-6 3.5z" />,
    briefcase: (
      <>
        <rect x="3" y="7" width="18" height="12" rx="2" />
        <path d="M8 7V5h8v2M3 12h18" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M7 3v4m10-4v4M3 10h18" />
      </>
    ),
    chart: <path d="M4 19V9m5 10V5m6 14v-7m5 7V3M2 19h20" />,
    check: <path d="m5 12 4 4L19 6" />,
    chevron: <path d="m8 10 4 4 4-4" />,
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    location: (
      <>
        <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    moon: <path d="M20 15.5A8 8 0 0 1 8.5 4 8 8 0 1 0 20 15.5Z" />,
    plus: <path d="M12 5v14M5 12h14" />,
    search: (
      <>
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="m16 16 4 4" />
      </>
    ),
    sliders: <path d="M4 7h10m4 0h2M4 17h2m4 0h10M14 4v6M6 14v6" />,
    sun: (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </>
    ),
    team: (
      <>
        <circle cx="9" cy="8" r="3" />
        <circle cx="17" cy="9" r="2" />
        <path d="M3 20c0-4 2.5-6 6-6s6 2 6 6m0-5c3 0 5 1.7 5 5" />
      </>
    ),
    travel: <path d="m3 15 8-3V5l2-2 1 1v7l6-2 1 1-7 5v5l-2 1-1-5-5 2z" />,
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21c0-5 3-7 8-7s8 2 8 7" />
      </>
    ),
    x: <path d="m6 6 12 12M18 6 6 18" />,
  }

  return (
    <svg
      aria-hidden="true"
      fill="none"
      height={size}
      viewBox="0 0 24 24"
      width={size}
    >
      <g
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      >
        {paths[name]}
      </g>
    </svg>
  )
}

function Button({
  children,
  className = "",
  type = "button",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button {...props} className={className} type={type}>
      {children}
    </button>
  )
}

function SectionHeading({
  eyebrow,
  title,
  copy,
}: {
  eyebrow: string
  title: string
  copy: string
}) {
  return (
    <div className="workspace-heading">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
      </div>
      <p>{copy}</p>
    </div>
  )
}

function OverviewView({
  onNavigate,
  onOpenRole,
  roleCount,
  savedCount,
  applicationCount,
  briefingSaved,
  onToggleBriefing,
  roles,
  onOpenSaved,
  onOpenApplications,
}: {
  onNavigate: (page: string) => void
  onOpenRole: (job: Job) => void
  roleCount: number
  savedCount: number
  applicationCount: number
  briefingSaved: boolean
  onToggleBriefing: () => void
  roles: Job[]
  onOpenSaved: () => void
  onOpenApplications: () => void
}) {
  return (
    <section className="overview-page page-enter">
      <div className="event-ribbon">
        <div className="event-ribbon-label">
          <i />
          Sample calendar · 2027
        </div>
        <strong>Nürburgring · sample GT World Challenge plan</strong>
        <span>19–21 March 2027</span>
        <span>11 example roles</span>
        <Button onClick={() => onNavigate("Race Calendar")}>
          Event details
          <Icon name="arrow" size={14} />
        </Button>
      </div>

      <div className="overview-hero">
        <div className="overview-copy">
          <span className="eyebrow">Illustrative listings / 2027 season</span>
          <h1>The paddock is hiring.</h1>
          <p>
            Explore sample technical roles, keep track of your career activity
            and plan your next move around an illustrative race calendar.
          </p>
          <div className="overview-actions">
            <Button
              className="primary-button"
              onClick={() => onNavigate("Find Roles")}
            >
              Explore {roleCount} sample roles
              <Icon name="arrow" size={16} />
            </Button>
            <Button
              className="secondary-button"
              onClick={() => onNavigate("Talent")}
            >
              Open talent network
            </Button>
          </div>
          <div className="overview-signal">
            <Button className="overview-metric" onClick={onOpenSaved}>
              <strong>{savedCount}</strong>
              <span>Saved roles</span>
            </Button>
            <Button className="overview-metric" onClick={onOpenApplications}>
              <strong>{applicationCount}</strong>
              <span>Applications</span>
            </Button>
            <Button
              className="overview-metric"
              onClick={() => onNavigate("Telemetry/Data")}
            >
              <strong>Local</strong>
              <span>Demo workspace</span>
            </Button>
          </div>
        </div>
        <figure className="overview-image">
          <img
            alt="Race engineers working around a competition car in a pit garage"
            src={paddockImage}
          />
          <figcaption>
            <span>Trackside operations</span>
            <strong>Engineering roles now open</strong>
            <small>Photo: Bharat Vishawakarama / Unsplash</small>
          </figcaption>
        </figure>
      </div>

      <div className="overview-grid">
        <div className="overview-main">
          <div className="section-title-row">
            <div>
              <span>Priority matches</span>
              <h2>Roles selected for your profile</h2>
            </div>
            <Button
              className="text-button"
              onClick={() => onNavigate("Find Roles")}
            >
              View all roles
              <Icon name="arrow" size={15} />
            </Button>
          </div>
          <div className="compact-role-list">
            {roles.slice(0, 3).map((job, index) => (
              <Button
                className="compact-role"
                key={job.id}
                onClick={() => onOpenRole(job)}
              >
                <span className="compact-role-rank">0{index + 1}</span>
                <span className="compact-role-mark">{job.initials}</span>
                <span className="compact-role-copy">
                  <small>
                    {job.series} · {job.category}
                  </small>
                  <strong>{job.title}</strong>
                  <span>
                    {job.team} · {job.base}
                  </span>
                </span>
                <span className="match-score">{94 - index * 5}% match</span>
                <Icon name="arrow" size={17} />
              </Button>
            ))}
          </div>
        </div>

        <aside className="overview-rail">
          <article className="briefing-card">
            <div className="sidebar-card-label">
              <span>Sample briefing</span>
              <span>Local content</span>
            </div>
            <h3>Ideas for planning your next motorsport move.</h3>
            <ul>
              <li>Compare role requirements across racing disciplines</li>
              <li>Track event dates alongside application deadlines</li>
              <li>Keep private notes on your next steps</li>
            </ul>
            <Button
              className={
                briefingSaved
                  ? "secondary-button full-width saved-state"
                  : "secondary-button full-width"
              }
              onClick={onToggleBriefing}
            >
              <Icon name={briefingSaved ? "check" : "bookmark"} size={15} />
              {briefingSaved ? "Briefing saved" : "Save briefing"}
            </Button>
          </article>
          <article className="quick-access">
            <span>Workspace</span>
            {[
              ["Teams in the example set", "Teams", "Illustrative profiles"],
              ["Race calendar", "Race Calendar", "Sample 2027 dates"],
              ["Career activity", "Telemetry/Data", "Stored in this browser"],
              [
                "Applications",
                "My Applications",
                `${applicationCount} tracked`,
              ],
            ].map(([label, page, meta]) => (
              <Button key={page} onClick={() => onNavigate(page)}>
                <span>
                  <strong>{label}</strong>
                  <small>{meta}</small>
                </span>
                <Icon name="arrow" size={15} />
              </Button>
            ))}
          </article>
        </aside>
      </div>
    </section>
  )
}

function TalentView({
  savedTalentIds,
  contactedTalentIds,
  onToggleSave,
  onRequestContact,
}: {
  savedTalentIds: string[]
  contactedTalentIds: string[]
  onToggleSave: (profile: TalentProfile) => void
  onRequestContact: (profile: TalentProfile) => void
}) {
  const [talentTab, setTalentTab] = useState("Available now")
  const [talentQuery, setTalentQuery] = useState("")
  const [location, setLocation] = useState("All locations")
  const [selectedProfile, setSelectedProfile] = useState<TalentProfile | null>(
    null,
  )
  useEffect(() => {
    if (!selectedProfile) return
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setSelectedProfile(null)
    }
    document.addEventListener("keydown", handleEscape)
    return () => document.removeEventListener("keydown", handleEscape)
  }, [selectedProfile])
  const visibleTalent = demoTalent.filter((profile) => {
    const matchesTab =
      talentTab === "Saved talent"
        ? savedTalentIds.includes(profile.id)
        : talentTab === "Contacted"
          ? contactedTalentIds.includes(profile.id)
          : talentTab === "All availability"
            ? true
            : profile.availability === talentTab
    const matchesLocation =
      location === "All locations" || profile.location === location
    const matchesQuery = [
      profile.name,
      profile.role,
      profile.location,
      ...profile.skills,
    ]
      .join(" ")
      .toLowerCase()
      .includes(talentQuery.trim().toLowerCase())
    return matchesTab && matchesLocation && matchesQuery
  })

  return (
    <section className="workspace-page page-enter">
      <SectionHeading
        copy="Explore fictional sample profiles, compare skills and availability, and save local contact requests."
        eyebrow="Talent network / illustrative profiles"
        title="Build the crew before the lights go out."
      />
      <div className="directory-toolbar">
        <label className="compact-search">
          <Icon name="search" size={16} />
          <span className="sr-only">
            Search sample talent by skill or location
          </span>
          <input
            onChange={(event) => setTalentQuery(event.target.value)}
            placeholder="Search skill, discipline or location"
            value={talentQuery}
          />
        </label>
        <label className="filter-select">
          <span>Location</span>
          <select
            onChange={(event) => setLocation(event.target.value)}
            value={location}
          >
            {[
              "All locations",
              ...new Set(demoTalent.map((profile) => profile.location)),
            ].map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <div className="view-tabs">
          {[
            "All availability",
            "Available now",
            "From November 2027",
            "Saved talent",
            "Contacted",
          ].map((tab) => (
            <Button
              className={talentTab === tab ? "active" : ""}
              key={tab}
              onClick={() => setTalentTab(tab)}
            >
              {tab}
            </Button>
          ))}
        </div>
      </div>
      <div className="talent-layout">
        <div className="talent-grid">
          {visibleTalent.map((profile) => (
            <article className="talent-card" key={profile.id}>
              <div className="talent-head">
                <span className="talent-avatar">{profile.initials}</span>
                <span
                  className={
                    profile.availability === "Available now"
                      ? "availability live"
                      : "availability"
                  }
                >
                  <i />
                  {profile.availability}
                </span>
              </div>
              <button
                className="talent-name"
                onClick={() => setSelectedProfile(profile)}
                type="button"
              >
                {profile.name}
              </button>
              <p>{profile.role}</p>
              <div className="talent-skills">{profile.skills.join(" · ")}</div>
              <div className="talent-location">
                <Icon name="location" size={14} />
                {profile.location} · Open to travel
              </div>
              <div className="talent-card-actions">
                <Button
                  className={
                    savedTalentIds.includes(profile.id)
                      ? "secondary-button saved-state"
                      : "secondary-button"
                  }
                  onClick={() => onToggleSave(profile)}
                >
                  <Icon
                    name={
                      savedTalentIds.includes(profile.id) ? "check" : "bookmark"
                    }
                    size={15}
                  />
                  {savedTalentIds.includes(profile.id) ? "Saved" : "Save"}
                </Button>
                <Button
                  className={
                    contactedTalentIds.includes(profile.id)
                      ? "secondary-button saved-state"
                      : "secondary-button"
                  }
                  onClick={() => onRequestContact(profile)}
                >
                  {contactedTalentIds.includes(profile.id)
                    ? "Request logged"
                    : "Request profile"}
                  <Icon
                    name={
                      contactedTalentIds.includes(profile.id)
                        ? "check"
                        : "arrow"
                    }
                    size={15}
                  />
                </Button>
              </div>
            </article>
          ))}
          {visibleTalent.length === 0 && (
            <div className="empty-state talent-empty">
              <Icon name="team" size={24} />
              <h3>
                {talentTab === "Saved talent"
                  ? "No saved talent yet."
                  : "No sample profiles match."}
              </h3>
              <p>Try another availability, location or search term.</p>
            </div>
          )}
        </div>
        <aside className="talent-sidebar">
          <span className="eyebrow">Local contact tracker</span>
          <h2>Keep your talent shortlist in one place.</h2>
          <p>
            Requests are only saved in this browser; nothing is sent to a person
            or team.
          </p>
          <div className="brief-progress">
            <span>
              <b>{visibleTalent.length}</b> visible
            </span>
            <span>
              <b>{savedTalentIds.length}</b> saved
            </span>
            <span>
              <b>{contactedTalentIds.length}</b> requests logged
            </span>
          </div>
          <Button
            className="secondary-button full-width"
            onClick={() => setTalentTab("Saved talent")}
          >
            View saved talent
          </Button>
        </aside>
      </div>
      {selectedProfile && (
        <div className="modal-layer" role="presentation">
          <button
            aria-label="Close profile details"
            className="modal-backdrop"
            onClick={() => setSelectedProfile(null)}
            type="button"
          />
          <section
            aria-labelledby="talent-profile-title"
            aria-modal="true"
            className="modal-panel"
            role="dialog"
          >
            <div className="modal-header">
              <div>
                <span>Illustrative profile</span>
                <h2 id="talent-profile-title">{selectedProfile.name}</h2>
              </div>
              <Button
                className="save-button"
                onClick={() => setSelectedProfile(null)}
              >
                <Icon name="x" />
              </Button>
            </div>
            <p>
              {selectedProfile.role} · {selectedProfile.location} ·{" "}
              {selectedProfile.availability}
            </p>
            <p>{selectedProfile.experience}</p>
            <div className="talent-skills">
              {selectedProfile.skills.join(" · ")}
            </div>
            <Button
              className="secondary-button full-width"
              onClick={() => onRequestContact(selectedProfile)}
            >
              {contactedTalentIds.includes(selectedProfile.id)
                ? "Request already logged locally"
                : "Log local contact request"}
            </Button>
          </section>
        </div>
      )}
    </section>
  )
}

function RaceCalendarView({
  reminders,
  onToggleReminder,
}: {
  reminders: string[]
  onToggleReminder: (event: RaceEvent) => void
}) {
  const [series, setSeries] = useState("All series")
  const [selectedEvent, setSelectedEvent] = useState<RaceEvent | null>(null)
  useEffect(() => {
    if (!selectedEvent) return
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setSelectedEvent(null)
    }
    document.addEventListener("keydown", handleEscape)
    return () => document.removeEventListener("keydown", handleEscape)
  }, [selectedEvent])
  const visibleEvents = demoEvents.filter(
    (event) => series === "All series" || event.series.includes(series),
  )
  const tabs = ["All series", "GT World Challenge", "FIA WEC", "Formula"]

  return (
    <section className="workspace-page page-enter">
      <SectionHeading
        copy="Illustrative planning dates help organise your availability; they are not an official championship calendar."
        eyebrow="Race calendar / sample data"
        title="Plan around the championship."
      />
      <div className="calendar-toolbar">
        <div className="view-tabs">
          {tabs.map((tab) => (
            <Button
              aria-pressed={series === tab}
              className={series === tab ? "active" : ""}
              key={tab}
              onClick={() => setSeries(tab)}
            >
              {tab}
            </Button>
          ))}
        </div>
        <div className="calendar-legend">
          <span>
            <i className="urgent-dot" /> Sample deadline
          </span>
          <span>
            <i /> Example roles
          </span>
        </div>
      </div>
      <div className="calendar-list">
        {visibleEvents.map((event, index) => (
          <article className="calendar-event" key={event.id}>
            <div className="calendar-date">
              <strong>{event.date}</strong>
              <span>{event.month}</span>
            </div>
            <div className="event-circuit">
              <span>Sample round 0{index + 1}</span>
              <h2>{event.venue}</h2>
              <p>
                {event.series} · {event.country}
              </p>
            </div>
            <div className="event-opening">
              <strong>{event.openRoles}</strong>
              <span>Example roles</span>
            </div>
            <div className="event-deadline">
              <span>Example deadline</span>
              <strong>{event.deadline}</strong>
            </div>
            <Button
              className={
                reminders.includes(event.id)
                  ? "reminder-button active"
                  : "reminder-button"
              }
              aria-pressed={reminders.includes(event.id)}
              onClick={() => onToggleReminder(event)}
            >
              <Icon
                name={reminders.includes(event.id) ? "check" : "calendar"}
                size={15}
              />
              {reminders.includes(event.id) ? "Reminder on" : "Remind me"}
            </Button>
            <Button
              className="text-button event-details-button"
              onClick={() => setSelectedEvent(event)}
            >
              Event details
              <Icon name="arrow" size={14} />
            </Button>
          </article>
        ))}
        {visibleEvents.length === 0 && (
          <div className="empty-state">
            <h3>No sample events in this series.</h3>
            <p>Choose another series to see illustrative planning entries.</p>
          </div>
        )}
      </div>
      {reminders.length > 0 && (
        <section className="calendar-reminders">
          <div className="section-title-row">
            <div>
              <span>Stored on this device</span>
              <h2>My event reminders</h2>
            </div>
          </div>
          <div className="calendar-reminder-list">
            {demoEvents
              .filter((event) => reminders.includes(event.id))
              .map((event) => (
                <div className="calendar-reminder-item" key={event.id}>
                  <span>
                    {event.date} {event.month} 2027
                  </span>
                  <strong>{event.venue}</strong>
                  <Button
                    aria-label={`Remove reminder for ${event.venue}`}
                    className="save-button"
                    onClick={() => onToggleReminder(event)}
                  >
                    <Icon name="x" size={14} />
                  </Button>
                </div>
              ))}
          </div>
          <p>
            These are in-app reminders only; the browser will not send
            notifications.
          </p>
        </section>
      )}
      {selectedEvent && (
        <div className="modal-layer" role="presentation">
          <button
            aria-label="Close event details"
            className="modal-backdrop"
            onClick={() => setSelectedEvent(null)}
            type="button"
          />
          <section
            aria-labelledby="event-dialog-title"
            aria-modal="true"
            className="modal-panel"
            role="dialog"
          >
            <div className="modal-header">
              <div>
                <span>Illustrative 2027 event</span>
                <h2 id="event-dialog-title">{selectedEvent.venue}</h2>
              </div>
              <Button
                className="save-button"
                onClick={() => setSelectedEvent(null)}
              >
                <Icon name="x" />
              </Button>
            </div>
            <p>
              {selectedEvent.date} {selectedEvent.month} 2027 ·{" "}
              {selectedEvent.series} · {selectedEvent.country}
            </p>
            <p>{selectedEvent.details}</p>
            <Button
              className="secondary-button full-width"
              onClick={() => onToggleReminder(selectedEvent)}
            >
              {reminders.includes(selectedEvent.id)
                ? "Turn reminder off"
                : "Set a local reminder"}
            </Button>
          </section>
        </div>
      )}
    </section>
  )
}

function TeamsView({
  teams,
  roles,
  followed,
  onToggleFollow,
  onBrowseRoles,
}: {
  teams: Team[]
  roles: Job[]
  followed: string[]
  onToggleFollow: (team: Team) => void
  onBrowseRoles: (team: Team) => void
}) {
  const [teamTab, setTeamTab] = useState("All teams")
  const [teamQuery, setTeamQuery] = useState("")
  const [selectedTeam, setSelectedTeam] = useState<string | null>(null)
  const visibleTeams = teams.filter((team) => {
    const matchesQuery = `${team.name} ${team.series} ${team.location}`
      .toLowerCase()
      .includes(teamQuery.trim().toLowerCase())
    const matchesTab = teamTab !== "Following" || followed.includes(team.name)
    const matchesHiring =
      teamTab !== "Hiring now" || roles.some((job) => job.team === team.name)
    return matchesQuery && matchesTab && matchesHiring
  })

  return (
    <section className="workspace-page page-enter">
      <SectionHeading
        copy="Explore fictional team profiles, compare their example roles and keep a local follow list."
        eyebrow="Team directory / illustrative profiles"
        title="Teams building the next race programme."
      />
      <div className="directory-toolbar">
        <label className="compact-search">
          <Icon name="search" size={16} />
          <span className="sr-only">
            Search sample teams by name or championship
          </span>
          <input
            onChange={(event) => setTeamQuery(event.target.value)}
            placeholder="Search team or championship"
            value={teamQuery}
          />
        </label>
        <div className="view-tabs">
          {["All teams", "Following", "Hiring now"].map((tab) => (
            <Button
              aria-pressed={teamTab === tab}
              className={teamTab === tab ? "active" : ""}
              key={tab}
              onClick={() => setTeamTab(tab)}
            >
              {tab}
            </Button>
          ))}
        </div>
      </div>
      <div className="team-directory">
        {visibleTeams.map((team, index) => {
          const teamJobs = roles.filter((job) => job.team === team.name)
          return (
            <article className="directory-card" key={team.name}>
              <div className="directory-index">0{index + 1}</div>
              <div className="directory-mark">{team.initials}</div>
              <div className="directory-card-head">
                <div>
                  <span>{team.series}</span>
                  <h2>{team.name}</h2>
                  <p>
                    <Icon name="location" size={14} />
                    {team.location}
                  </p>
                </div>
                <Button
                  className={
                    followed.includes(team.name)
                      ? "follow-button followed"
                      : "follow-button"
                  }
                  onClick={() => onToggleFollow(team)}
                >
                  {followed.includes(team.name) ? "Following" : "Follow"}
                </Button>
              </div>
              <div className="directory-focus">
                <span>Technical focus</span>
                <strong>{team.focus}</strong>
              </div>
              <p className="team-description">{team.description}</p>
              <div className="directory-footer">
                <span>
                  <b>{teamJobs.length}</b> example roles
                </span>
                <Button
                  className="text-button"
                  onClick={() =>
                    setSelectedTeam(
                      selectedTeam === team.name ? null : team.name,
                    )
                  }
                >
                  {selectedTeam === team.name ? "Hide profile" : "Team profile"}
                  <Icon name="chevron" size={15} />
                </Button>
                <Button
                  className="text-button"
                  onClick={() => onBrowseRoles(team)}
                >
                  View roles
                  <Icon name="arrow" size={15} />
                </Button>
              </div>
              {selectedTeam === team.name && (
                <div className="team-profile-detail page-enter">
                  <span className="eyebrow">Example team profile</span>
                  <p>{team.description}</p>
                  <strong>Current sample openings</strong>
                  {teamJobs.length > 0 ? (
                    teamJobs.map((job) => (
                      <div className="team-role-link" key={job.id}>
                        <span>{job.title}</span>
                        <Button
                          className="text-button"
                          onClick={() => onBrowseRoles(team)}
                        >
                          Open listing
                        </Button>
                      </div>
                    ))
                  ) : (
                    <p>No sample roles currently listed for this team.</p>
                  )}
                </div>
              )}
            </article>
          )
        })}
        {visibleTeams.length === 0 && (
          <div className="empty-state">
            <h3>No sample teams match.</h3>
            <p>Try a different search or switch to all teams.</p>
          </div>
        )}
      </div>
    </section>
  )
}

function TelemetryView({ data }: { data: PersistentData }) {
  const [range, setRange] = useState<typeof activityWindows[number]>("30 days")
  const [exportError, setExportError] = useState("")
  const days = range === "7 days" ? 7 : range === "30 days" ? 30 : 365
  const windowSize = days * 24 * 60 * 60 * 1000
  const cutoff = Date.now() - windowSize
  const previousCutoff = cutoff - windowSize
  const recentActivity = data.activity
    .filter((entry) => new Date(entry.date).getTime() >= cutoff)
    .sort((a, b) => b.date.localeCompare(a.date))
  const previousActivityCount = data.activity.filter((entry) => {
    const time = new Date(entry.date).getTime()
    return time >= previousCutoff && time < cutoff
  }).length
  const activityKinds: ActivityKind[] = [
    "Saved role",
    "Application",
    "Followed team",
    "Event reminder",
    "Saved talent",
    "Talent request",
  ]
  const activityCounts = activityKinds.map((kind) => ({
    label: kind,
    count: recentActivity.filter((entry) => entry.kind === kind).length,
  }))
  const maxActivity = Math.max(1, ...activityCounts.map((item) => item.count))

  function exportReport() {
    try {
      const rows = [
        ["Metric", "Value"],
        ["Report period", range],
        ["Saved sample roles", String(data.savedJobIds.length)],
        ["Applications tracked locally", String(data.applications.length)],
        ["Teams followed", String(data.followedTeamIds.length)],
        ["Event reminders", String(data.eventReminders.length)],
        ["Activity in selected period", String(recentActivity.length)],
        ["", ""],
        ["Date", "Action", "Item", "Category"],
        ...recentActivity.map((item) => [
          item.date,
          item.kind,
          item.label,
          item.category,
        ]),
      ]
      const csv = rows
        .map((row) =>
          row.map((value) => `"${value.replace(/"/g, '""')}"`).join(","),
        )
        .join("\r\n")
      const url = URL.createObjectURL(
        new Blob([csv], { type: "text/csv;charset=utf-8" }),
      )
      const link = document.createElement("a")
      link.href = url
      link.download = `apexgrid-activity-${range.toLowerCase().replace(" ", "-")}.csv`
      document.body.append(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
      setExportError("")
    } catch (error) {
      console.error("Could not export the ApexGrid activity report.", error)
      setExportError("Der CSV-Bericht konnte nicht exportiert werden.")
    }
  }

  return (
    <section className="workspace-page page-enter">
      <SectionHeading
        copy="Review actions recorded in this browser. Sample listings are not external market analytics."
        eyebrow="Career activity / local data"
        title="See how your career workspace is moving."
      />
      <div className="telemetry-toolbar">
        <div className="view-tabs">
          {activityWindows.map((item) => (
            <Button
              aria-pressed={range === item}
              className={range === item ? "active" : ""}
              key={item}
              onClick={() => setRange(item)}
            >
              {item}
            </Button>
          ))}
        </div>
        <Button className="secondary-button" onClick={exportReport}>
          Export CSV
          <Icon name="arrow" size={15} />
        </Button>
      </div>
      {exportError && (
        <p className="form-error" role="alert">
          {exportError}
        </p>
      )}
      <div className="metric-grid">
        <article>
          <span>Saved sample roles</span>
          <strong>{data.savedJobIds.length}</strong>
          <small>Kept in this browser</small>
        </article>
        <article>
          <span>Applications tracked</span>
          <strong>{data.applications.length}</strong>
          <small>Local application records</small>
        </article>
        <article>
          <span>Teams followed</span>
          <strong>{data.followedTeamIds.length}</strong>
          <small>Sample profiles only</small>
        </article>
        <article>
          <span>Event reminders</span>
          <strong>{data.eventReminders.length}</strong>
          <small>Stored locally</small>
        </article>
      </div>
      <div className="telemetry-grid">
        <article className="chart-card">
          <div className="panel-heading">
            <div>
              <span>
                {range} · {recentActivity.length} actions ·{" "}
                {recentActivity.length - previousActivityCount >= 0 ? "+" : ""}
                {recentActivity.length - previousActivityCount} vs previous
                period
              </span>
              <h2>Your activity by action</h2>
            </div>
            <Icon name="chart" />
          </div>
          <div className="bar-chart">
            {activityCounts.map(({ label, count }) => (
              <div className="bar-row" key={label}>
                <span>{label}</span>
                <div>
                  <i style={{ width: `${(count / maxActivity) * 100}%` }} />
                </div>
                <b>{count}</b>
              </div>
            ))}
          </div>
        </article>
        <article className="signal-card">
          <div className="panel-heading">
            <div>
              <span>Recent local activity</span>
              <h2>Latest updates</h2>
            </div>
            <strong>{recentActivity.length}</strong>
          </div>
          {recentActivity.length > 0 ? (
            <div className="signal-list">
              {recentActivity.slice(0, 5).map((entry) => (
                <div key={entry.id}>
                  <Icon name="check" size={15} />
                  <span>
                    {entry.kind}: {entry.label}
                  </span>
                  <b>{new Date(entry.date).toLocaleDateString()}</b>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state telemetry-empty">
              <p>
                No activity in this period yet. Saving a role or setting a
                reminder will appear here.
              </p>
            </div>
          )}
        </article>
      </div>
    </section>
  )
}

function ApplicationsView({
  applications,
  onFindRoles,
  onUpdateStatus,
  onUpdateNotes,
  onUpdateReminder,
}: {
  applications: ApplicationRecord[]
  onFindRoles: () => void
  onUpdateStatus: (id: number, status: ApplicationStatus) => void
  onUpdateNotes: (id: number, notes: string) => void
  onUpdateReminder: (id: number, date: string) => void
}) {
  const [activeStage, setActiveStage] = useState("All")
  const [selectedApplicationId, setSelectedApplicationId] =
    useState<number | null>(null)
  const selectedApplication = applications.find(
    (application) => application.id === selectedApplicationId,
  )
  const visibleApplications = applications.filter(
    (application) =>
      activeStage === "All" || application.status === activeStage,
  )
  const upcomingReminders = applications.filter(
    (application) =>
      application.reminderDate && application.status !== "Declined",
  )

  return (
    <section className="workspace-page page-enter">
      <SectionHeading
        copy="Track applications you created in this browser. These records are private notes, not submissions to an employer."
        eyebrow={`Application tracker / ${applications.length} local records`}
        title="Keep every opportunity moving."
      />
      <div className="application-summary">
        {[
          [
            String(
              applications.filter(
                (application) => application.status !== "Declined",
              ).length,
            ),
            "Active",
          ],
          [
            String(
              applications.filter(
                (application) => application.status === "Interview",
              ).length,
            ),
            "Interview",
          ],
          [
            String(
              applications.filter(
                (application) => application.status === "Offer",
              ).length,
            ),
            "Offer",
          ],
          [String(upcomingReminders.length), "Personal reminders"],
        ].map(([value, label]) => (
          <div key={label}>
            <strong>{value}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>
      <div className="application-panel">
        <div className="application-toolbar">
          <div className="view-tabs">
            {["All", ...applicationStatuses].map((stage) => (
              <Button
                aria-pressed={activeStage === stage}
                className={activeStage === stage ? "active" : ""}
                key={stage}
                onClick={() => setActiveStage(stage)}
              >
                {stage}
              </Button>
            ))}
          </div>
          <Button className="primary-button" onClick={onFindRoles}>
            Find more roles
            <Icon name="arrow" size={15} />
          </Button>
        </div>
        {visibleApplications.length > 0 ? (
          <div className="application-table">
            <div className="application-row table-head">
              <span>Role</span>
              <span>Team</span>
              <span>Stage</span>
              <span>Updated</span>
              <span />
            </div>
            {visibleApplications.map((application) => (
              <div className="application-row" key={application.id}>
                <strong>{application.title}</strong>
                <span>{application.team}</span>
                <span
                  className={`stage stage-${application.status.toLowerCase().replace(" ", "-")}`}
                >
                  {application.status}
                </span>
                <span>
                  {new Date(application.updatedAt).toLocaleDateString()}
                </span>
                <Button
                  aria-label={`Open ${application.title} application details`}
                  className="row-action"
                  onClick={() => setSelectedApplicationId(application.id)}
                >
                  <Icon name="arrow" size={15} />
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state application-empty">
            <Icon name="briefcase" size={24} />
            <h3>
              {applications.length === 0
                ? "No applications tracked yet."
                : "No applications in this stage."}
            </h3>
            <p>
              Start from a sample role and create a private application record
              to track your progress.
            </p>
            <Button className="primary-button" onClick={onFindRoles}>
              Find a sample role
              <Icon name="arrow" size={15} />
            </Button>
          </div>
        )}
        {selectedApplication && (
          <section
            aria-labelledby="application-detail-title"
            className="application-detail page-enter"
          >
            <div className="application-detail-heading">
              <div>
                <span>
                  Local application record · deadline{" "}
                  {selectedApplication.deadline}
                </span>
                <strong id="application-detail-title">
                  {selectedApplication.title}
                </strong>
              </div>
              <Button
                aria-label="Close application details"
                className="save-button"
                onClick={() => setSelectedApplicationId(null)}
              >
                <Icon name="x" size={14} />
              </Button>
            </div>
            <label className="application-edit-field">
              <span>Progress status</span>
              <select
                onChange={(event) => {
                  const status = applicationStatuses.find(
                    (item) => item === event.target.value,
                  )
                  if (status) onUpdateStatus(selectedApplication.id, status)
                }}
                value={selectedApplication.status}
              >
                {applicationStatuses.map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>
            </label>
            <label className="application-edit-field">
              <span>Personal reminder</span>
              <input
                onChange={(event) =>
                  onUpdateReminder(selectedApplication.id, event.target.value)
                }
                type="date"
                value={selectedApplication.reminderDate}
              />
            </label>
            <label className="application-edit-field application-notes">
              <span>Private notes</span>
              <textarea
                onChange={(event) =>
                  onUpdateNotes(selectedApplication.id, event.target.value)
                }
                placeholder="Add your interview prep, follow-up notes or next steps…"
                rows={3}
                value={selectedApplication.notes}
              />
            </label>
            <div className="application-timeline">
              <h3>Timeline</h3>
              <ol>
                {selectedApplication.timeline.map((entry, index) => (
                  <li key={`${entry.date}-${index}`}>
                    <span>{new Date(entry.date).toLocaleString()}</span>
                    <strong>{entry.label}</strong>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        )}
        {upcomingReminders.length > 0 && (
          <div className="application-deadlines">
            <h3>Your reminders</h3>
            {upcomingReminders.map((application) => (
              <button
                className="application-reminder"
                key={application.id}
                onClick={() => setSelectedApplicationId(application.id)}
                type="button"
              >
                <span>{application.reminderDate}</span>
                <strong>{application.title}</strong>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

type NewRole = Omit<Job, "id" | "initials" | "posted" | "postedAt">

function PostRoleModal({
  onClose,
  onSubmit,
}: {
  onClose: () => void
  onSubmit: (role: NewRole) => void
}) {
  const [draft, setDraft] = useState<NewRole>({
    title: "",
    team: "",
    series: "GT3",
    category: "Vehicle Dynamics",
    location: "Trackside",
    base: "",
    contract: "Full-time",
    travel: "50%",
    deadline: "2027-03-15",
    details: "",
  })
  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") onClose()
    }
    document.addEventListener("keydown", handleEscape)
    return () => document.removeEventListener("keydown", handleEscape)
  }, [onClose])

  function update<K extends keyof NewRole>(key: K, value: NewRole[K]) {
    setDraft((current) => ({ ...current, [key]: value }))
  }

  return (
    <div className="modal-layer" role="presentation">
      <button
        aria-label="Close dialog"
        className="modal-backdrop"
        onClick={onClose}
        type="button"
      />
      <section
        aria-labelledby="post-role-title"
        aria-modal="true"
        className="modal-panel"
        role="dialog"
      >
        <div className="modal-header">
          <div>
            <span>Local browser workspace</span>
            <h2 id="post-role-title">Create a sample role</h2>
          </div>
          <Button
            aria-label="Close dialog"
            className="save-button"
            onClick={onClose}
          >
            <Icon name="x" />
          </Button>
        </div>
        <p>
          This creates a private example listing in this browser. It will not be
          published or sent to a team.
        </p>
        <form
          onSubmit={(event) => {
            event.preventDefault()
            onSubmit(draft)
          }}
        >
          <div className="quick-form">
            <label>
              <span>Role title</span>
              <input
                autoFocus
                onChange={(event) => update("title", event.target.value)}
                placeholder="e.g. Senior Race Engineer"
                required
                value={draft.title}
              />
            </label>
            <label>
              <span>Team / employer</span>
              <input
                onChange={(event) => update("team", event.target.value)}
                placeholder="e.g. Your team"
                required
                value={draft.team}
              />
            </label>
            <label>
              <span>Championship</span>
              <input
                onChange={(event) => update("series", event.target.value)}
                required
                value={draft.series}
              />
            </label>
            <label>
              <span>Discipline</span>
              <select
                onChange={(event) => update("category", event.target.value)}
                value={draft.category}
              >
                {filters.Category.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
            </label>
            <label>
              <span>Work setting</span>
              <select
                onChange={(event) => update("location", event.target.value)}
                value={draft.location}
              >
                <option>Trackside</option>
                <option>Base</option>
              </select>
            </label>
            <label>
              <span>Primary location</span>
              <input
                onChange={(event) => update("base", event.target.value)}
                placeholder="e.g. Munich, Germany"
                required
                value={draft.base}
              />
            </label>
            <label>
              <span>Contract</span>
              <select
                onChange={(event) => update("contract", event.target.value)}
                value={draft.contract}
              >
                {filters.Contract.map((contract) => (
                  <option key={contract}>{contract}</option>
                ))}
              </select>
            </label>
            <label>
              <span>Travel commitment</span>
              <input
                max="100"
                min="0"
                onChange={(event) => update("travel", `${event.target.value}%`)}
                required
                type="number"
                value={Number.parseInt(draft.travel, 10)}
              />
            </label>
            <label>
              <span>Application deadline</span>
              <input
                min={new Date().toISOString().slice(0, 10)}
                onChange={(event) => update("deadline", event.target.value)}
                required
                type="date"
                value={draft.deadline}
              />
            </label>
            <label className="form-wide">
              <span>Role overview</span>
              <textarea
                onChange={(event) => update("details", event.target.value)}
                placeholder="Describe the example role and responsibilities"
                required
                rows={3}
                value={draft.details}
              />
            </label>
          </div>
          <div className="modal-actions">
            <Button className="secondary-button" onClick={onClose}>
              Cancel
            </Button>
            <Button className="primary-button" type="submit">
              Save sample role
              <Icon name="arrow" size={16} />
            </Button>
          </div>
        </form>
      </section>
    </div>
  )
}

function App() {
  const [activeNav, setActiveNav] = useState("Overview")
  const [query, setQuery] = useState("")
  const [activeFilters, setActiveFilters] = useState<string[]>([])
  const [showSavedRoles, setShowSavedRoles] = useState(false)
  const [roleTeamFilter, setRoleTeamFilter] = useState<string | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [appliedJob, setAppliedJob] = useState<Job | null>(null)
  const [profileOpen, setProfileOpen] = useState(false)
  const [sortMode, setSortMode] = useState("Most relevant")
  const [toast, setToast] = useState("")
  const [persistedState] = useState(readPersistentData)
  const [data, setData] = useState<PersistentData>(persistedState.data)
  const [persistentError, setPersistentError] = useState(persistedState.error)
  useEffect(() => {
    if (!appliedJob) return
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setAppliedJob(null)
    }
    document.addEventListener("keydown", handleEscape)
    return () => document.removeEventListener("keydown", handleEscape)
  }, [appliedJob])
  const allJobs = useMemo(
    () => [...data.customJobs, ...demoJobs],
    [data.customJobs],
  )
  const allTeams = useMemo(() => {
    const additionalTeams = data.customJobs
      .filter((job) => !demoTeams.some((team) => team.name === job.team))
      .reduce<Team[]>((result, job) => {
        if (result.some((team) => team.name === job.team)) return result
        result.push({
          initials: job.initials,
          name: job.team,
          series: job.series,
          location: job.base,
          roles: data.customJobs.filter((item) => item.team === job.team)
            .length,
          focus: job.category,
          description:
            "Privates Beispiel-Teamprofil, lokal aus deinen eigenen Einträgen erstellt.",
        })
        return result
      }, [])
    return [...demoTeams, ...additionalTeams]
  }, [data.customJobs])

  useEffect(() => {
    try {
      window.localStorage.setItem("apexgrid-platform-v1", JSON.stringify(data))
      setPersistentError(null)
    } catch (error) {
      console.error("Could not save ApexGrid local data.", error)
      setPersistentError(
        "Änderungen können nicht gespeichert werden. Prüfe den lokalen Speicher deines Browsers.",
      )
    }
  }, [data])

  const visibleJobs = useMemo(() => {
    const search = query.trim().toLowerCase()
    const matches = allJobs.filter((job) => {
      const matchesQuery =
        !search ||
        [
          job.title,
          job.team,
          job.category,
          job.series,
          job.base,
          job.contract,
        ].some((value) => value.toLowerCase().includes(search))
      const jobValues = [job.category, job.series, job.location, job.contract]
      const matchesFilters = Object.values(filters).every((options) => {
        const selectedOptions = options.filter((option) =>
          activeFilters.includes(option),
        )
        return (
          selectedOptions.length === 0 ||
          selectedOptions.some((option) => jobValues.includes(option))
        )
      })
      const matchesSaved = !showSavedRoles || data.savedJobIds.includes(job.id)
      const matchesTeam = !roleTeamFilter || job.team === roleTeamFilter
      return matchesQuery && matchesFilters && matchesSaved && matchesTeam
    })
    if (sortMode === "Newest first") {
      return [...matches].sort(
        (a, b) =>
          new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime(),
      )
    }
    if (sortMode === "Deadline soon") {
      return [...matches].sort(
        (a, b) => Date.parse(a.deadline) - Date.parse(b.deadline),
      )
    }
    return matches
  }, [
    activeFilters,
    allJobs,
    data.savedJobIds,
    query,
    roleTeamFilter,
    showSavedRoles,
    sortMode,
  ])

  function recordActivity(
    kind: ActivityKind,
    label: string,
    category = "",
  ): ActivityRecord {
    return {
      id: nextLocalId(),
      kind,
      label,
      category,
      date: new Date().toISOString(),
    }
  }

  function toggleFilter(filter: string) {
    setActiveFilters((current) =>
      current.includes(filter)
        ? current.filter((item) => item !== filter)
        : [...current, filter],
    )
  }

  function toggleSaved(job: Job) {
    const isSaved = data.savedJobIds.includes(job.id)
    setData((current) => ({
      ...current,
      savedJobIds: isSaved
        ? current.savedJobIds.filter((id) => id !== job.id)
        : [...current.savedJobIds, job.id],
      activity: [
        recordActivity(
          "Saved role",
          job.title,
          isSaved ? "Removed from saved roles" : job.category,
        ),
        ...current.activity,
      ],
    }))
    setToast(
      isSaved
        ? "Role aus deiner Merkliste entfernt."
        : "Role in diesem Browser gespeichert.",
    )
  }

  function toggleTeamFollow(team: Team) {
    const isFollowing = data.followedTeamIds.includes(team.name)
    setData((current) => ({
      ...current,
      followedTeamIds: isFollowing
        ? current.followedTeamIds.filter((id) => id !== team.name)
        : [...current.followedTeamIds, team.name],
      activity: [
        recordActivity(
          "Followed team",
          team.name,
          isFollowing ? "Unfollowed" : team.series,
        ),
        ...current.activity,
      ],
    }))
    setToast(
      isFollowing
        ? "Team nicht mehr verfolgt."
        : "Team lokal zur Merkliste hinzugefügt.",
    )
  }

  function toggleEventReminder(event: RaceEvent) {
    const isSet = data.eventReminders.includes(event.id)
    setData((current) => ({
      ...current,
      eventReminders: isSet
        ? current.eventReminders.filter((id) => id !== event.id)
        : [...current.eventReminders, event.id],
      activity: [
        recordActivity(
          "Event reminder",
          event.venue,
          isSet ? "Reminder removed" : event.series,
        ),
        ...current.activity,
      ],
    }))
    setToast(
      isSet
        ? "Lokale Erinnerung entfernt."
        : "Erinnerung lokal gespeichert (keine Systembenachrichtigung).",
    )
  }

  function toggleTalentSave(profile: TalentProfile) {
    const isSaved = data.savedTalentIds.includes(profile.id)
    setData((current) => ({
      ...current,
      savedTalentIds: isSaved
        ? current.savedTalentIds.filter((id) => id !== profile.id)
        : [...current.savedTalentIds, profile.id],
      activity: [
        recordActivity(
          "Saved talent",
          profile.name,
          isSaved ? "Removed from saved profiles" : profile.role,
        ),
        ...current.activity,
      ],
    }))
    setToast(
      isSaved
        ? "Profil aus der Merkliste entfernt."
        : "Profil lokal gespeichert.",
    )
  }

  function requestTalentContact(profile: TalentProfile) {
    if (data.contactedTalentIds.includes(profile.id)) {
      setToast("Die Anfrage ist bereits in deiner lokalen Liste erfasst.")
      return
    }
    setData((current) => ({
      ...current,
      contactedTalentIds: [...current.contactedTalentIds, profile.id],
      activity: [
        recordActivity("Talent request", profile.name, profile.role),
        ...current.activity,
      ],
    }))
    setToast("Anfrage lokal notiert; es wurde keine Nachricht versendet.")
  }

  function applyToJob(job: Job) {
    if (data.applications.some((application) => application.jobId === job.id)) {
      setAppliedJob(null)
      setActiveNav("My Applications")
      setToast("Für diese Rolle gibt es bereits einen lokalen Eintrag.")
      return
    }
    const now = new Date().toISOString()
    const application: ApplicationRecord = {
      id: nextLocalId(),
      jobId: job.id,
      title: job.title,
      team: job.team,
      deadline: job.deadline,
      status: "Applied",
      updatedAt: now,
      notes: "",
      reminderDate: "",
      timeline: [{ label: "Local tracker entry created", date: now }],
    }
    setData((current) => ({
      ...current,
      applications: [application, ...current.applications],
      activity: [
        recordActivity("Application", job.title, job.category),
        ...current.activity,
      ],
    }))
    setAppliedJob(null)
    setActiveNav("My Applications")
    setToast(
      "Lokaler Bewerbungseintrag angelegt. Es wurde nichts an das Team gesendet.",
    )
  }

  function handlePostRole(
    role: Omit<Job, "id" | "initials" | "posted" | "postedAt">,
  ) {
    const postedAt = new Date().toISOString()
    const job: Job = {
      ...role,
      id: nextLocalId(),
      initials: role.team
        .split(/\s+/)
        .slice(0, 2)
        .map((word) => word[0]?.toUpperCase() ?? "")
        .join(""),
      posted: "Just now",
      postedAt,
    }
    setData((current) => ({
      ...current,
      customJobs: [job, ...current.customJobs],
    }))
    setShowModal(false)
    setQuery("")
    setActiveFilters([])
    setShowSavedRoles(false)
    setRoleTeamFilter(null)
    setActiveNav("Find Roles")
    setToast("Beispielrolle wurde lokal gespeichert und ist nicht öffentlich.")
  }

  function updateApplicationStatus(id: number, status: ApplicationStatus) {
    const now = new Date().toISOString()
    setData((current) => ({
      ...current,
      applications: current.applications.map((application) =>
        application.id === id
          ? {
              ...application,
              status,
              updatedAt: now,
              timeline: [
                ...application.timeline,
                { label: `Status changed to ${status}`, date: now },
              ],
            }
          : application,
      ),
    }))
    setToast(`Status auf „${status}“ aktualisiert.`)
  }

  function updateApplicationNotes(id: number, notes: string) {
    setData((current) => ({
      ...current,
      applications: current.applications.map((application) =>
        application.id === id ? { ...application, notes } : application,
      ),
    }))
  }

  function updateApplicationReminder(id: number, reminderDate: string) {
    const now = new Date().toISOString()
    setData((current) => ({
      ...current,
      applications: current.applications.map((application) =>
        application.id === id
          ? {
              ...application,
              reminderDate,
              updatedAt: now,
              timeline: [
                ...application.timeline,
                {
                  label: reminderDate
                    ? `Personal reminder set for ${reminderDate}`
                    : "Personal reminder removed",
                  date: now,
                },
              ],
            }
          : application,
      ),
    }))
  }

  return (
    <div className={`job-center theme-${data.theme}`}>
      <header className="topbar">
        <Button
          className="brand-block"
          onClick={() => setActiveNav("Overview")}
        >
          <div className="brand-mark">A</div>
          <div>
            <strong>ApexGrid</strong>
            <span>Motorsport Job Center</span>
          </div>
        </Button>

        <div className="header-actions">
          <Button
            className="system-status"
            onClick={() =>
              setToast("Demo data only. No live job feed is connected.")
            }
          >
            <i />
            Local demo
          </Button>
          <Button
            className="theme-button"
            aria-label={`Switch to ${
              data.theme === "light" ? "dark" : "light"
            } theme`}
            onClick={() =>
              setData((current) => ({
                ...current,
                theme: current.theme === "light" ? "dark" : "light",
              }))
            }
          >
            <Icon name={data.theme === "light" ? "moon" : "sun"} size={16} />
            <span className="sr-only">Toggle color theme</span>
          </Button>
          <Button className="primary-button" onClick={() => setShowModal(true)}>
            <Icon name="plus" size={16} />
            Post a role
          </Button>
          <div className="profile-menu">
            <Button
              className={profileOpen ? "profile-button open" : "profile-button"}
              aria-expanded={profileOpen}
              aria-label="Open local demo menu"
              onClick={() => setProfileOpen(!profileOpen)}
            >
              <span>AM</span>
              <Icon name="chevron" size={14} />
            </Button>
            {profileOpen && (
              <div className="profile-dropdown page-enter">
                <div>
                  <strong>Demo profile</strong>
                  <span>Local browser workspace</span>
                </div>
                <Button
                  onClick={() => {
                    setActiveNav("Find Roles")
                    setShowSavedRoles(true)
                    setProfileOpen(false)
                  }}
                >
                  <Icon name="bookmark" size={15} />
                  Saved roles ({data.savedJobIds.length})
                </Button>
                <Button
                  onClick={() => {
                    setActiveNav("My Applications")
                    setProfileOpen(false)
                  }}
                >
                  <Icon name="briefcase" size={15} />
                  Applications ({data.applications.length})
                </Button>
                <Button
                  onClick={() =>
                    setData((current) => ({
                      ...current,
                      theme: current.theme === "light" ? "dark" : "light",
                    }))
                  }
                >
                  <Icon
                    name={data.theme === "light" ? "moon" : "sun"}
                    size={15}
                  />
                  {data.theme === "light" ? "Dark theme" : "Light theme"}
                </Button>
              </div>
            )}
          </div>
        </div>
      </header>
      <nav aria-label="Primary navigation" className="primary-nav">
        {[
          "Overview",
          "Find Roles",
          "Teams",
          "Talent",
          "Race Calendar",
          "Telemetry/Data",
          "My Applications",
        ].map((item) => (
          <Button
            aria-current={activeNav === item ? "page" : undefined}
            className={activeNav === item ? "nav-link active" : "nav-link"}
            key={item}
            onClick={() => {
              setActiveNav(item)
              setProfileOpen(false)
            }}
          >
            {item}
            {item === "My Applications" && (
              <span className="nav-count">{data.applications.length}</span>
            )}
          </Button>
        ))}
        <div className="nav-context">
          <span>2027 season</span>
          <strong>Europe / Global</strong>
        </div>
      </nav>

      <div className="demo-notice" role="note">
        <strong>Demo mode</strong>
        <span>
          Example roles, teams, talent and calendar entries are fictional and
          unverified. Actions stay in this browser; no applications or messages
          are sent.
        </span>
      </div>
      {persistentError && (
        <div className="storage-warning" role="alert">
          <Icon name="x" size={15} />
          {persistentError}
        </div>
      )}

      <main>
        {activeNav === "Overview" && (
          <OverviewView
            applicationCount={data.applications.length}
            briefingSaved={data.briefingSaved}
            onOpenApplications={() => setActiveNav("My Applications")}
            onOpenSaved={() => {
              setShowSavedRoles(true)
              setRoleTeamFilter(null)
              setActiveNav("Find Roles")
            }}
            onNavigate={setActiveNav}
            onOpenRole={setAppliedJob}
            onToggleBriefing={() => {
              const next = !data.briefingSaved
              setData((current) => ({ ...current, briefingSaved: next }))
              setToast(
                next
                  ? "Sample briefing saved in this browser."
                  : "Sample briefing removed.",
              )
            }}
            roleCount={allJobs.length}
            roles={allJobs}
            savedCount={data.savedJobIds.length}
          />
        )}
        {activeNav === "Find Roles" && (
          <div className="page-enter">
            <section className="search-section">
              <div className="page-heading">
                <div>
                  <span className="eyebrow">
                    Illustrative opportunities / local sample data
                  </span>
                  <h1>Find your next role in motorsport.</h1>
                </div>
                <div className="market-summary">
                  <div>
                    <strong>{allJobs.length}</strong>
                    <span>Sample roles</span>
                  </div>
                  <div>
                    <strong>
                      {new Set(allJobs.map((job) => job.initials)).size}
                    </strong>
                    <span>Example teams</span>
                  </div>
                  <div>
                    <strong>
                      {new Set(allJobs.map((job) => job.series)).size}
                    </strong>
                    <span>Example series</span>
                  </div>
                </div>
              </div>

              <div className="search-panel">
                <label className="search-input">
                  <Icon name="search" />
                  <span className="sr-only">Search roles or teams</span>
                  <input
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search role, team, skill or championship"
                    value={query}
                  />
                  {query && (
                    <Button
                      className="clear-search"
                      onClick={() => setQuery("")}
                    >
                      <Icon name="x" size={15} />
                    </Button>
                  )}
                </label>
                <Button
                  className="search-button"
                  onClick={() =>
                    setToast(
                      `${visibleJobs.length} role${
                        visibleJobs.length === 1 ? "" : "s"
                      } matched`,
                    )
                  }
                >
                  Search roles
                  <Icon name="arrow" size={16} />
                </Button>
              </div>

              <div className="filter-bar">
                <div className="filter-label">
                  <Icon name="sliders" size={16} />
                  Filters
                </div>
                {Object.entries(filters).map(([group, options]) => (
                  <div className="filter-group" key={group}>
                    <span>{group}</span>
                    <div>
                      {options.map((option) => (
                        <Button
                          className={
                            activeFilters.includes(option)
                              ? "filter-chip selected"
                              : "filter-chip"
                          }
                          key={option}
                          onClick={() => toggleFilter(option)}
                        >
                          {activeFilters.includes(option) && (
                            <Icon name="check" size={12} />
                          )}
                          {option}
                        </Button>
                      ))}
                    </div>
                  </div>
                ))}
                {activeFilters.length > 0 && (
                  <Button
                    className="clear-filters"
                    onClick={() => {
                      setActiveFilters([])
                      setRoleTeamFilter(null)
                    }}
                  >
                    Clear all
                  </Button>
                )}
              </div>
            </section>

            <section className="content-grid">
              <div className="feed">
                <div className="feed-header">
                  <div>
                    <span>
                      {roleTeamFilter
                        ? "Team-filtered sample feed"
                        : "Role feed · fictional listings"}
                    </span>
                    <h2>{visibleJobs.length} matching sample roles</h2>
                  </div>
                  <div className="feed-controls">
                    <div className="view-tabs">
                      <Button
                        aria-pressed={!showSavedRoles}
                        className={!showSavedRoles ? "active" : ""}
                        onClick={() => setShowSavedRoles(false)}
                      >
                        All roles
                      </Button>
                      <Button
                        aria-pressed={showSavedRoles}
                        className={showSavedRoles ? "active" : ""}
                        onClick={() => setShowSavedRoles(true)}
                      >
                        Saved ({data.savedJobIds.length})
                      </Button>
                    </div>
                    <label className="sort-control">
                      <span className="sr-only">Sort sample roles</span>
                      <select
                        onChange={(event) => setSortMode(event.target.value)}
                        value={sortMode}
                      >
                        {["Most relevant", "Newest first", "Deadline soon"].map(
                          (item) => (
                            <option key={item}>{item}</option>
                          ),
                        )}
                      </select>
                    </label>
                  </div>
                </div>

                <div className="job-list">
                  {visibleJobs.map((job) => (
                    <article
                      className={
                        job.featured ? "job-card featured" : "job-card"
                      }
                      key={job.id}
                    >
                      <div className="team-monogram">{job.initials}</div>
                      <div className="job-body">
                        <div className="job-title-row">
                          <div>
                            <div className="job-kicker">
                              {job.featured && (
                                <span className="featured-label">Featured</span>
                              )}
                              <span>Posted {job.posted}</span>
                            </div>
                            <h3>{job.title}</h3>
                            <p>{job.team}</p>
                          </div>
                          <Button
                            className={
                              data.savedJobIds.includes(job.id)
                                ? "save-button saved"
                                : "save-button"
                            }
                            aria-pressed={data.savedJobIds.includes(job.id)}
                            onClick={() => toggleSaved(job)}
                          >
                            <Icon name="bookmark" />
                            <span className="sr-only">
                              {data.savedJobIds.includes(job.id)
                                ? "Unsave"
                                : "Save"}{" "}
                              {job.title}
                            </span>
                          </Button>
                        </div>

                        <p className="sample-listing-label">
                          Illustrative listing · not a verified vacancy
                        </p>
                        <div className="job-meta-primary">
                          <span>
                            <Icon name="location" size={15} />
                            {job.base} · {job.location}
                          </span>
                          <span>
                            <Icon name="calendar" size={15} />
                            Apply by {formatDate(job.deadline)}
                          </span>
                        </div>

                        <div className="job-card-footer">
                          <div className="meta-badges">
                            <span>{job.series}</span>
                            <span>{job.contract}</span>
                            <span>
                              <Icon name="travel" size={13} />
                              Travel {job.travel}
                            </span>
                          </div>
                          <Button
                            className="role-button"
                            onClick={() => setAppliedJob(job)}
                          >
                            View role
                            <Icon name="arrow" size={16} />
                          </Button>
                        </div>
                      </div>
                    </article>
                  ))}

                  {visibleJobs.length === 0 && (
                    <div className="empty-state">
                      <Icon name="search" size={24} />
                      <h3>
                        {showSavedRoles
                          ? "No saved roles match these filters."
                          : "No sample roles match this filter set."}
                      </h3>
                      <p>
                        {showSavedRoles
                          ? "Save a role or clear the current filters to see your shortlist."
                          : "Remove one or more filters to widen the sample search."}
                      </p>
                      <Button
                        className="secondary-button"
                        onClick={() => {
                          setActiveFilters([])
                          setRoleTeamFilter(null)
                          setShowSavedRoles(false)
                        }}
                      >
                        Clear filters
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              <aside className="sidebar">
                <article className="team-spotlight">
                  <div className="sidebar-card-label">
                    <span>Example team</span>
                    <span>Sample profile</span>
                  </div>
                  <div className="spotlight-identity">
                    <div className="spotlight-mark">VE</div>
                    <div>
                      <h3>Vector Racing Engineering</h3>
                      <p>GT World Challenge · Germany</p>
                    </div>
                  </div>
                  <p className="spotlight-copy">
                    Illustrative GT engineering programme for the sample role
                    set.
                  </p>
                  <div className="team-facts">
                    <div>
                      <strong>
                        {allJobs.filter((job) => job.initials === "VR").length}
                      </strong>
                      <span>Sample roles</span>
                    </div>
                    <div>
                      <strong>—</strong>
                      <span>Members not tracked</span>
                    </div>
                    <div>
                      <strong>GT3</strong>
                      <span>Example series</span>
                    </div>
                  </div>
                  <Button
                    className="secondary-button full-width"
                    onClick={() => setActiveNav("Teams")}
                  >
                    View team profile
                    <Icon name="arrow" size={16} />
                  </Button>
                </article>

                <article className="deadline-card">
                  <div className="sidebar-card-label">
                    <span>Example race dates</span>
                    <Icon name="clock" size={15} />
                  </div>
                  <div className="deadline-list">
                    {demoEvents.slice(0, 3).map((event) => (
                      <div className="deadline-item" key={event.id}>
                        <div className="date-block">
                          <strong>{event.date}</strong>
                          <span>{event.month}</span>
                        </div>
                        <div>
                          <span>{event.series} · sample</span>
                          <h4>{event.venue}</h4>
                          <p>
                            {event.openRoles} example roles · deadline{" "}
                            {formatDate(event.deadline)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <Button
                    className="text-button"
                    onClick={() => setActiveNav("Race Calendar")}
                  >
                    View full race calendar
                    <Icon name="arrow" size={15} />
                  </Button>
                </article>

                <div className="alert-strip">
                  <Icon name="briefcase" size={18} />
                  <div>
                    <strong>Example search filter</strong>
                    <span>GT3 · Vehicle Dynamics</span>
                  </div>
                  <Button
                    className="text-button"
                    onClick={() => {
                      setActiveFilters(["GT3", "Vehicle Dynamics"])
                      setShowSavedRoles(false)
                      setRoleTeamFilter(null)
                      setActiveNav("Find Roles")
                    }}
                  >
                    Use filters
                  </Button>
                </div>
              </aside>
            </section>
          </div>
        )}
        {activeNav === "Teams" && (
          <TeamsView
            followed={data.followedTeamIds}
            roles={allJobs}
            teams={allTeams}
            onBrowseRoles={(team) => {
              setActiveFilters([])
              setShowSavedRoles(false)
              setRoleTeamFilter(team.name)
              setActiveNav("Find Roles")
            }}
            onToggleFollow={toggleTeamFollow}
          />
        )}
        {activeNav === "Talent" && (
          <TalentView
            contactedTalentIds={data.contactedTalentIds}
            onRequestContact={requestTalentContact}
            onToggleSave={toggleTalentSave}
            savedTalentIds={data.savedTalentIds}
          />
        )}
        {activeNav === "Race Calendar" && (
          <RaceCalendarView
            onToggleReminder={toggleEventReminder}
            reminders={data.eventReminders}
          />
        )}
        {activeNav === "Telemetry/Data" && <TelemetryView data={data} />}
        {activeNav === "My Applications" && (
          <ApplicationsView
            applications={data.applications}
            onFindRoles={() => {
              setShowSavedRoles(false)
              setRoleTeamFilter(null)
              setActiveNav("Find Roles")
            }}
            onUpdateNotes={updateApplicationNotes}
            onUpdateReminder={updateApplicationReminder}
            onUpdateStatus={updateApplicationStatus}
          />
        )}
      </main>

      {showModal && (
        <PostRoleModal
          onClose={() => setShowModal(false)}
          onSubmit={handlePostRole}
        />
      )}

      {appliedJob && (
        <section
          aria-labelledby="role-detail-title"
          className="role-drawer page-enter"
        >
          <div className="drawer-copy">
            <span>
              {appliedJob.series} · {appliedJob.category} · Illustrative listing
            </span>
            <strong id="role-detail-title">{appliedJob.title}</strong>
            <small>
              {appliedJob.team} · {appliedJob.base} · Apply by{" "}
              {appliedJob.deadline}
            </small>
            <p>{appliedJob.details}</p>
            <div className="meta-badges">
              <span>{appliedJob.location}</span>
              <span>{appliedJob.contract}</span>
              <span>Travel {appliedJob.travel}</span>
            </div>
            <p className="drawer-disclaimer">
              This example role is not a verified vacancy. Adding it below
              creates a private tracker entry only; no application is submitted.
            </p>
          </div>
          <Button
            className="primary-button"
            disabled={data.applications.some(
              (application) => application.jobId === appliedJob.id,
            )}
            onClick={() => applyToJob(appliedJob)}
          >
            {data.applications.some(
              (application) => application.jobId === appliedJob.id,
            )
              ? "Already in tracker"
              : "Add to application tracker"}
            <Icon name="arrow" size={14} />
          </Button>
          <Button
            aria-label="Close role details"
            className="save-button"
            onClick={() => setAppliedJob(null)}
          >
            <Icon name="x" size={14} />
          </Button>
        </section>
      )}
      {toast && (
        <div className="toast page-enter" role="status">
          <Icon name="check" size={16} />
          <span>{toast}</span>
          <Button onClick={() => setToast("")}>
            <Icon name="x" size={14} />
          </Button>
        </div>
      )}
    </div>
  )
}

export default App
