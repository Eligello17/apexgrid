export type Job = {
  id: number

  title: string

  team: string

  initials: string

  series: string

  category: string

  location: string

  base: string

  contract: string

  travel: string

  posted: string

  postedAt: string

  deadline: string

  details: string

  featured?: boolean
}

export type Team = {
  initials: string

  name: string

  series: string

  location: string

  roles: number

  focus: string

  description: string
}

export type TalentProfile = {
  id: string

  initials: string

  name: string

  role: string

  skills: string[]

  availability: string

  location: string

  experience: string
}

export type RaceEvent = {
  id: string

  date: string

  month: string

  venue: string

  series: string

  country: string

  openRoles: number

  deadline: string

  details: string
}

export type ApplicationStatus = "Applied" | "Team review" | "Interview" | "Offer" | "Declined"

export type ApplicationTimelineEntry = {
  label: string

  date: string
}

export type ApplicationRecord = {
  id: number

  jobId: number

  title: string

  team: string

  deadline: string

  status: ApplicationStatus

  updatedAt: string

  notes: string

  reminderDate: string

  timeline: ApplicationTimelineEntry[]
}

export type ActivityKind = "Saved role" | "Application" | "Followed team" | "Event reminder" | "Saved talent" | "Talent request"

export type ActivityRecord = {
  id: number

  kind: ActivityKind

  label: string

  date: string

  category: string
}

export type PersistentData = {
  theme: "light" | "dark"

  customJobs: Job[]

  savedJobIds: number[]

  savedTalentIds: string[]

  contactedTalentIds: string[]

  followedTeamIds: string[]

  eventReminders: string[]

  briefingSaved: boolean

  applications: ApplicationRecord[]

  activity: ActivityRecord[]
}

export const demoJobs: Job[] = [
  {
    id: 1,

    title: "Senior Vehicle Dynamics Engineer",

    team: "Vector Racing Engineering",

    initials: "VR",

    series: "GT3",

    category: "Vehicle Dynamics",

    location: "Trackside",

    base: "Munich, Germany",

    contract: "Full-time",

    travel: "60%",

    posted: "2 hours ago",

    postedAt: "2026-11-17T10:30:00.000Z",

    deadline: "18 Mar 2027",

    details:
      "Illustrative role brief for a vehicle dynamics engineer supporting simulator correlation, setup development and selected race-weekend operations.",

    featured: true,
  },

  {
    id: 2,

    title: "Race Operations Coordinator",

    team: "Northline Motorsport",

    initials: "NM",

    series: "WEC",

    category: "Race Ops",

    location: "Trackside",

    base: "Silverstone, UK",

    contract: "Permanent",

    travel: "80%",

    posted: "Today",

    postedAt: "2026-11-17T08:00:00.000Z",

    deadline: "25 Mar 2027",

    details:
      "Illustrative role brief covering event logistics, crew planning and coordination across a fictional endurance racing programme.",
  },

  {
    id: 3,

    title: "Performance Data Engineer",

    team: "Apex Performance Lab",

    initials: "AP",

    series: "Formula",

    category: "Telemetry / Data",

    location: "Base",

    base: "Brackley, UK",

    contract: "Full-time",

    travel: "35%",

    posted: "1 day ago",

    postedAt: "2026-11-16T08:00:00.000Z",

    deadline: "2 Apr 2027",

    details:
      "Illustrative role brief focused on data pipelines, telemetry review and concise performance reporting for a fictional single-seater programme.",
  },

  {
    id: 4,

    title: "No. 1 Race Mechanic",

    team: "Redline Competition",

    initials: "RC",

    series: "GT3",

    category: "Race Ops",

    location: "Trackside",

    base: "Cologne, Germany",

    contract: "Season",

    travel: "75%",

    posted: "2 days ago",

    postedAt: "2026-11-15T08:00:00.000Z",

    deadline: "9 Apr 2027",

    details:
      "Illustrative seasonal role brief for a senior mechanic supporting preparation, fault-finding and trackside vehicle operations.",
  },
]

export const demoTeams: Team[] = [
  {
    initials: "VR",

    name: "Vector Racing Engineering",

    series: "GT World Challenge",

    location: "Munich, Germany",

    roles: 1,

    focus: "Vehicle dynamics · Race engineering",

    description:
      "Illustrative independent GT engineering programme with a focus on vehicle performance and trackside engineering.",
  },

  {
    initials: "NM",

    name: "Northline Motorsport",

    series: "FIA WEC",

    location: "Silverstone, UK",

    roles: 1,

    focus: "Race operations · Strategy",

    description:
      "Illustrative endurance racing organisation focused on event operations and race strategy.",
  },

  {
    initials: "AP",

    name: "Apex Performance Lab",

    series: "Formula",

    location: "Brackley, UK",

    roles: 1,

    focus: "Telemetry · Performance data",

    description:
      "Illustrative performance group specialising in telemetry and data-led engineering.",
  },

  {
    initials: "RC",

    name: "Redline Competition",

    series: "GT3 / GT4",

    location: "Cologne, Germany",

    roles: 1,

    focus: "Workshop · Trackside mechanics",

    description:
      "Illustrative GT racing team supporting workshop preparation and event-weekend operations.",
  },
]

export const demoTalent: TalentProfile[] = [
  {
    id: "julian-weber",

    initials: "JW",

    name: "Julian Weber",

    role: "Data Engineer",

    skills: ["MoTeC", "Python", "GT3"],

    availability: "Available now",

    location: "Munich",

    experience:
      "Illustrative profile with experience in vehicle data workflows, telemetry review and race-weekend reporting.",
  },

  {
    id: "sofia-rossi",

    initials: "SR",

    name: "Sofia Rossi",

    role: "Race Strategist",

    skills: ["WEC", "Simulation", "Strategy"],

    availability: "From November 2027",

    location: "Milan",

    experience:
      "Illustrative profile focused on race strategy, scenario simulation and endurance-racing operations.",
  },

  {
    id: "liam-brooks",

    initials: "LB",

    name: "Liam Brooks",

    role: "Race Mechanic",

    skills: ["GT3", "LMP2", "Hydraulics"],

    availability: "Available now",

    location: "Oxford",

    experience:
      "Illustrative profile covering workshop preparation, hydraulic systems and trackside fault-finding.",
  },

  {
    id: "amira-khan",

    initials: "AK",

    name: "Amira Khan",

    role: "Performance Engineer",

    skills: ["MATLAB", "Driver-in-loop", "Analysis"],

    availability: "From November 2027",

    location: "Cologne",

    experience:
      "Illustrative profile focused on driver-in-loop analysis and performance engineering workflows.",
  },

  {
    id: "tom-meyer",

    initials: "TM",

    name: "Tom Meyer",

    role: "Vehicle Dynamics",

    skills: ["Dymola", "GT4", "Setup"],

    availability: "Available now",

    location: "Stuttgart",

    experience:
      "Illustrative profile covering vehicle modelling, setup development and GT-series operations.",
  },

  {
    id: "eva-costa",

    initials: "EC",

    name: "Eva Costa",

    role: "Team Coordinator",

    skills: ["Logistics", "FIA", "Travel"],

    availability: "Available now",

    location: "Barcelona",

    experience:
      "Illustrative profile focused on event logistics, travel coordination and team administration.",
  },
]

export const demoEvents: RaceEvent[] = [
  {
    id: "nurburgring-2027",

    date: "19–21",

    month: "MAR",

    venue: "Nürburgring",

    series: "GT World Challenge",

    country: "Germany",

    openRoles: 11,

    deadline: "15 Mar 2027",

    details:
      "Illustrative race-weekend entry. Dates, hiring windows and role counts are sample planning data, not an official championship calendar.",
  },

  {
    id: "bahrain-2027",

    date: "9–11",

    month: "APR",

    venue: "Bahrain",

    series: "FIA WEC",

    country: "Bahrain",

    openRoles: 7,

    deadline: "5 Apr 2027",

    details:
      "Illustrative race-weekend entry. Dates, hiring windows and role counts are sample planning data, not an official championship calendar.",
  },

  {
    id: "barcelona-2027",

    date: "1–3",

    month: "MAY",

    venue: "Barcelona",

    series: "Formula Regional",

    country: "Spain",

    openRoles: 3,

    deadline: "27 Apr 2027",

    details:
      "Illustrative race-weekend entry. Dates, hiring windows and role counts are sample planning data, not an official championship calendar.",
  },

  {
    id: "suzuka-2027",

    date: "15–17",

    month: "MAY",

    venue: "Suzuka",

    series: "GT World Challenge",

    country: "Japan",

    openRoles: 9,

    deadline: "11 May 2027",

    details:
      "Illustrative race-weekend entry. Dates, hiring windows and role counts are sample planning data, not an official championship calendar.",
  },

  {
    id: "abu-dhabi-2027",

    date: "4–6",

    month: "JUN",

    venue: "Abu Dhabi",

    series: "GT3 / GT4",

    country: "UAE",

    openRoles: 6,

    deadline: "31 May 2027",

    details:
      "Illustrative race-weekend entry. Dates, hiring windows and role counts are sample planning data, not an official championship calendar.",
  },
]

export const emptyPersistentData: PersistentData = {
  theme: "light",

  customJobs: [],

  savedJobIds: [],

  savedTalentIds: [],

  contactedTalentIds: [],

  followedTeamIds: [],

  eventReminders: [],

  briefingSaved: false,

  applications: [],

  activity: [],
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function stringArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : []
}

function numberArray(value: unknown): number[] {
  return Array.isArray(value)
    ? value.filter(
        (item): item is number =>
          typeof item === "number" && Number.isFinite(item),
      )
    : []
}

function isJob(value: unknown): value is Job {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    typeof value.title === "string" &&
    typeof value.team === "string" &&
    typeof value.initials === "string" &&
    typeof value.series === "string" &&
    typeof value.category === "string" &&
    typeof value.location === "string" &&
    typeof value.base === "string" &&
    typeof value.contract === "string" &&
    typeof value.travel === "string" &&
    typeof value.posted === "string" &&
    typeof value.postedAt === "string" &&
    typeof value.deadline === "string" &&
    typeof value.details === "string"
  )
}

function isApplication(value: unknown): value is ApplicationRecord {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    typeof value.jobId === "number" &&
    typeof value.title === "string" &&
    typeof value.team === "string" &&
    typeof value.deadline === "string" &&
    ["Applied", "Team review", "Interview", "Offer", "Declined"].includes(
      String(value.status),
    ) &&
    typeof value.updatedAt === "string" &&
    typeof value.notes === "string" &&
    typeof value.reminderDate === "string" &&
    Array.isArray(value.timeline) &&
    value.timeline.every(
      (entry) =>
        isRecord(entry) &&
        typeof entry.label === "string" &&
        typeof entry.date === "string",
    )
  )
}

function isActivity(value: unknown): value is ActivityRecord {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    [
      "Saved role",

      "Application",

      "Followed team",

      "Event reminder",

      "Saved talent",

      "Talent request",
    ].includes(String(value.kind)) &&
    typeof value.label === "string" &&
    typeof value.date === "string" &&
    typeof value.category === "string"
  )
}

export function readPersistentData(): {
  data: PersistentData
  error: string | null
} {
  if (typeof window === "undefined") {
    return { data: emptyPersistentData, error: null }
  }

  try {
    const raw = window.localStorage.getItem("apexgrid-platform-v1")

    if (!raw) return { data: emptyPersistentData, error: null }

    const parsed: unknown = JSON.parse(raw)

    if (!isRecord(parsed)) {
      return {
        data: emptyPersistentData,

        error: "Gespeicherte Daten waren ungültig und wurden zurückgesetzt.",
      }
    }

    return {
      data: {
        ...emptyPersistentData,

        theme: parsed.theme === "dark" ? "dark" : "light",

        customJobs: Array.isArray(parsed.customJobs)
          ? parsed.customJobs.filter(isJob)
          : [],

        savedJobIds: numberArray(parsed.savedJobIds),

        savedTalentIds: stringArray(parsed.savedTalentIds),

        contactedTalentIds: stringArray(parsed.contactedTalentIds),

        followedTeamIds: stringArray(parsed.followedTeamIds),

        eventReminders: stringArray(parsed.eventReminders),

        briefingSaved: parsed.briefingSaved === true,

        applications: Array.isArray(parsed.applications)
          ? parsed.applications.filter(isApplication)
          : [],

        activity: Array.isArray(parsed.activity)
          ? parsed.activity.filter(isActivity)
          : [],
      },

      error: null,
    }
  } catch (error) {
    console.error("Could not read ApexGrid local data.", error)

    return {
      data: emptyPersistentData,

      error: "Lokale Daten konnten nicht gelesen werden.",
    }
  }
}
