
/* NBSC CAMPUS DATA
   Geographic coordinates for Leaflet.js.
   Coordinates are initial estimates based on the
   official NBSC Site Development Plan.
*/

const CATEGORIES = {
  academic: {
    label: "Academic Buildings",
    icon: "🏫",
    color: "#1b3a6b"
  },
  admin: {
    label: "Administration Offices",
    icon: "🏢",
    color: "#8a6d1d"
  },
  lab: {
    label: "Computer Laboratories",
    icon: "💻",
    color: "#0f766e"
  },
  library: {
    label: "Library",
    icon: "📚",
    color: "#7c3aed"
  },
  classroom: {
    label: "Classrooms",
    icon: "🎓",
    color: "#2563eb"
  },
  restroom: {
    label: "Restrooms",
    icon: "🚻",
    color: "#475569"
  },
  canteen: {
    label: "Canteen",
    icon: "🍽️",
    color: "#c2410c"
  },
  student: {
    label: "Student Facilities",
    icon: "🏀",
    color: "#15803d"
  },
  other: {
    label: "Other Campus Facilities",
    icon: "📍",
    color: "#b91c1c"
  }
};

const LOCATIONS = [

  {
    id: "gate",
    number: 14,
    name: "Entrance Gate",
    category: "other",
    lat: 8.360339,
    lng: 124.868276,
    building: "Entrance Gate",
    desc: "Main entry point for students, staff and visitors.",
    facilities: ["Guard post", "Visitor entry"]
  },

  {
    id: "oval",
    number: 15,
    name: "Oval",
    category: "student",
    lat: 8.359970,
    lng: 124.868487,
    building: "Oval",
    desc: "Track and field oval used for PE classes, sports and school events.",
    facilities: ["Running track", "Open field", "Event grounds"]
  },

  {
    id: "court",
    number: 13,
    name: "Covered Court",
    category: "student",
    lat: 8.359868,
    lng: 124.868813,
    building: "Covered Court",
    desc: "Multi-purpose covered court for sports, assemblies and programs.",
    facilities: ["Basketball court", "Stage", "Bleachers"]
  },

  {
    id: "library",
    number: 2,
    name: "Library Complex Building",
    category: "library",
    lat: 8.359497,
    lng: 124.868322,
    building: "Library Complex Building",
    desc: "Quiet study space with books, references and reading areas.",
    facilities: ["Books & references", "Study tables", "Computers"]
  },

  {
    id: "clinic",
    number: 3,
    name: "Clinic",
    category: "other",
    lat: 8.359475,
    lng: 124.868511,
    building: "Clinic",
    desc: "First-aid and basic health services for the campus community.",
    facilities: ["First aid", "Rest beds"]
  },

  {
    id: "ba-south",
    number: 4,
    name: "Business Administration Building",
    category: "academic",
    lat: 8.359436,
    lng: 124.868696,
    building: "Business Administration Building",
    desc: "Classrooms for Business Administration programs.",
    facilities: ["Lecture rooms", "Faculty room"]
  },

  {
    id: "ba-north",
    number: 1,
    name: "SWDC Building",
    category: "academic",
    lat: 8.359945,
    lng: 124.868159,
    building: "SWDC Building",
    desc: "Large building on the west side of the campus.",
    facilities: ["Classrooms", "Offices"]
  },

  {
    id: "supply",
    number: 5,
    name: "Supply Office Building",
    category: "admin",
    lat: 8.359544,
    lng: 124.868836,
    building: "Supply Office Building",
    desc: "Handles school supplies, equipment and property records.",
    facilities: ["Supply counter", "Storage"]
  },

  {
    id: "osg",
    number: 6,
    name: "GSO and GAD Office",
    category: "admin",
    lat: 8.359414,
    lng: 124.868989,
    building: "GSO and GAD Office",
    desc: "General services and gender and development office.",
    facilities: ["Office", "Meeting room"]
  },

  {
    id: "ccs-lab",
    number: 7,
    name: "CCS and IT and Child Minding",
    category: "lab",
    lat: 8.359544,
    lng: 124.869007,
    building: "CCS and IT and Child Minding",
    desc: "Computer laboratories and child minding center.",
    facilities: ["Computer Lab 1", "Computer Lab 2", "Child minding"]
  },

  {
    id: "avr-a",
    number: "8b",
    name: "AVR",
    category: "classroom",
    lat: 8.359672,
    lng: 124.869026,
    building: "AVR",
    desc: "Audio-visual room for presentations and seminars.",
    facilities: ["Projector", "Sound system"]
  },

  {
    id: "science",
    number: "8a",
    name: "Science Lab and NSTP",
    category: "academic",
    lat: 8.359746,
    lng: 124.869038,
    building: "Science Lab and NSTP",
    desc: "Science laboratory and NSTP office.",
    facilities: ["Science laboratory", "NSTP office"]
  },

  {
    id: "ccs-bldg",
    number: 9,
    name: "CCS Building",
    category: "academic",
    lat: 8.359872,
    lng: 124.869062,
    building: "CCS Building",
    desc: "Classrooms and offices of the College of Computer Studies.",
    facilities: ["Classrooms", "Faculty room"]
  },

  {
    id: "ccs",
    number: 10,
    name: "TEP Building",
    category: "academic",
    lat: 8.360041,
    lng: 124.869094,
    building: "TEP Building",
    desc: "Classrooms and offices of the TEP department.",
    facilities: ["Classrooms", "Faculty room"]
  },

  {
    id: "canteen-1",
    number: 11,
    name: "CAB Building",
    category: "academic",
    lat: 8.360239,
    lng: 124.869140,
    building: "CAB Building",
    desc: "Academic building on the east side of the campus.",
    facilities: ["Classrooms"]
  },

  {
    id: "canteen-2",
    number: 17,
    name: "Bank House",
    category: "other",
    lat: 8.359639,
    lng: 124.868031,
    building: "Bank House",
    desc: "Bank house on the west side of the campus.",
    facilities: ["Bank services"]
  },

  {
    id: "canteen-3",
    number: 16,
    name: "Canteen",
    category: "canteen",
    lat: 8.359586,
    lng: 124.868613,
    building: "Canteen",
    desc: "Canteen beside the oval, close to the library complex.",
    facilities: ["Meals", "Snacks", "Seating area"]
  },

  {
    id: "tbldg",
    number: 12,
    name: "IT Building",
    category: "classroom",
    lat: 8.360337,
    lng: 124.868802,
    building: "IT Building",
    desc: "Classroom building at the north end of the campus.",
    facilities: ["Classrooms"]
  },

  {
    id: "pccd",
    number: 18,
    name: "PCOO Building",
    category: "academic",
    lat: 8.359126,
    lng: 124.868540,
    building: "PCOO Building",
    desc: "Large multi-wing building at the south end of the campus.",
    facilities: ["Classrooms", "Offices", "Hall"]
  },

  {
    id: "oldcr",
    number: 19,
    name: "Old CR",
    category: "restroom",
    lat: 8.359337,
    lng: 124.868999,
    building: "Old CR",
    desc: "Comfort rooms near the GSO and GAD Office.",
    facilities: ["Restrooms"]
  }

];
