/** Everything on the nine major pages. Edit the words, jobs and companies here. */
export type Major = {
  slug: string;
  name: string;
  tag: string;
  work: [title: string, text: string][];
  /** Median US pay from the Bureau of Labor Statistics, see PAY_SOURCE */
  pay: string;
  classes: string;
  jobs: string[];
  companies: [name: string, url: string][];
  look: "red" | "orange" | "sky" | "blue";
};

export const PAY_DATE = "May 2025";
export const PAY_SOURCE = "https://www.bls.gov/ooh/architecture-and-engineering/home.htm";

/** Page colors. Every text and background pair passes WCAG AA contrast. */
export const LOOKS = {
  red: { bg: "#1A0904", hero: "#A82E02", heroText: "#ffffff", line: "#BC4A22", accent: "#FF8A5E" },
  orange: { bg: "#1F0E05", hero: "#FF652F", heroText: "#001433", line: "#FF8052", accent: "#FF8A5E" },
  sky: { bg: "#04202B", hero: "#72A9BE", heroText: "#001433", line: "#8ABACC", accent: "#9CD0E3" },
  blue: { bg: "#001433", hero: "#0063B0", heroText: "#ffffff", line: "#1470B8", accent: "#7CC0F5" },
};

export const MAJORS: Major[] = [
  {
    slug: "civil",
    name: "Civil",
    look: "red",
    tag: "You design what everybody else drives on, lives in and drinks from.",
    work: [
      ["Roads and bridges", "Move people without the traffic, and keep it standing in an earthquake."],
      ["Water", "Pipes, dams and treatment plants that get clean water to a city."],
      ["Buildings", "Work out the loads so a tower stays up."],
    ],
    pay: "$100,840",
    classes: "Calculus, physics, statics, strength of materials, surveying.",
    jobs: ["Civil engineering intern", "Field engineer", "Project engineer", "Estimator", "Structural engineer", "Transportation engineer"],
    companies: [
      ["AECOM", "https://aecom.com"],
      ["Skanska", "https://usa.skanska.com"],
      ["Kiewit", "https://kiewit.com"],
      ["Granite", "https://graniteconstruction.com"],
      ["Walsh Group", "https://walshgroup.com"],
      ["LA Metro", "https://metro.net"],
    ],
  },
  {
    slug: "mechanical",
    name: "Mechanical",
    look: "orange",
    tag: "If it moves, heats up or cools down, it is yours.",
    work: [
      ["Machines", "Design parts, test them, break them, then make them better."],
      ["Heat and energy", "Engines, air conditioning and keeping electronics cool."],
      ["Robots", "Arms, drones and anything with a motor."],
    ],
    pay: "$104,110",
    classes: "Calculus, physics, statics, dynamics, thermodynamics, CAD.",
    jobs: ["Mechanical engineering intern", "Design engineer", "Manufacturing engineer", "Test engineer", "HVAC engineer", "Robotics engineer"],
    companies: [
      ["Honeywell", "https://www.honeywell.com"],
      ["SpaceX", "https://www.spacex.com"],
      ["Northrop Grumman", "https://www.northropgrumman.com"],
      ["Boeing", "https://www.boeing.com"],
      ["Tesla", "https://www.tesla.com"],
      ["Medtronic", "https://www.medtronic.com"],
    ],
  },
  {
    slug: "electrical",
    name: "Electrical",
    look: "sky",
    tag: "You move power and signals, from a phone chip to a whole city.",
    work: [
      ["Power", "Get electricity from a solar farm to somebody's outlet."],
      ["Circuits", "Design the boards inside just about everything."],
      ["Signals", "Radio, radar and wireless."],
    ],
    pay: "$125,040",
    classes: "Calculus, physics, circuits, differential equations, programming.",
    jobs: ["Electrical engineering intern", "Power systems engineer", "Hardware engineer", "Controls engineer", "RF engineer", "Test engineer"],
    companies: [
      ["Honeywell", "https://www.honeywell.com"],
      ["LADWP", "https://www.ladwp.com"],
      ["Southern California Edison", "https://www.sce.com"],
      ["Northrop Grumman", "https://www.northropgrumman.com"],
      ["RTX", "https://www.rtx.com"],
      ["Siemens", "https://www.siemens.com"],
    ],
  },
  {
    slug: "computer",
    name: "Computer",
    look: "blue",
    tag: "Half hardware, half code. You build the thing the software runs on.",
    work: [
      ["Chips", "Design processors and the logic inside them."],
      ["Embedded systems", "The tiny computers in cars, watches and satellites."],
      ["Hardware meets software", "Write the code that talks straight to the machine."],
    ],
    pay: "$161,740",
    classes: "Calculus, physics, C++, digital logic, circuits, data structures.",
    jobs: ["Computer engineering intern", "Embedded systems engineer", "Firmware engineer", "FPGA engineer", "Hardware engineer", "Verification engineer"],
    companies: [
      ["NVIDIA", "https://www.nvidia.com"],
      ["Apple", "https://www.apple.com"],
      ["Intel", "https://www.intel.com"],
      ["Qualcomm", "https://www.qualcomm.com"],
      ["AMD", "https://www.amd.com"],
      ["NASA JPL", "https://www.jpl.nasa.gov"],
    ],
  },
  {
    slug: "chemical",
    name: "Chemical",
    look: "red",
    tag: "Take something that works in a beaker and make it work for millions of people.",
    work: [
      ["Medicine", "Scale a drug from the lab to a factory."],
      ["Energy", "Fuels, batteries and cleaner ways to make both."],
      ["Everyday stuff", "Food, soap, plastic and paint all start here."],
    ],
    pay: "$125,040",
    classes: "Chemistry, organic chemistry, calculus, thermodynamics, fluids.",
    jobs: ["Chemical engineering intern", "Process engineer", "Quality engineer", "Production engineer", "Bioprocess engineer", "Safety engineer"],
    companies: [
      ["Amgen", "https://www.amgen.com"],
      ["Chevron", "https://www.chevron.com"],
      ["Procter & Gamble", "https://us.pg.com"],
      ["Dow", "https://www.dow.com"],
      ["Air Products", "https://www.airproducts.com"],
      ["Kite Pharma", "https://www.kitepharma.com"],
    ],
  },
  {
    slug: "aerospace",
    name: "Aerospace",
    look: "orange",
    tag: "Planes, rockets, satellites. And a lot of it gets built right here in LA.",
    work: [
      ["Aircraft", "Shape a wing, then prove it flies."],
      ["Rockets", "Get off the ground and, these days, land again."],
      ["Satellites", "Build something nobody can go fix."],
    ],
    pay: "$134,960",
    classes: "Calculus, physics, statics, dynamics, fluids, programming.",
    jobs: ["Aerospace engineering intern", "Propulsion engineer", "Structures engineer", "Flight test engineer", "Avionics engineer", "Systems engineer"],
    companies: [
      ["NASA JPL", "https://www.jpl.nasa.gov"],
      ["SpaceX", "https://www.spacex.com"],
      ["Northrop Grumman", "https://www.northropgrumman.com"],
      ["Boeing", "https://www.boeing.com"],
      ["Lockheed Martin", "https://www.lockheedmartin.com"],
      ["Blue Origin", "https://www.blueorigin.com"],
    ],
  },
  {
    slug: "biomedical",
    name: "Biomedical",
    look: "sky",
    tag: "Engineering for the human body.",
    work: [
      ["Devices", "Pacemakers, insulin pumps and heart valves."],
      ["Prosthetics", "Give somebody their hand back."],
      ["Imaging", "Machines that see inside you without cutting."],
    ],
    pay: "$109,370",
    classes: "Biology, chemistry, calculus, physics, circuits, anatomy.",
    jobs: ["Biomedical engineering intern", "Medical device engineer", "Quality engineer", "Clinical engineer", "Research associate", "Regulatory specialist"],
    companies: [
      ["Medtronic", "https://www.medtronic.com"],
      ["Edwards Lifesciences", "https://www.edwards.com"],
      ["Abbott", "https://www.abbott.com"],
      ["Boston Scientific", "https://www.bostonscientific.com"],
      ["Stryker", "https://www.stryker.com"],
      ["Amgen", "https://www.amgen.com"],
    ],
  },
  {
    slug: "environmental",
    name: "Environmental",
    look: "blue",
    tag: "Clean air, clean water and cleaning up what people left behind.",
    work: [
      ["Water", "Treat it, recycle it and keep it safe to drink."],
      ["Air", "Track pollution and cut it down."],
      ["Cleanup", "Turn a contaminated lot into something people can use."],
    ],
    pay: "$107,110",
    classes: "Chemistry, biology, calculus, physics, fluids, geology.",
    jobs: ["Environmental engineering intern", "Water resources engineer", "Air quality engineer", "Remediation engineer", "Sustainability analyst", "Compliance specialist"],
    companies: [
      ["Tetra Tech", "https://www.tetratech.com"],
      ["Jacobs", "https://www.jacobs.com"],
      ["AECOM", "https://aecom.com"],
      ["Stantec", "https://www.stantec.com"],
      ["California Water Boards", "https://www.waterboards.ca.gov"],
      ["US EPA", "https://www.epa.gov"],
    ],
  },
  {
    slug: "industrial",
    name: "Industrial",
    look: "red",
    tag: "Everybody else builds the thing. You make the whole operation run better.",
    work: [
      ["Factories", "Find the slow step and fix it."],
      ["Supply chains", "Get the right part to the right place on time."],
      ["People", "Make jobs safer and less of a pain."],
    ],
    pay: "$102,440",
    classes: "Calculus, statistics, physics, economics, programming.",
    jobs: ["Industrial engineering intern", "Process improvement engineer", "Supply chain analyst", "Manufacturing engineer", "Quality engineer", "Operations analyst"],
    companies: [
      ["Honeywell", "https://www.honeywell.com"],
      ["Boeing", "https://www.boeing.com"],
      ["Amazon", "https://www.amazon.jobs"],
      ["UPS", "https://www.ups.com"],
      ["Disney", "https://www.disneycareers.com"],
      ["Toyota", "https://www.toyota.com"],
    ],
  },
];

/** For the majors dropdowns and filters: the nine, plus everybody else */
export const FIELDS = [...MAJORS.map((m) => ({ key: m.slug, label: m.name })), { key: "other", label: "Other majors" }];

export function isField(key: string) {
  return FIELDS.some((f) => f.key === key);
}

export function majorLabel(field: string | null, other?: string | null) {
  const m = MAJORS.find((x) => x.slug === field);
  return m ? `${m.name} Engineering` : other || "";
}
