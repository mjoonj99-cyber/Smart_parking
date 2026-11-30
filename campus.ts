// Campus road network and scenery.
// The graph is the same one used in our Colab notebook (cell 12): same nodes, same roads,
// same coordinates (1 unit = 1 metre). Only the y axis is flipped for screen drawing,
// so A-Star in this app returns exactly the notebook distances (800 / 850 / 900 / 1000 m).

export type LotId = "south" | "west" | "multi" | "north";

export interface GraphNode {
  id: string;
  x: number;
  y: number;
  roundabout?: boolean;
}

export interface Road {
  a: string;
  b: string;
  name: string;
  nameAr: string;
  main?: boolean;
}

export const NODES: Record<string, GraphNode> = {
  Driver: { id: "Driver", x: 100, y: 600 },
  J1: { id: "J1", x: 300, y: 600 },
  J2: { id: "J2", x: 300, y: 300 },
  J3: { id: "J3", x: 550, y: 600, roundabout: true },
  J4: { id: "J4", x: 550, y: 300 },
  J5: { id: "J5", x: 550, y: 800 },
  J6: { id: "J6", x: 750, y: 450 },
  J7: { id: "J7", x: 300, y: 100 },
  "gate:south": { id: "gate:south", x: 700, y: 800 },
  "gate:multi": { id: "gate:multi", x: 950, y: 450 },
  "gate:north": { id: "gate:north", x: 700, y: 100 },
  "gate:west": { id: "gate:west", x: 150, y: 100 },
};

export const ROADS: Road[] = [
  { a: "Driver", b: "J1", name: "University Ave", nameAr: "شارع الجامعة", main: true },
  { a: "J1", b: "J3", name: "University Ave", nameAr: "شارع الجامعة", main: true },
  { a: "J1", b: "J2", name: "College Rd", nameAr: "طريق الكليات", main: true },
  { a: "J2", b: "J7", name: "College Rd", nameAr: "طريق الكليات", main: true },
  { a: "J3", b: "J6", name: "Innovation Dr", nameAr: "طريق الابتكار", main: true },
  { a: "J6", b: "gate:multi", name: "Innovation Dr", nameAr: "طريق الابتكار", main: true },
  { a: "J3", b: "J4", name: "Science Blvd", nameAr: "شارع العلوم", main: true },
  { a: "J3", b: "J5", name: "Science Blvd", nameAr: "شارع العلوم", main: true },
  { a: "J2", b: "J4", name: "Library St", nameAr: "شارع المكتبة" },
  { a: "J4", b: "J6", name: "Lab Lane", nameAr: "ممر المختبرات" },
  { a: "J4", b: "gate:north", name: "North Access", nameAr: "مدخل المواقف الشمالية" },
  { a: "J5", b: "gate:south", name: "South Access", nameAr: "مدخل المواقف الجنوبية" },
  { a: "J7", b: "gate:west", name: "West Access", nameAr: "مدخل المواقف الغربية" },
];

export const START_NODE = "Driver";

export interface LotGeometry {
  id: LotId;
  name: string;
  short: string;
  nameAr: string;
  shortAr: string;
  gate: string; // graph node of the smart gate
  rect: { x: number; y: number; w: number; h: number };
  labelAt: { x: number; y: number };
  birminghamId: string; // real car park behind the prediction
  kind: "surface" | "building";
  rows: number; // interior layout
  perRow: number;
  levels: number;
}

export const LOTS: LotGeometry[] = [
  {
    id: "south", name: "South Parking", nameAr: "المواقف الجنوبية", shortAr: "الجنوبية", short: "South", gate: "gate:south",
    rect: { x: 712, y: 738, w: 168, h: 124 }, labelAt: { x: 796, y: 884 },
    birminghamId: "BHMNCPNHS01", kind: "surface", rows: 4, perRow: 12, levels: 1,
  },
  {
    id: "west", name: "West Parking", nameAr: "المواقف الغربية", shortAr: "الغربية", short: "West", gate: "gate:west",
    rect: { x: -32, y: 38, w: 170, h: 124 }, labelAt: { x: 53, y: 182 },
    birminghamId: "Others-CCCPS135a", kind: "surface", rows: 4, perRow: 10, levels: 1,
  },
  {
    id: "multi", name: "Multi-Level Parking", nameAr: "مواقف متعددة الطوابق", shortAr: "متعددة الطوابق", short: "Multi-Level", gate: "gate:multi",
    rect: { x: 962, y: 378, w: 136, h: 144 }, labelAt: { x: 1030, y: 544 },
    birminghamId: "BHMBCCMKT01", kind: "building", rows: 4, perRow: 14, levels: 3,
  },
  {
    id: "north", name: "North Parking", nameAr: "المواقف الشمالية", shortAr: "الشمالية", short: "North", gate: "gate:north",
    rect: { x: 712, y: 38, w: 176, h: 124 }, labelAt: { x: 800, y: 182 },
    birminghamId: "BHMBCCSNH01", kind: "surface", rows: 4, perRow: 14, levels: 1,
  },
];

export const LOT_BY_ID: Record<LotId, LotGeometry> = Object.fromEntries(
  LOTS.map((l) => [l.id, l])
) as Record<LotId, LotGeometry>;

export const capacityOf = (l: LotGeometry) => l.rows * l.perRow * l.levels;

export interface Building {
  x: number; y: number; w: number; h: number; name: string; nameAr?: string; tone?: "warm" | "cool" | "mosque";
}

export const BUILDINGS: Building[] = [
  { x: 328, y: 334, w: 196, h: 112, name: "College of Computing", nameAr: "كلية الحاسبات", tone: "cool" },
  { x: 328, y: 470, w: 120, h: 96, name: "Central Library", nameAr: "المكتبة المركزية" },
  { x: 462, y: 470, w: 62, h: 96, name: "Cafe", nameAr: "مقهى", tone: "warm" },
  { x: 574, y: 382, w: 54, h: 128, name: "Labs", nameAr: "المختبرات", tone: "cool" },
  { x: 322, y: 636, w: 196, h: 102, name: "Student Center", nameAr: "مركز الطلاب", tone: "warm" },
  { x: 128, y: 336, w: 140, h: 118, name: "Administration", nameAr: "الإدارة" },
  { x: 150, y: 482, w: 96, h: 74, name: "Mosque", nameAr: "المسجد", tone: "mosque" },
  { x: 330, y: 132, w: 176, h: 120, name: "Lecture Halls", nameAr: "القاعات الدراسية" },
  { x: 584, y: 636, w: 132, h: 98, name: "Medical Clinic", nameAr: "العيادة", tone: "cool" },
  { x: 790, y: 560, w: 156, h: 132, name: "Sports Hall", nameAr: "الصالة الرياضية", tone: "warm" },
  { x: 790, y: 196, w: 148, h: 136, name: "Research Center", nameAr: "مركز الأبحاث", tone: "cool" },
  { x: 120, y: 650, w: 70, h: 92, name: "Housing A", nameAr: "سكن أ" },
  { x: 206, y: 650, w: 70, h: 92, name: "Housing B", nameAr: "سكن ب" },
  { x: 120, y: 770, w: 156, h: 84, name: "Housing C", nameAr: "سكن ج" },
  { x: 334, y: 770, w: 180, h: 88, name: "Engineering", nameAr: "كلية الهندسة", tone: "cool" },
];

export const LAWNS = [
  { x: 316, y: 318, w: 222, h: 264, r: 18 },
  { x: 112, y: 320, w: 172, h: 266, r: 18 },
  { x: 316, y: 618, w: 220, h: 168, r: 18 },
  { x: 318, y: 116, w: 214, h: 170, r: 18 },
  { x: 770, y: 540, w: 200, h: 176, r: 18 },
  { x: 770, y: 180, w: 200, h: 172, r: 18 },
  { x: 108, y: 630, w: 180, h: 240, r: 18 },
];

export const WORLD = { minX: -60, minY: -20, maxX: 1140, maxY: 920 };
