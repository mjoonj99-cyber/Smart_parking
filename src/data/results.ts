// Results of the project, copied from our Colab notebook outputs and reports.
// Nothing in this file is estimated: every value was printed by the notebook
// (or is a plain sum of printed values, marked "derived").

export const ML_COMPARISON = [
  { model: "Random Forest", accuracy: 94.11, best: true },
  { model: "Decision Tree", accuracy: 94.09 },
  { model: "KNN", accuracy: 93.56 },
  { model: "Logistic Regression", accuracy: 86.89 },
];
export const ML_BASELINE = 87.92; // always predicting "Available"

export const RF_FACTS = {
  originalRecords: 35717,
  removedRecords: 601,
  duplicates: 216,
  invalidReadings: 385,
  cleanRecords: 35116, // derived: 35,717 − 601
  carParks: 30,
  period: "October–December 2016",
  features: 34,
  split: "80 / 20 (stratified)",
  threshold: 0.85,
  availableShare: 87.92,
  fullShare: 12.08,
  accuracy: 94.11,
  correctFull: 627, // confusion matrix, test set
  correctAvailable: 5983,
};

export const FEATURES = [
  { name: "Hour", desc: { en: "hour of the reading (0–23)", ar: "ساعة القراءة (0–23)" } },
  { name: "DayOfWeek", desc: { en: "Monday = 0 … Sunday = 6", ar: "الاثنين = 0 … الأحد = 6" } },
  { name: "IsWeekend", desc: { en: "1 on Saturday and Sunday", ar: "1 يوم السبت والأحد" } },
  { name: "Capacity", desc: { en: "number of spaces in the car park", ar: "عدد الأماكن في الموقف" } },
  { name: "SystemCodeNumber_*", desc: { en: "one-hot car park ID (30 columns)", ar: "رقم الموقف بترميز One-hot (30 عمودًا)" } },
];

export const CNN_FACTS = {
  plates: 593,
  characters: 3827,
  classes: 27,
  trainPlates: 474,
  testPlates: 119,
  trainChars: 3053,
  testChars: 774,
  fitChars: 2584,
  valChars: 469,
  params: 620571,
  charAccuracy: 97.55,
  correctChars: 755,
  baseline: 8.14,
  plateAccuracy: 91.6,
  correctPlates: 109,
  macroF1: 0.978,
  macroPrecision: 0.977,
  macroRecall: 0.982,
  trainingSeconds: 38.2,
  epochsRun: 35,
  bestEpoch: 27,
  bestValAcc: 96.38,
  input: "64 × 32 × 1",
};

export const CNN_LAYERS = [
  { name: "Input", shape: "64×32×1", params: 0, kind: "input" },
  { name: "Augmentation", shape: "64×32×1", params: 0, kind: "aug" },
  { name: "Conv2D 32 + MaxPool", shape: "32×16×32", params: 320, kind: "conv" },
  { name: "Conv2D 64 + MaxPool", shape: "16×8×64", params: 18496, kind: "conv" },
  { name: "Conv2D 128 + MaxPool", shape: "8×4×128", params: 73856, kind: "conv" },
  { name: "Flatten + Dropout 0.4", shape: "4096", params: 0, kind: "dense" },
  { name: "Dense 128 + Dropout 0.3", shape: "128", params: 524416, kind: "dense" },
  { name: "Softmax", shape: "27 classes", params: 3483, kind: "out" },
];

// classification_report on the 774 test characters (precision, recall, f1, support)
export const CNN_REPORT: [string, number, number, number, number][] = [
  ["0", 0.918, 1.0, 0.957, 45], ["1", 0.964, 0.871, 0.915, 31], ["2", 1.0, 0.948, 0.973, 58],
  ["3", 0.969, 0.984, 0.976, 63], ["4", 0.944, 1.0, 0.971, 34], ["5", 1.0, 0.917, 0.957, 60],
  ["6", 1.0, 1.0, 1.0, 34], ["7", 0.98, 1.0, 0.99, 50], ["8", 1.0, 0.978, 0.989, 46],
  ["9", 0.971, 1.0, 0.986, 34], ["A", 1.0, 0.912, 0.954, 34], ["B", 1.0, 0.968, 0.984, 31],
  ["D", 1.0, 1.0, 1.0, 38], ["E", 1.0, 1.0, 1.0, 8], ["G", 1.0, 1.0, 1.0, 8],
  ["H", 1.0, 1.0, 1.0, 12], ["J", 0.964, 1.0, 0.982, 54], ["K", 1.0, 1.0, 1.0, 7],
  ["L", 1.0, 1.0, 1.0, 14], ["N", 0.957, 1.0, 0.978, 22], ["R", 1.0, 1.0, 1.0, 9],
  ["S", 1.0, 1.0, 1.0, 13], ["T", 1.0, 1.0, 1.0, 16], ["U", 1.0, 1.0, 1.0, 8],
  ["V", 1.0, 1.0, 1.0, 17], ["X", 1.0, 0.938, 0.968, 16], ["Z", 0.706, 1.0, 0.828, 12],
];

// Keras training log: epoch, accuracy, loss, val_accuracy, val_loss
export const CNN_TRAINING: [number, number, number, number, number][] = [
  [1, 0.0476, 3.2926, 0.1365, 3.1394], [2, 0.255, 2.811, 0.7015, 1.4033], [3, 0.4919, 1.9523, 0.8529, 0.6979],
  [4, 0.6413, 1.4377, 0.887, 0.4825], [5, 0.7113, 1.1294, 0.9232, 0.3597], [6, 0.7399, 0.9954, 0.9318, 0.332],
  [7, 0.7806, 0.8292, 0.9382, 0.2811], [8, 0.8077, 0.6895, 0.9488, 0.2597], [9, 0.8247, 0.6171, 0.951, 0.2419],
  [10, 0.8301, 0.6435, 0.936, 0.272], [11, 0.8526, 0.5504, 0.9488, 0.2385], [12, 0.8595, 0.516, 0.9467, 0.2135],
  [13, 0.8626, 0.5116, 0.9339, 0.2713], [14, 0.8649, 0.5101, 0.9467, 0.2379], [15, 0.8785, 0.4602, 0.951, 0.2036],
  [16, 0.8851, 0.4262, 0.9552, 0.2042], [17, 0.8928, 0.409, 0.9467, 0.2158], [18, 0.8878, 0.3905, 0.9467, 0.2358],
  [19, 0.9025, 0.3441, 0.9574, 0.2054], [20, 0.8916, 0.4186, 0.9382, 0.2693], [21, 0.8951, 0.3404, 0.9531, 0.197],
  [22, 0.8963, 0.3694, 0.9488, 0.2093], [23, 0.9067, 0.3162, 0.9616, 0.1951], [24, 0.9122, 0.299, 0.9467, 0.2008],
  [25, 0.9172, 0.2829, 0.951, 0.2241], [26, 0.9133, 0.3061, 0.951, 0.2047], [27, 0.9168, 0.2996, 0.9638, 0.1827],
  [28, 0.9125, 0.3036, 0.9595, 0.1865], [29, 0.9222, 0.2691, 0.9552, 0.1858], [30, 0.9222, 0.2629, 0.9488, 0.2201],
  [31, 0.9172, 0.2822, 0.9638, 0.1851], [32, 0.9218, 0.2421, 0.9467, 0.2278], [33, 0.9288, 0.226, 0.9531, 0.2092],
  [34, 0.9389, 0.2127, 0.9616, 0.197], [35, 0.9334, 0.2355, 0.9467, 0.2348],
];

// Character counts per class in the whole dataset (cell "CNN step 1")
export const CNN_CLASS_COUNTS: [string, number][] = [
  ["7", 276], ["3", 269], ["5", 263], ["J", 252], ["2", 245], ["0", 225], ["4", 225], ["9", 204], ["D", 199],
  ["8", 184], ["6", 181], ["B", 174], ["A", 165], ["1", 158], ["N", 109], ["X", 86], ["L", 72], ["Z", 72],
  ["V", 70], ["S", 66], ["T", 58], ["K", 49], ["H", 49], ["G", 48], ["R", 48], ["E", 43], ["U", 37],
];

export const DATASETS = {
  birmingham: { url: "https://archive.ics.uci.edu/dataset/482/parking+birmingham", name: "Parking Birmingham", source: "UCI Machine Learning Repository" },
  saudi: { url: "https://www.kaggle.com/datasets/riotulab/saudi-license-plate-characters", name: "Saudi License Plate Characters", source: "Kaggle" },
  digits: { url: "https://www.kaggle.com/datasets/aladdinss/license-plate-digits-classification-dataset", name: "License Plate Digits Classification", source: "Kaggle" },
};
