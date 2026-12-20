'use client';

import React, { useState, useMemo, ChangeEvent, useEffect } from 'react';
import { BookOpen, User, Calendar, RotateCcw, LogOut, Home, History, Trash2, Compass, ArrowRight, Download } from 'lucide-react';

// --- TYPES ---

interface SystemMap {
  [key: string]: number;
}

interface Inputs {
  day: string;
  month: string;
  year: string;
  birthName: string;
  schoolName: string;
  currentName: string;
  houseNumber: string;
}

interface HistoryEntry {
  id: string;
  inputs: Inputs;
  result: CalculationResult;
  createdAt: string;
}

interface ReportItem {
  id: number;
  name: string;
  val: number | number[] | string;
  desc: string;
  calculation?: string;
}

interface TransitLetter {
  letter: string;
  value: number;
}

interface TransitYear {
  age: number;
  year: number;
  physical: TransitLetter | null;
  mental: TransitLetter | null;
  spiritual: TransitLetter | null;
  hiddenEssence: number;
  essence: number;
}

interface Milestone {
  step: number;
  letter: string;
  startYear: number;
  overtone: number;
  milestoneYear: number;
}

interface ExpressionComponent {
  name: string;
  count: number;
  strength: 'Strong' | 'Average' | 'Weak';
}

interface PsychomatrixLine {
  name: string;
  description: string;
  count: number;
}

interface BridgeNumber {
  name: string;
  description: string;
  leftLabel: string;
  leftValue: number;
  rightLabel: string;
  rightValue: number;
  value: number;
  leftCalculation?: string;
  rightCalculation?: string;
}

interface CalculationResult {
  items: ReportItem[];
  currentAge: number;
  highlightYear: number;
  transitYears: TransitYear[];
  energyCode: string;
  energyCodeTotal: number;
  energyCodeNumber: number;
  milestones: Milestone[];
  redLetterAges: { name: string; ages: number[] }[];
  overlappingAges: number[];
  significantAgeRuns: number[][];
  expressionComponents: ExpressionComponent[];
  psychomatrix: {
    workingNumbers: number[];
    digitString: string;
    counts: number[];
    lines: PsychomatrixLine[];
  };
  energyRealms: {
    letters: { letter: string; value: number; realm: string; attribute: string }[];
    realms: { name: string; total: number; reduced: number }[];
    attributes: { name: string; total: number; reduced: number }[];
  };
  bridges: BridgeNumber[];
  houseNumber: { input: string; total: number; number: number } | null;
}

interface NameParts {
  first: string;
  middle: string;
  last: string;
}

// --- CONSTANTS & DATA ---

// Pythagorean System: 1-9 (Sequential)
const PYTHAGOREAN: Record<number, string[]> = {
  1: ['A', 'J', 'S'],
  2: ['B', 'K', 'T'],
  3: ['C', 'L', 'U'],
  4: ['D', 'M', 'V'],
  5: ['E', 'N', 'W'],
  6: ['F', 'O', 'X'],
  7: ['G', 'P', 'Y'],
  8: ['H', 'Q', 'Z'],
  9: ['I', 'R']
};

// Chaldean System: 1-8 (Vibrational, No 9)
const CHALDEAN: Record<number, string[]> = {
  1: ['A', 'I', 'J', 'Q', 'Y'],
  2: ['B', 'K', 'R'],
  3: ['C', 'G', 'L', 'S'],
  4: ['D', 'M', 'T'],
  5: ['E', 'H', 'N', 'X'],
  6: ['U', 'V', 'W'],
  7: ['O', 'Z'],
  8: ['F', 'P']
};

const EXPRESSION_STYLES: Record<string, string> = {
  D: 'Physical', E: 'Physical', M: 'Physical', P: 'Physical', W: 'Physical',
  A: 'Mental', G: 'Mental', H: 'Mental', J: 'Mental', L: 'Mental', N: 'Mental', Q: 'Mental', V: 'Mental',
  B: 'Emotional', I: 'Emotional', O: 'Emotional', R: 'Emotional', S: 'Emotional', T: 'Emotional', X: 'Emotional', Z: 'Emotional',
  C: 'Intuitive', F: 'Intuitive', K: 'Intuitive', U: 'Intuitive', Y: 'Intuitive'
};

const ENERGY_REALMS: Record<string, { realm: string; attribute: string }> = {
  E: { realm: 'Action', attribute: 'Creative' },
  W: { realm: 'Action', attribute: 'Adaptability' },
  D: { realm: 'Action', attribute: 'Grounded' },
  M: { realm: 'Action', attribute: 'Grounded' },
  A: { realm: 'Intelligence', attribute: 'Creative' },
  H: { realm: 'Intelligence', attribute: 'Adaptability' },
  J: { realm: 'Intelligence', attribute: 'Adaptability' },
  N: { realm: 'Intelligence', attribute: 'Adaptability' },
  P: { realm: 'Intelligence', attribute: 'Adaptability' },
  G: { realm: 'Intelligence', attribute: 'Grounded' },
  L: { realm: 'Intelligence', attribute: 'Grounded' },
  I: { realm: 'Feelings', attribute: 'Creative' },
  O: { realm: 'Feelings', attribute: 'Creative' },
  R: { realm: 'Feelings', attribute: 'Creative' },
  Z: { realm: 'Feelings', attribute: 'Creative' },
  B: { realm: 'Feelings', attribute: 'Adaptability' },
  S: { realm: 'Feelings', attribute: 'Adaptability' },
  T: { realm: 'Feelings', attribute: 'Adaptability' },
  X: { realm: 'Feelings', attribute: 'Adaptability' },
  K: { realm: 'Higher Self', attribute: 'Creative' },
  F: { realm: 'Higher Self', attribute: 'Adaptability' },
  Q: { realm: 'Higher Self', attribute: 'Adaptability' },
  U: { realm: 'Higher Self', attribute: 'Adaptability' },
  Y: { realm: 'Higher Self', attribute: 'Adaptability' },
  C: { realm: 'Higher Self', attribute: 'Grounded' },
  V: { realm: 'Higher Self', attribute: 'Grounded' }
};

const VOWELS: string[] = ['A', 'E', 'I', 'O', 'U'];
const EXPRESSION_COMPONENT_NAMES = ['Physical', 'Mental', 'Emotional', 'Intuitive'];
const REPORT_SECTIONS = [
  ['calculation-tables', 'Calculation tables'],
  ['core-numbers', 'Core numbers'],
  ['annual-cycles', 'Annual cycles'],
  ['name-patterns', 'Name patterns'],
  ['psychomatrix', 'Psychomatrix'],
  ['bridge-numbers', 'Bridge numbers'],
  ['home-number', 'Home number'],
] as const;
const CORE_CALCULATION_METHODS: Record<number, string> = {
  1: 'Birth date · no letter chart',
  2: 'Pythagorean letter values',
  3: 'Chaldean letter values',
  4: 'Pythagorean letter values',
  5: 'Chaldean letter values',
  6: 'Pythagorean letter values + birth date',
  7: 'Chaldean letter values + birth date',
  8: 'Pythagorean letter values',
  9: 'Chaldean letter values',
  10: 'Pythagorean letter values',
  11: 'Chaldean letter values',
  12: 'Pythagorean letter values',
  13: 'Chaldean letter values',
  14: 'Pythagorean letter values',
  15: 'Chaldean letter values',
  16: 'Pythagorean letter values',
  17: 'Chaldean letter values',
  18: 'Pythagorean letter values',
  19: 'Chaldean letter values',
  20: 'Pythagorean letter values + birth date',
  21: 'Chaldean letter values + birth date',
  22: 'Birth-name letter count · no letter chart',
  23: 'Most-used-name letter count · no letter chart',
  24: 'Birth date · no letter chart',
  25: 'Birth date · no letter chart',
};
const PSYCHOMATRIX_CELLS = [
  { number: 1, name: 'Character', description: 'Nature and willpower.' },
  { number: 2, name: 'Energy', description: 'Practical energy for daily life.' },
  { number: 3, name: 'Interests', description: 'Cognitive capacity and practical interests.' },
  { number: 4, name: 'Health', description: 'Birth potential for health and endurance.' },
  { number: 5, name: 'Logic', description: 'Intuition and logical thinking.' },
  { number: 6, name: 'Aptitude for Work', description: 'Inclination for physical work.' },
  { number: 7, name: 'Luck', description: 'Fortune and timely opportunities.' },
  { number: 8, name: 'Duty', description: 'Commitment and responsibility.' },
  { number: 9, name: 'Memory', description: 'Analysis through memory and experience.' }
];
const MONTHS: string[] = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

// Descriptions extracted from PDF Pages 7-10
const DESCRIPTIONS: Record<string, string> = {
  perception: "Relates to your personal perception and the lens through which you view the world.",
  innerChild: "Highlights experiences from your childhood and patterns that influence you as an adult.",
  impression: "Reveals the first impression you make on others and how they perceive you.",
  heartsDesire: "Reflects your innermost desires, passions, and the hidden wishes of your heart.",
  soulGuidance: "Represents the essence of your soul and the inner guidance you can access.",
  contribution: "Shows how you can contribute to the world based on your life experiences.",
  power: "Reveals your future potential and ultimate life goal, influential in midlife.",
  karmicLessons: "Points to specific weaknesses or areas in life that you need to develop.",
  untappedPotential: "A positive view of Karmic Lessons, showing opportunities for growth.",
  directingModifier: "Directs and filters how you use the potential of your other core numbers.",
  foundation: "Lays the foundation for your personality and dictates your natural approach to life.",
  firstEmotional: "Gives insight into your initial emotional response to life events.",
  secretive: "Reveals your profound and hidden innermost goals, wishes, and beliefs.",
  finishing: "Reveals your style of completing projects and seeing them through.",
  destination: "Points to the final destination or the ultimate outcome of your efforts.",
  latentTalent: "Represents a hidden talent or skill you are passionate about.",
  innerFire: "Captures the essence of a secret, burning passion that fuels your desires.",
  copingStyle: "Reveals your natural way of coping with stress and challenges.",
  crisisResponse: "Describes how you instinctively react during a crisis.",
  mentalApproach: "Reveals your style of thinking and mental processes.",
  thoughtProcess: "Describes how your mind works through problems.",
  anchor: "Represents the stable, reliable part of your personality that keeps you grounded.",
  reliability: "Shows the dependable qualities within you that you can use to overcome obstacles."
};

// --- HELPER FUNCTIONS ---

const createMap = (system: Record<number, string[]>): SystemMap => {
  const map: SystemMap = {};
  Object.entries(system).forEach(([num, letters]) => {
    letters.forEach(char => map[char] = parseInt(num));
  });
  return map;
};

const PYTH_MAP = createMap(PYTHAGOREAN);
const CHAL_MAP = createMap(CHALDEAN);

const cleanString = (str: string): string => str.toUpperCase().replace(/[^A-Z]/g, '');
const cleanStringWithSpaces = (str: string): string => str.toUpperCase().replace(/[^A-Z ]/g, '').replace(/\s+/g, ' ').trim();
const getCharValue = (char: string, systemMap: SystemMap): number => systemMap[char] || 0;

// Reduction logic (PDF Page 4): Master Numbers (11, 22) are not reduced.
// Added 33 as standard practice.
const reduceNumber = (num: number): number => {
  if (num === 0) return 0;
  let n = num;
  while (n > 9 && n !== 11 && n !== 22 && n !== 33) {
    n = String(n).split('').reduce((acc, curr) => acc + parseInt(curr), 0);
  }
  return n;
};

const formatNumber = (num: number | number[] | string): string => {
  if (Array.isArray(num)) return num.join(', ');
  if (num === 11) return "11/2";
  if (num === 22) return "22/4";
  if (num === 33) return "33/6";
  return num.toString();
};

const isVowel = (char: string): boolean => VOWELS.includes(char);

const reduceToSingleDigit = (num: number): number => {
  let value = Math.abs(num);
  while (value > 9) {
    value = String(value).split('').reduce((sum, digit) => sum + Number(digit), 0);
  }
  return value;
};

const showReduction = (number: number, preserveMasters = false): string => {
  const steps = [String(number)];
  let value = Math.abs(number);
  if (number < 0) steps.push(String(value));
  while (value > 9 && !(preserveMasters && [11, 22, 33].includes(value))) {
    const digits = [...String(value)].map(Number);
    value = digits.reduce((sum, digit) => sum + digit, 0);
    steps.push(`${digits.join(' + ')} = ${value}`);
  }
  return steps.join(' → ');
};

const calculateBridgeNumber = (coreNumberA: number, coreNumberB: number): number =>
  Math.abs(coreNumberA - coreNumberB);

// Meanings explicitly illustrated in the bridge-number examples in Part 7.
const BRIDGE_MEANINGS: Record<number, string> = {
  0: 'Natural alignment: develop and express the shared qualities of both numbers.',
  1: 'Cultivate independence, initiative, and leadership.',
  2: 'Cultivate cooperation, diplomacy, and sensitivity.',
  3: 'Cultivate creativity, communication, and joy.',
  4: 'Cultivate discipline, patience, and a steady approach.',
  5: 'Cultivate adaptability, freedom, and communication.',
  6: 'Cultivate responsibility, compassion, and a stable home base.',
};

const getNameParts = (name: string): NameParts => {
  const parts = cleanStringWithSpaces(name).split(' ').filter(Boolean);
  if (parts.length === 0) return { first: '', middle: '', last: '' };
  if (parts.length === 1) return { first: parts[0], middle: '', last: '' };
  return {
    first: parts[0],
    middle: parts.length > 2 ? parts.slice(1, -1).join(' ') : '',
    last: parts[parts.length - 1],
  };
};

const getActiveTransitLetter = (name: string, age: number): TransitLetter | null => {
  const letters = cleanString(name).split('');
  if (letters.length === 0) return null;

  const values = letters.map(letter => getCharValue(letter, PYTH_MAP));
  const cycleLength = values.reduce((sum, value) => sum + value, 0);
  if (cycleLength === 0) return null;

  let position = age % cycleLength;
  for (let index = 0; index < letters.length; index++) {
    if (position < values[index]) {
      return { letter: letters[index], value: values[index] };
    }
    position -= values[index];
  }
  return null;
};

const getCurrentAge = (day: number, month: number, year: number, today = new Date()): number => {
  let age = today.getFullYear() - year;
  if (
    today.getMonth() + 1 < month ||
    (today.getMonth() + 1 === month && today.getDate() < day)
  ) {
    age--;
  }
  return age;
};

function RedLetterChart({
  birthName,
  segments,
  overlappingAges,
}: {
  birthName: string;
  segments: CalculationResult['redLetterAges'];
  overlappingAges: number[];
}) {
  const parts = getNameParts(birthName);
  const charts = segments.map(segment => ({
    ...segment,
    letters: cleanString(segment.name === 'First name' ? parts.first : segment.name === 'Middle name' ? parts.middle : parts.last),
  })).filter(segment => segment.letters.length > 0);
  const rows = Math.max(0, ...charts.map(chart => Math.ceil(chart.ages.length / chart.letters.length)));
  const repeated = new Set(overlappingAges);

  return (
    <div className="mt-4 max-w-full overflow-x-auto overscroll-x-contain" role="region" aria-label="Red-letter age charts, scroll horizontally" tabIndex={0}>
      <div className="flex w-max items-start gap-4">
        {charts.map(chart => (
          <div key={chart.name} className="overflow-hidden rounded-sm border border-slate-400">
            <table className="border-collapse text-center text-sm">
              <caption className="sr-only">{chart.name} cumulative red-letter ages; repeated ages are highlighted</caption>
              <thead>
                <tr className="bg-[#eaf0e8] text-slate-700">
                  <th scope="colgroup" colSpan={chart.letters.length} className="border border-slate-200 px-3 py-2">{chart.name}</th>
                </tr>
                <tr className="bg-[#f3d9ce] text-slate-800">
                  {[...chart.letters].map((letter, index) => (
                    <th key={index} scope="col" className="min-w-12 border border-slate-200 px-2 py-2">
                      {letter}<span className="block text-xs font-normal">{getCharValue(letter, PYTH_MAP)}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: rows }, (_, row) => (
                  <tr key={row}>
                    {[...chart.letters].map((letter, index) => {
                      const age = chart.ages[row * chart.letters.length + index];
                      const isRepeated = age !== undefined && repeated.has(age);
                      return (
                        <td key={index} aria-label={age === undefined ? undefined : `${chart.name}, ${letter}, age ${age}${isRepeated ? ', repeated across name parts' : ''}`} className={`border border-slate-200 px-2 py-2 ${isRepeated ? 'bg-rose-50 font-semibold text-rose-800' : 'text-slate-700'}`}>
                          {age ?? '\u00a0'}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>
    </div>
  );
}

async function downloadReportPdf(inputs: Inputs, report: CalculationResult): Promise<void> {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
  ]);
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 12;
  const contentWidth = pageWidth - margin * 2;
  let y = margin;
  const paintedPages = new Set<number>();
  const text = (value: unknown): string => String(value ?? '')
    .replace(/[–—−]/g, '-').replace(/[‘’]/g, "'").replace(/[“”]/g, '"')
    .replace(/·/g, '|').replace(/×/g, 'x').replace(/→/g, '->')
    .replace(/[^\x20-\x7e\xA0-\xFF\n]/g, '?');
  const paintPage = () => {
    const page = doc.getCurrentPageInfo().pageNumber;
    if (paintedPages.has(page)) return;
    doc.setFillColor(245, 246, 242);
    doc.rect(0, 0, pageWidth, pageHeight, 'F');
    paintedPages.add(page);
  };
  const nextPage = () => {
    doc.addPage();
    paintPage();
    y = margin;
  };
  const ensureSpace = (height: number) => {
    if (y + height > pageHeight - margin) nextPage();
  };
  const heading = (title: string, eyebrow?: string, size = 15) => {
    ensureSpace(size > 12 ? 46 : 25);
    if (eyebrow) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7);
      doc.setTextColor(82, 113, 95);
      doc.text(text(eyebrow.toUpperCase()), margin, y);
      y += 6;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(size);
    doc.setTextColor(37, 53, 46);
    doc.text(text(title), margin, y);
    y += size > 12 ? 8 : 6;
  };
  const card = (x: number, top: number, width: number, height: number) => {
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(226, 231, 223);
    doc.setLineWidth(0.25);
    doc.roundedRect(x, top, width, height, 2.5, 2.5, 'FD');
  };
  const table = (title: string, columns: string[], rows: (string | number)[][], highlightRow?: number) => {
    heading(title, undefined, 11);
    autoTable(doc, {
      startY: y,
      head: [columns.map(text)],
      body: rows.map(row => row.map(text)),
      margin: { left: margin, right: margin, top: margin, bottom: margin + 2 },
      tableWidth: contentWidth,
      styles: { font: 'helvetica', fontSize: 8, cellPadding: 2.2, overflow: 'linebreak', valign: 'top', textColor: [51, 65, 85], lineColor: [226, 232, 240], lineWidth: 0.12 },
      headStyles: { fillColor: [241, 245, 249], textColor: [71, 85, 105], fontStyle: 'bold', fontSize: 7.2 },
      bodyStyles: { fillColor: [255, 255, 255] },
      rowPageBreak: 'avoid',
      theme: 'grid',
      willDrawPage: paintPage,
      didParseCell: data => {
        if (data.section === 'body' && data.row.index === highlightRow) {
          data.cell.styles.fillColor = [238, 244, 236];
          data.cell.styles.fontStyle = 'bold';
        }
      },
    });
    y = (doc as typeof doc & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 9;
  };
  const cards = (items: { title: string; description?: string; value: string }[], columns = 3) => {
    const gap = 3;
    const width = (contentWidth - gap * (columns - 1)) / columns;
    for (let offset = 0; offset < items.length; offset += columns) {
      const row = items.slice(offset, offset + columns);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      const titles = row.map(item => doc.splitTextToSize(text(item.title.toUpperCase()), width - 6) as string[]);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      const descriptions = row.map(item => doc.splitTextToSize(text(item.description ?? ''), width - 6) as string[]);
      const height = Math.max(31, ...row.map((_, index) => 13 + titles[index].length * 3.2 + descriptions[index].length * 3.4));
      ensureSpace(height + gap);
      row.forEach((item, index) => {
        const x = margin + index * (width + gap);
        card(x, y, width, height);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(82, 113, 95);
        doc.text(titles[index], x + 3, y + 5);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(71, 85, 105);
        doc.text(descriptions[index], x + 3, y + 7 + titles[index].length * 3.2);
        doc.setFontSize(14);
        doc.setTextColor(49, 93, 76);
        doc.text(text(item.value), x + width - 4, y + height - 3.5, { align: 'right', maxWidth: width - 8 });
      });
      y += height + gap;
    }
    y += 4;
  };

  paintPage();
  doc.setProperties({ title: text(`NumeroScope report - ${inputs.birthName}`) });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(82, 101, 91);
  const profile = doc.splitTextToSize(text(`${inputs.birthName} | Birth date: ${inputs.day}/${inputs.month}/${inputs.year}`), contentWidth) as string[];
  doc.text(profile, margin, y);
  y += profile.length * 4 + 6;
  heading('Letter value tables');
  for (const [name, system] of [['Pythagorean', PYTHAGOREAN], ['Chaldean', CHALDEAN]] as const) {
    table(`${name} letter values`, ['Number', 'Letters'], Object.entries(system).map(([number, letters]) => [number, letters.join(', ')]));
  }

  heading('Core numbers', '01 | Your profile');
  cards(report.items.map(item => ({ title: item.name, description: item.desc, value: formatNumber(item.val) })));

  heading('Annual cycles & current phase', '02 | Timing');
  cards([
    { title: 'Current age', description: 'Age on the current date', value: String(report.currentAge) },
    { title: 'Highlight year', description: `For ages ${report.currentAge} to ${report.currentAge + 1}`, value: String(report.highlightYear) },
    { title: 'Current energy code', description: `Age ${report.currentAge}; based on the most-used name`, value: `${report.energyCode || '-'} ${report.energyCodeTotal}/${report.energyCodeNumber}` },
  ]);

  const transit = (letter: TransitLetter | null) => letter ? `${letter.value} (${letter.letter})` : '-';
  table('Essence number timeline (birth to age 100)', ['Year', 'Age', 'Physical', 'Mental', 'Spiritual', 'Hidden essence', 'Essence'], report.transitYears.map(row => [row.year, row.age, transit(row.physical), transit(row.mental), transit(row.spiritual), row.hiddenEssence, formatNumber(row.essence)]), report.transitYears.findIndex(row => row.age === report.currentAge));
  table('Milestone years & overtones', ['Step', 'Letter', 'Starting year', 'Overtone', 'Milestone year'], report.milestones.map(row => [row.step, row.letter, row.startYear, row.overtone, row.milestoneYear]));

  const parts = getNameParts(inputs.birthName);
  const charts = report.redLetterAges.map(segment => ({
    ...segment,
    letters: cleanString(segment.name === 'First name' ? parts.first : segment.name === 'Middle name' ? parts.middle : parts.last),
  })).filter(chart => chart.letters.length);
  const chartRows = Math.max(0, ...charts.map(chart => Math.ceil(chart.ages.length / chart.letters.length)));
  ensureSpace(Math.min(120, 22 + chartRows * 6));
  heading('Red-letter ages');
  const totalLetters = charts.reduce((sum, chart) => sum + chart.letters.length, 0);
  if (totalLetters <= 24) {
    const gapColumns: number[] = [];
    let column = 0;
    const groupHeaders = charts.flatMap((chart, index) => {
      const gap = index ? [{ content: '', colSpan: 1 }] : [];
      if (index) gapColumns.push(column++);
      column += chart.letters.length;
      return [...gap, { content: chart.name, colSpan: chart.letters.length, styles: { fillColor: [234, 240, 232] as [number, number, number] } }];
    });
    const letterHeaders = charts.flatMap((chart, index) => [...(index ? [''] : []), ...[...chart.letters].map(letter => `${letter}\n${getCharValue(letter, PYTH_MAP)}`)]);
    const body = Array.from({ length: chartRows }, (_, row) => charts.flatMap((chart, index) => [...(index ? [''] : []), ...[...chart.letters].map((_, column) => {
      const age = chart.ages[row * chart.letters.length + column];
      return age === undefined ? '' : String(age);
    })]));
    autoTable(doc, {
      startY: y,
      head: [groupHeaders, letterHeaders],
      body,
      margin: { left: margin, right: margin, top: margin, bottom: margin + 2 },
      styles: { font: 'helvetica', fontSize: 7.5, cellPadding: 1.5, halign: 'center', lineColor: [203, 213, 225], lineWidth: 0.15, textColor: [51, 65, 85] },
      headStyles: { fillColor: [243, 217, 206], textColor: [51, 65, 85], fontStyle: 'bold' },
      bodyStyles: { fillColor: [255, 255, 255] },
      columnStyles: Object.fromEntries(gapColumns.map(index => [index, { cellWidth: 3.5 }])),
      rowPageBreak: 'avoid',
      theme: 'grid',
      willDrawPage: paintPage,
      didParseCell: data => {
        if (gapColumns.includes(data.column.index)) {
          data.cell.styles.fillColor = [245, 246, 242];
          data.cell.styles.lineWidth = 0;
        }
        if (data.section === 'body' && data.cell.raw !== '' && report.overlappingAges.includes(Number(data.cell.raw))) {
          data.cell.styles.fillColor = [255, 241, 242];
          data.cell.styles.textColor = [159, 18, 57];
          data.cell.styles.fontStyle = 'bold';
        }
      },
    });
    y = (doc as typeof doc & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 7;
  } else {
    // Very long names use one chart per name part to keep columns readable.
    for (const chart of charts) {
      const rowCount = Math.ceil(chart.ages.length / chart.letters.length);
      table(`${chart.name} (* = repeated across name parts)`, [...chart.letters].map(letter => `${letter} (${getCharValue(letter, PYTH_MAP)})`), Array.from({ length: rowCount }, (_, row) => [...chart.letters].map((_, index) => {
        const age = chart.ages[row * chart.letters.length + index];
        return age === undefined ? '' : `${age}${report.overlappingAges.includes(age) ? '*' : ''}`;
      })));
    }
  }
  table('Red-letter age summary', ['Pattern', 'Ages'], [
    ['Ages repeated across name parts', report.overlappingAges.join(', ') || 'None'],
    ['Consecutive age runs', report.significantAgeRuns.map(run => `${run[0]}-${run[run.length - 1]}`).join(', ') || 'None'],
  ]);

  heading('Name patterns', '03 | Character');
  table('Expression style letter table', ['Component', 'Letters'], EXPRESSION_COMPONENT_NAMES.map(name => [name, Object.entries(EXPRESSION_STYLES).filter(([, style]) => style === name).map(([letter]) => letter).sort().join(', ')]));
  heading('Expression style');
  cards(report.expressionComponents.map(component => ({ title: component.name, description: `Letters: ${[...cleanString(inputs.birthName)].filter(letter => EXPRESSION_STYLES[letter] === component.name).join(', ') || 'none'} | ${component.strength}`, value: String(component.count) })), 4);
  const attrs = ['Creative', 'Adaptability', 'Grounded'];
  table('Energy realms letter table', ['Realm', ...attrs], ['Action', 'Intelligence', 'Feelings', 'Higher Self'].map(realm => [realm, ...attrs.map(attribute => Object.entries(ENERGY_REALMS).filter(([, value]) => value.realm === realm && value.attribute === attribute).map(([letter]) => letter).sort().join(', ') || '-')]));
  table('Your energy realms', ['Realm', ...attrs, 'Realm total'], report.energyRealms.realms.map(realm => [realm.name, ...attrs.map(attribute => {
    const letters = report.energyRealms.letters.filter(letter => letter.realm === realm.name && letter.attribute === attribute);
    const total = letters.reduce((sum, letter) => sum + letter.value, 0);
    return `${letters.map(letter => letter.letter).join(', ') || '-'}\n${reduceToSingleDigit(total)}`;
  }), realm.reduced]));
  table('Energy realm attributes', ['Attribute', 'Number'], report.energyRealms.attributes.map(attribute => [attribute.name, attribute.reduced]));

  heading('Pythagorean square', '04 | Birth-date chart');
  table('Square reference table', ['First column', 'Second column', 'Third column'], [[1, 4, 7], [2, 5, 8], [3, 6, 9]].map(row => row.map(number => `${number} ${PSYCHOMATRIX_CELLS[number - 1].name}`)));
  heading('Your Pythagorean square');
  cards([1, 4, 7, 2, 5, 8, 3, 6, 9].map(number => {
    const cell = PSYCHOMATRIX_CELLS[number - 1];
    const count = report.psychomatrix.counts[number];
    return { title: cell.name, description: `${count} ${count === 1 ? 'digit' : 'digits'}. ${cell.description}`, value: String(number).repeat(count) || '-' };
  }));
  table('Square lines', ['Line', 'Description', 'Number'], report.psychomatrix.lines.map(line => [line.name, line.description, line.count]));

  ensureSpace(110);
  heading('Bridge numbers', '05 | Connections');
  table('Your bridges', ['Bridge', 'First number', 'Second number', 'Bridge number'], report.bridges.map(bridge => [
    `${bridge.name.replace(/ \((Pythagorean|Chaldean)\)/g, '')}\n${bridge.description}`,
    `${bridge.leftLabel.replace(/ \((Pythagorean|Chaldean) Expression\)/g, '')}: ${formatNumber(bridge.leftValue)}`,
    `${bridge.rightLabel.replace(/ \((Pythagorean|Chaldean) Expression\)/g, '')}: ${formatNumber(bridge.rightValue)}`,
    `${bridge.value}\n${BRIDGE_MEANINGS[bridge.value] ?? 'The reference does not provide an interpretation for this bridge number.'}`,
  ]));

  heading('Home number', '06 | Your space');
  cards(report.houseNumber
    ? [{ title: 'House / unit entered', value: report.houseNumber.input }, { title: 'Reduced home number', value: String(report.houseNumber.number) }]
    : [{ title: 'Home number', description: 'No house or apartment number was entered.', value: '-' }], 2);

  const totalPages = doc.getNumberOfPages();
  for (let page = 1; page <= totalPages; page++) {
    doc.setPage(page);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 107);
    doc.text(`${page} / ${totalPages}`, pageWidth - margin, pageHeight - 5, { align: 'right' });
  }
  const filename = cleanStringWithSpaces(inputs.birthName).toLowerCase().replace(/\s+/g, '-') || 'report';
  doc.save(`numeroscope-${filename}.pdf`);
}

// --- MAIN COMPONENT ---

export default function NumeroScope() {
  const [inputs, setInputs] = useState<Inputs>({
    day: '', month: '', year: '', birthName: '', schoolName: '', currentName: '', houseNumber: ''
  });
  const [showReport, setShowReport] = useState<boolean>(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [historyOpen, setHistoryOpen] = useState<boolean>(false);
  const [historyStatus, setHistoryStatus] = useState<string>('');
  const [historyError, setHistoryError] = useState<string>('');
  const [deletingHistoryId, setDeletingHistoryId] = useState<string | null>(null);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [downloadError, setDownloadError] = useState('');
  const [reportResult, setReportResult] = useState<CalculationResult | null>(null);

  const loadHistory = async () => {
    try {
      const response = await fetch('/api/history');
      if (!response.ok) throw new Error('Unable to load saved reports');
      const data = await response.json();
      setHistory(data.history);
      setHistoryError('');
    } catch {
      setHistoryError('Saved history is temporarily unavailable.');
    }
  };

  useEffect(() => {
    void loadHistory();
  }, []);

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setInputs(prev => ({ ...prev, [name]: value }));
    setReportResult(null);
  };

  const completedFields = [
    inputs.day && inputs.month && inputs.year,
    inputs.birthName.trim(),
    inputs.schoolName.trim(),
    inputs.currentName.trim(),
  ].filter(Boolean).length;

  // --- CALCULATION LOGIC ---
  const calculate = useMemo<CalculationResult | null>(() => {
    if (!inputs.day || !inputs.month || !inputs.year || !inputs.birthName || !inputs.currentName || !inputs.schoolName) return null;

    const dayRaw = Number(inputs.day);
    const monthRaw = Number(inputs.month);
    const yearRaw = Number(inputs.year);

    if (![dayRaw, monthRaw, yearRaw].every(Number.isInteger)) return null;
    const today = new Date();
    const birthDate = new Date(yearRaw, monthRaw - 1, dayRaw);
    if (
      dayRaw < 1 ||
      dayRaw > 31 ||
      monthRaw < 1 ||
      monthRaw > 12 ||
      yearRaw < 1000 ||
      yearRaw > today.getFullYear() ||
      birthDate.getFullYear() !== yearRaw ||
      birthDate.getMonth() !== monthRaw - 1 ||
      birthDate.getDate() !== dayRaw
    ) return null;

    const birthNameClean = cleanStringWithSpaces(inputs.birthName);
    const schoolNameClean = cleanStringWithSpaces(inputs.schoolName);
    const currentNameClean = cleanStringWithSpaces(inputs.currentName);
    if (!birthNameClean || !schoolNameClean || !currentNameClean) return null;
    
    const birthNameParts = getNameParts(birthNameClean);
    const currentNameParts = getNameParts(currentNameClean);
    const firstNameBirth = birthNameParts.first;
    const lastNameBirth = birthNameParts.last;
    const firstNameCurrent = currentNameParts.first;
    const lastNameCurrent = currentNameParts.last;

    // Core variables use the birth date's summed digits.
    const dayNumber = reduceNumber(dayRaw);
    const birthDateDigitSum = `${dayRaw}${monthRaw}${yearRaw}`
      .split('')
      .reduce((sum, digit) => sum + Number(digit), 0);
    const lifePath = reduceNumber(birthDateDigitSum);

    const calculateSum = (text: string, systemMap: SystemMap, filter: 'all' | 'vowel' | 'consonant' = 'all'): number => {
      const clean = cleanString(text);
      let sum = 0;
      for (const char of clean) {
        if (filter === 'vowel' && !isVowel(char)) continue;
        if (filter === 'consonant' && isVowel(char)) continue;
        sum += getCharValue(char, systemMap);
      }
      return sum;
    };

    const getMode = (text: string, systemMap: SystemMap): number[] => {
        const clean = cleanString(text);
        const counts: Record<number, number> = {};
        let maxCount = 0;
        
        for (const char of clean) {
            const val = getCharValue(char, systemMap);
            if(val === 0) continue;
            counts[val] = (counts[val] || 0) + 1;
            if (counts[val] > maxCount) maxCount = counts[val];
        }
        
        const modes = Object.keys(counts)
            .filter(k => counts[parseInt(k)] === maxCount)
            .map(Number)
            .sort((a,b) => a-b);
            
        return modes.length > 0 ? modes : [0];
    };

    const getMissing = (text: string, systemMap: SystemMap, maxVal: number): (number | string)[] => {
        const clean = cleanString(text);
        const present = new Set<number>();
        for (const char of clean) {
            present.add(getCharValue(char, systemMap));
        }
        const missing: number[] = [];
        for (let i = 1; i <= maxVal; i++) {
            if (!present.has(i)) missing.push(i);
        }
        return missing.length > 0 ? missing : ["None"];
    };

    const getInitialsSum = (textWithSpaces: string, systemMap: SystemMap): number => {
        const parts = textWithSpaces.split(' ');
        let sum = 0;
        parts.forEach(p => { if (p.length > 0) sum += getCharValue(p[0], systemMap); });
        return sum;
    };
    
    // --- REPORT ITEM CALCULATIONS (Based on PDF Rules) ---
    
    // 1. Perception (Page 7): Sum of birth day and birth month -> Reduced
    const perception = reduceNumber(dayRaw + monthRaw);
    
    // 2. Inner Child (Page 7): Sum of consonants in Birth Name (Pyth) -> Reduced
    const innerChild = reduceNumber(calculateSum(birthNameClean, PYTH_MAP, 'consonant'));
    
    // 3. Impression (Page 7): Sum of consonants in Current Name (Chal) -> Reduced
    const impression = reduceNumber(calculateSum(currentNameClean, CHAL_MAP, 'consonant'));
    
    // 4. Heart's Desire (Page 7): Sum of vowels in Birth Name (Pyth) -> Reduced
    const heartsDesire = reduceNumber(calculateSum(birthNameClean, PYTH_MAP, 'vowel'));
    
    // 5. Soul Inner Guidance (Page 7): Sum of vowels in Current Name (Chal) -> Reduced
    const soulGuidance = reduceNumber(calculateSum(currentNameClean, CHAL_MAP, 'vowel'));
    
    // 6. Contribution (Page 7): Life Path + long-used Name (Pyth) -> Reduced
    const currentNameSumPyth = reduceNumber(calculateSum(currentNameClean, PYTH_MAP));
    const contribution = reduceNumber(lifePath + currentNameSumPyth);
    
    // 7. Power (Page 8): Life Path + CURRENT Name (Chal) -> Reduced
    const currentNameSumChal = reduceNumber(calculateSum(currentNameClean, CHAL_MAP));
    const power = reduceNumber(lifePath + currentNameSumChal);
    
    // 8-9. Missing Numbers (Arrays)
    const karmicLessons = getMissing(birthNameClean, PYTH_MAP, 9);
    const untappedPotential = getMissing(schoolNameClean, CHAL_MAP, 8);
    
    // 10. Directing Modifier (Page 8): First Letter of Birth First Name -> Reduced
    const directingModifier = firstNameBirth ? reduceNumber(getCharValue(firstNameBirth[0], PYTH_MAP)) : 0;
    
    // 11. Foundation (Page 8): First Letter of Current First Name -> Reduced
    const foundation = firstNameCurrent ? reduceNumber(getCharValue(firstNameCurrent[0], CHAL_MAP)) : 0;
    
    // 12. First Emotional (Page 8): First Vowel of Birth First Name -> Reduced
    const getFirstVowelVal = (name: string, map: SystemMap): number => {
        const match = name.split('').find(c => isVowel(c));
        return match ? getCharValue(match, map) : 0;
    };
    const firstEmotional = reduceNumber(getFirstVowelVal(firstNameBirth, PYTH_MAP));
    
    // 13. Secretive (Page 9): First Vowel of Current First Name -> Reduced
    const secretive = reduceNumber(getFirstVowelVal(firstNameCurrent, CHAL_MAP));
    
    // 14. Finishing (Page 9): Last Letter of Birth Last Name -> Reduced
    const finishing = lastNameBirth ? reduceNumber(getCharValue(lastNameBirth[lastNameBirth.length - 1], PYTH_MAP)) : 0;
    
    // 15. Destination (Page 9): Last Letter of Current Last Name -> Reduced
    const destination = lastNameCurrent ? reduceNumber(getCharValue(lastNameCurrent[lastNameCurrent.length - 1], CHAL_MAP)) : 0;
    
    // 16. Latent Talent (Page 9): Mode of Birth Name
    const latentTalent = getMode(birthNameClean, PYTH_MAP);
    
    // 17. Inner Fire (Page 9): Mode of Current Name
    const innerFire = getMode(currentNameClean, CHAL_MAP);
    
    // 18. Coping Style (Page 9): Sum of initials of Birth Name -> Reduced
    const copingStyle = reduceNumber(getInitialsSum(birthNameClean, PYTH_MAP));
    
    // 19. Crisis Response (Page 10): Sum of initials of Current Name -> Reduced
    const crisisResponse = reduceNumber(getInitialsSum(currentNameClean, CHAL_MAP));
    
    // 20. Mental Approach (Page 10): Value of First Name (Pyth) + Value of Day -> Reduced
    // PDF implies "Value" = Reduced Sum.
    const mentalApproach = reduceNumber(reduceNumber(calculateSum(firstNameBirth, PYTH_MAP)) + dayNumber);

    // 21. Thought Process (Page 10): Value of First Name (Chal) + Value of Day -> Reduced
    const thoughtProcess = reduceNumber(reduceNumber(calculateSum(firstNameCurrent, CHAL_MAP)) + dayNumber);
    
    // 22. Anchor Number (Page 10): Count of letters in Birth Name -> Reduced
    const anchor = reduceNumber(cleanString(birthNameClean).length);

    // 23. Reliability Number (Page 10): Count of letters in Current Name -> Reduced
    const reliability = reduceNumber(cleanString(currentNameClean).length);

    const items: ReportItem[] = [
      { id: 1, name: "Perception Number", val: perception, desc: DESCRIPTIONS.perception },
      { id: 2, name: "Inner Child Number", val: innerChild, desc: DESCRIPTIONS.innerChild },
      { id: 3, name: "Impression Number", val: impression, desc: DESCRIPTIONS.impression },
      { id: 4, name: "Heart's Desire Number", val: heartsDesire, desc: DESCRIPTIONS.heartsDesire },
      { id: 5, name: "Soul Inner Guidance", val: soulGuidance, desc: DESCRIPTIONS.soulGuidance },
      { id: 6, name: "Contribution Number", val: contribution, desc: DESCRIPTIONS.contribution },
      { id: 7, name: "Power Number", val: power, desc: DESCRIPTIONS.power },
      { id: 8, name: "Karmic Lesson Numbers", val: karmicLessons as number[], desc: DESCRIPTIONS.karmicLessons },
      { id: 9, name: "Untapped Potential", val: untappedPotential as number[], desc: DESCRIPTIONS.untappedPotential },
      { id: 10, name: "Directing Modifier", val: directingModifier, desc: DESCRIPTIONS.directingModifier },
      { id: 11, name: "Foundation Number", val: foundation, desc: DESCRIPTIONS.foundation },
      { id: 12, name: "First Emotional Reaction", val: firstEmotional, desc: DESCRIPTIONS.firstEmotional },
      { id: 13, name: "Secretive Number", val: secretive, desc: DESCRIPTIONS.secretive },
      { id: 14, name: "Finishing Number", val: finishing, desc: DESCRIPTIONS.finishing },
      { id: 15, name: "Destination Number", val: destination, desc: DESCRIPTIONS.destination },
      { id: 16, name: "Latent Talent Number", val: latentTalent, desc: DESCRIPTIONS.latentTalent },
      { id: 17, name: "Inner Fire Number", val: innerFire, desc: DESCRIPTIONS.innerFire },
      { id: 18, name: "Coping Style Number", val: copingStyle, desc: DESCRIPTIONS.copingStyle },
      { id: 19, name: "Crisis Response Number", val: crisisResponse, desc: DESCRIPTIONS.crisisResponse },
      { id: 20, name: "Mental Approach Number", val: mentalApproach, desc: DESCRIPTIONS.mentalApproach },
      { id: 21, name: "Thought Process Number", val: thoughtProcess, desc: DESCRIPTIONS.thoughtProcess },
      { id: 22, name: "Anchor Number", val: anchor, desc: DESCRIPTIONS.anchor },
      { id: 23, name: "Reliability Number", val: reliability, desc: DESCRIPTIONS.reliability },
      { id: 24, name: "Life Path Number", val: lifePath, desc: "Your birth-date digits reduced to your core life-path number." },
      { id: 25, name: "Birthday Number", val: dayNumber, desc: "Your birth day reduced to its core number; used as the Soul Gift in bridge calculations." },
    ];

    const letterCalculation = (text: string, map: SystemMap, filter: 'all' | 'vowel' | 'consonant' = 'all') => {
      const letters = [...cleanString(text)].filter(letter => filter === 'all' || (filter === 'vowel' ? isVowel(letter) : !isVowel(letter)));
      return letters.length ? `${letters.map(letter => `${letter}(${getCharValue(letter, map)})`).join(' + ')} = ${letters.reduce((sum, letter) => sum + getCharValue(letter, map), 0)}` : 'No matching letters = 0';
    };
    const initials = (text: string) => text.split(' ').filter(Boolean).map(part => part[0]).join('');
    const frequency = (text: string, map: SystemMap) => {
      const counts = Array.from({ length: map === PYTH_MAP ? 9 : 8 }, (_, index) => {
        const number = index + 1;
        return `${number}: ${[...cleanString(text)].filter(letter => getCharValue(letter, map) === number).length}`;
      });
      return `Letter-value counts: ${counts.join(', ')}.`;
    };
    const calculations: Record<number, string> = {
      1: `${dayRaw} + ${monthRaw} = ${dayRaw + monthRaw} → ${formatNumber(perception)}`,
      2: `${letterCalculation(birthNameClean, PYTH_MAP, 'consonant')} → ${formatNumber(innerChild)}`,
      3: `${letterCalculation(currentNameClean, CHAL_MAP, 'consonant')} → ${formatNumber(impression)}`,
      4: `${letterCalculation(birthNameClean, PYTH_MAP, 'vowel')} → ${formatNumber(heartsDesire)}`,
      5: `${letterCalculation(currentNameClean, CHAL_MAP, 'vowel')} → ${formatNumber(soulGuidance)}`,
      6: `Life path ${formatNumber(lifePath)} + current name (${letterCalculation(currentNameClean, PYTH_MAP)} → ${formatNumber(currentNameSumPyth)}) = ${lifePath + currentNameSumPyth} → ${formatNumber(contribution)}`,
      7: `Life path ${formatNumber(lifePath)} + current name (${letterCalculation(currentNameClean, CHAL_MAP)} → ${formatNumber(currentNameSumChal)}) = ${lifePath + currentNameSumChal} → ${formatNumber(power)}`,
      8: `${frequency(birthNameClean, PYTH_MAP)} Values with zero occurrences are missing.`,
      9: `${frequency(schoolNameClean, CHAL_MAP)} Values with zero occurrences are missing.`,
      10: `First birth-name letter: ${firstNameBirth[0]} = ${directingModifier} (Pythagorean).`,
      11: `First current-name letter: ${firstNameCurrent[0]} = ${foundation} (Chaldean).`,
      12: `First vowel in ${firstNameBirth}: ${[...firstNameBirth].find(isVowel) ?? 'none'} = ${firstEmotional} (Pythagorean).`,
      13: `First vowel in ${firstNameCurrent}: ${[...firstNameCurrent].find(isVowel) ?? 'none'} = ${secretive} (Chaldean).`,
      14: `Last letter of birth surname: ${lastNameBirth.slice(-1) || 'none'} = ${finishing} (Pythagorean).`,
      15: `Last letter of current surname: ${lastNameCurrent.slice(-1) || 'none'} = ${destination} (Chaldean).`,
      16: `${frequency(birthNameClean, PYTH_MAP)} Most frequent value(s) shown.`,
      17: `${frequency(currentNameClean, CHAL_MAP)} Most frequent value(s) shown.`,
      18: `${letterCalculation(initials(birthNameClean), PYTH_MAP)} → ${formatNumber(copingStyle)}`,
      19: `${letterCalculation(initials(currentNameClean), CHAL_MAP)} → ${formatNumber(crisisResponse)}`,
      20: `First name (${letterCalculation(firstNameBirth, PYTH_MAP)} → ${formatNumber(reduceNumber(calculateSum(firstNameBirth, PYTH_MAP)))}) + birthday ${formatNumber(dayNumber)} → ${formatNumber(mentalApproach)}`,
      21: `First name (${letterCalculation(firstNameCurrent, CHAL_MAP)} → ${formatNumber(reduceNumber(calculateSum(firstNameCurrent, CHAL_MAP)))}) + birthday ${formatNumber(dayNumber)} → ${formatNumber(thoughtProcess)}`,
      22: `${cleanString(birthNameClean)}: ${cleanString(birthNameClean).length} letters → ${formatNumber(anchor)}`,
      23: `${cleanString(currentNameClean)}: ${cleanString(currentNameClean).length} letters → ${formatNumber(reliability)}`,
      24: `${[...`${dayRaw}${monthRaw}${yearRaw}`].join(' + ')} = ${birthDateDigitSum} → ${formatNumber(lifePath)}`,
      25: `${[...String(dayRaw)].join(' + ')} → ${formatNumber(dayNumber)}`,
    };
    items.forEach(item => { item.calculation = calculations[item.id]; });

    const currentAge = getCurrentAge(dayRaw, monthRaw, yearRaw, today);
    const transitYears: TransitYear[] = Array.from({ length: 101 }, (_, age) => {
      const physical = getActiveTransitLetter(birthNameParts.first, age);
      const mental = getActiveTransitLetter(birthNameParts.middle, age);
      const spiritual = getActiveTransitLetter(birthNameParts.last, age);
      const hiddenEssence = (physical?.value ?? 0) + (mental?.value ?? 0) + (spiritual?.value ?? 0);
      return {
        age,
        year: yearRaw + age,
        physical,
        mental,
        spiritual,
        hiddenEssence,
        essence: hiddenEssence === 11 || hiddenEssence === 22
          ? hiddenEssence
          : reduceToSingleDigit(hiddenEssence),
      };
    });

    const currentLetters = [
      getActiveTransitLetter(currentNameParts.first, Math.max(0, currentAge - 1)),
      getActiveTransitLetter(currentNameParts.middle, Math.max(0, currentAge - 1)),
      getActiveTransitLetter(currentNameParts.last, Math.max(0, currentAge - 1)),
    ].filter((letter): letter is TransitLetter => letter !== null);
    const energyCodeTotal = currentLetters.reduce((sum, letter) => sum + letter.value, 0);

    const birthLetters = cleanString(birthNameClean);
    const milestones: Milestone[] = [];
    let startingYear = yearRaw;
    for (let index = 0; index < birthLetters.length; index++) {
      const overtone = reduceToSingleDigit(
        String(startingYear).split('').reduce((sum, digit) => sum + Number(digit), 0)
      );
      const milestoneYear = startingYear + overtone;
      milestones.push({
        step: index + 1,
        letter: birthLetters[index],
        startYear: startingYear,
        overtone,
        milestoneYear,
      });
      startingYear = milestoneYear;
    }

    const nameSegments = [
      { name: 'First name', value: birthNameParts.first },
      { name: 'Middle name', value: birthNameParts.middle },
      { name: 'Last name', value: birthNameParts.last },
    ].filter(segment => segment.value.length > 0);
    const redLetterAges = nameSegments.map(segment => {
      const values = cleanString(segment.value).split('').map(letter => getCharValue(letter, PYTH_MAP));
      const ages: number[] = [];
      let total = 0;
      let index = 0;
      while (values.length > 0 && total + values[index % values.length] <= 100) {
        total += values[index % values.length];
        ages.push(total);
        index++;
      }
      return { name: segment.name, ages };
    });
    const agesByName = new Map<number, number>();
    for (const segment of redLetterAges) {
      for (const age of segment.ages) {
        agesByName.set(age, (agesByName.get(age) ?? 0) + 1);
      }
    }
    const overlappingAges = [...agesByName.entries()]
      .filter(([, count]) => count > 1)
      .map(([age]) => age)
      .sort((a, b) => a - b);
    const markedAges = [...agesByName.keys()].sort((a, b) => a - b);
    const significantAgeRuns: number[][] = [];
    let ageRun: number[] = [];
    for (const age of markedAges) {
      if (ageRun.length > 0 && age !== ageRun[ageRun.length - 1] + 1) {
        if (ageRun.length > 1) significantAgeRuns.push(ageRun);
        ageRun = [];
      }
      ageRun.push(age);
    }
    if (ageRun.length > 1) significantAgeRuns.push(ageRun);

    const expressionCounts = Object.fromEntries(
      EXPRESSION_COMPONENT_NAMES.map(name => [name, 0])
    ) as Record<string, number>;
    for (const letter of birthLetters) {
      const style = EXPRESSION_STYLES[letter];
      expressionCounts[style]++;
    }
    const largestExpressionCount = Math.max(...Object.values(expressionCounts));
    const expressionComponents: ExpressionComponent[] = EXPRESSION_COMPONENT_NAMES.map(name => {
      const count = expressionCounts[name];
      const strength = count >= largestExpressionCount * 0.6
        ? 'Strong'
        : count < largestExpressionCount * 0.25
          ? 'Weak'
          : 'Average';
      return { name, count, strength };
    });

    const dateDigits = `${dayRaw}${monthRaw}${yearRaw}`;
    const firstWorkingNumber = [...dateDigits].reduce((sum, digit) => sum + Number(digit), 0);
    const secondWorkingNumber = reduceToSingleDigit(firstWorkingNumber);
    const thirdWorkingNumber = firstWorkingNumber - 2 * Number(dateDigits[0]);
    const fourthWorkingNumber = reduceToSingleDigit(thirdWorkingNumber);
    const workingNumbers = [
      firstWorkingNumber,
      secondWorkingNumber,
      thirdWorkingNumber,
      fourthWorkingNumber,
    ];
    const digitString = `${dateDigits}${workingNumbers.join('')}`;
    const counts = Array.from({ length: 10 }, (_, digit) =>
      digit === 0 ? 0 : [...digitString].filter(char => Number(char) === digit).length
    );
    const psychomatrixLines: PsychomatrixLine[] = [
      { name: 'Sense of Purpose', description: 'Desires balanced with capabilities (1, 4, 7).', count: counts[1] + counts[4] + counts[7] },
      { name: 'Aptitude for Family', description: 'Interest in close relationships (2, 5, 8).', count: counts[2] + counts[5] + counts[8] },
      { name: 'Stability', description: 'Habits balanced with openness to change (3, 6, 9).', count: counts[3] + counts[6] + counts[9] },
      { name: 'Self-Esteem', description: 'Confidence in realizing potential (1, 2, 3).', count: counts[1] + counts[2] + counts[3] },
      { name: 'Working Efficiency', description: 'Capacity for work and material welfare (4, 5, 6).', count: counts[4] + counts[5] + counts[6] },
      { name: 'Talent', description: 'Potential talents (7, 8, 9).', count: counts[7] + counts[8] + counts[9] },
      { name: 'Spirituality', description: 'Unity of beliefs and perception (1, 5, 9).', count: counts[1] + counts[5] + counts[9] },
      { name: 'Temperament', description: 'Temperament and intimate relationships (3, 5, 7).', count: counts[3] + counts[5] + counts[7] },
    ];

    const energyLetters = birthLetters.split('').map(letter => ({
      letter,
      value: getCharValue(letter, PYTH_MAP),
      ...ENERGY_REALMS[letter],
    }));
    const realms = ['Action', 'Intelligence', 'Feelings', 'Higher Self'].map(name => {
      const total = energyLetters
        .filter(letter => letter.realm === name)
        .reduce((sum, letter) => sum + letter.value, 0);
      return { name, total, reduced: reduceToSingleDigit(total) };
    });
    const attributes = ['Creative', 'Adaptability', 'Grounded'].map(name => {
      const total = energyLetters
        .filter(letter => letter.attribute === name)
        .reduce((sum, letter) => sum + letter.value, 0);
      return { name, total, reduced: reduceToSingleDigit(total) };
    });

    const birthSoulGuidance = reduceNumber(calculateSum(birthNameClean, CHAL_MAP, 'vowel'));
    const birthImpression = reduceNumber(calculateSum(birthNameClean, CHAL_MAP, 'consonant'));
    const pythagoreanExpression = reduceNumber(heartsDesire + innerChild);
    const chaldeanExpression = reduceNumber(calculateSum(birthNameClean, CHAL_MAP));
    const bridges: BridgeNumber[] = [
      {
        name: 'Soul Mission / Soul Gift',
        description: 'Use your natural birthday strengths to support your life direction.',
        leftLabel: 'Soul Mission (Life Path)',
        leftValue: lifePath,
        rightLabel: 'Soul Gift (Birthday)',
        rightValue: dayNumber,
        value: calculateBridgeNumber(lifePath, dayNumber),
      },
      {
        name: 'Soul Mission / Karma Vehicle (Pythagorean)',
        description: 'Align your life purpose with the abilities expressed by your birth name.',
        leftLabel: 'Soul Mission (Life Path)',
        leftValue: lifePath,
        rightLabel: 'Karma Vehicle (Pythagorean Expression)',
        rightValue: pythagoreanExpression,
        value: calculateBridgeNumber(lifePath, pythagoreanExpression),
      },
      {
        name: "Heart's Desire / Inner Child (Pythagorean)",
        description: 'Bring inner desires into harmony with patterns shaped by early life.',
        leftLabel: "Heart's Desire",
        leftValue: heartsDesire,
        rightLabel: 'Inner Child',
        rightValue: innerChild,
        value: calculateBridgeNumber(heartsDesire, innerChild),
      },
      {
        name: "Heart's Desire / Karma Vehicle (Pythagorean)",
        description: 'Connect what motivates you inwardly with your natural abilities.',
        leftLabel: "Heart's Desire",
        leftValue: heartsDesire,
        rightLabel: 'Karma Vehicle (Pythagorean Expression)',
        rightValue: pythagoreanExpression,
        value: calculateBridgeNumber(heartsDesire, pythagoreanExpression),
      },
      {
        name: 'Soul Mission / Karma Vehicle (Chaldean)',
        description: "Align your life direction with your birth name's Chaldean expression.",
        leftLabel: 'Soul Mission (Life Path)',
        leftValue: lifePath,
        rightLabel: 'Karma Vehicle (Chaldean Expression)',
        rightValue: chaldeanExpression,
        value: calculateBridgeNumber(lifePath, chaldeanExpression),
      },
      {
        name: 'Soul Inner Guidance / Impression (Chaldean)',
        description: 'Connect inner guidance with the personality you present to others.',
        leftLabel: 'Soul Inner Guidance',
        leftValue: birthSoulGuidance,
        rightLabel: 'Impression',
        rightValue: birthImpression,
        value: calculateBridgeNumber(birthSoulGuidance, birthImpression),
      },
      {
        name: 'Soul Inner Guidance / Karma Vehicle (Chaldean)',
        description: 'Let inner guidance shape how you express your abilities in the world.',
        leftLabel: 'Soul Inner Guidance',
        leftValue: birthSoulGuidance,
        rightLabel: 'Karma Vehicle (Chaldean Expression)',
        rightValue: chaldeanExpression,
        value: calculateBridgeNumber(birthSoulGuidance, chaldeanExpression),
      },
    ];

    const bridgeSources: Record<string, string> = {
      'Soul Mission (Life Path)': calculations[24],
      'Soul Gift (Birthday)': calculations[25],
      "Heart's Desire": calculations[4],
      'Inner Child': calculations[2],
      'Karma Vehicle (Pythagorean Expression)': `Heart's Desire ${heartsDesire} + Inner Child ${innerChild} = ${heartsDesire + innerChild} → ${formatNumber(pythagoreanExpression)}`,
      'Karma Vehicle (Chaldean Expression)': `${letterCalculation(birthNameClean, CHAL_MAP)} → ${formatNumber(chaldeanExpression)}`,
      'Soul Inner Guidance': `${letterCalculation(birthNameClean, CHAL_MAP, 'vowel')} → ${formatNumber(birthSoulGuidance)}`,
      'Impression': `${letterCalculation(birthNameClean, CHAL_MAP, 'consonant')} → ${formatNumber(birthImpression)}`,
    };
    bridges.forEach(bridge => {
      bridge.leftCalculation = bridgeSources[bridge.leftLabel];
      bridge.rightCalculation = bridgeSources[bridge.rightLabel];
    });

    const houseCharacters = inputs.houseNumber.toUpperCase().match(/[A-Z0-9]/g) ?? [];
    const houseTotal = houseCharacters.reduce((sum, char) =>
      sum + (/\d/.test(char) ? Number(char) : getCharValue(char, PYTH_MAP)), 0
    );
    const houseNumber = houseCharacters.length > 0
      ? { input: inputs.houseNumber, total: houseTotal, number: reduceToSingleDigit(houseTotal) }
      : null;

    return {
      items,
      currentAge,
      highlightYear: reduceToSingleDigit(currentAge + currentAge + 1),
      transitYears,
      energyCode: currentLetters.map(letter => letter.letter).join(''),
      energyCodeTotal,
      energyCodeNumber: reduceToSingleDigit(energyCodeTotal),
      milestones,
      redLetterAges,
      overlappingAges,
      significantAgeRuns,
      expressionComponents,
      psychomatrix: { workingNumbers, digitString, counts, lines: psychomatrixLines },
      energyRealms: { letters: energyLetters, realms, attributes },
      bridges,
      houseNumber,
    };
  }, [inputs]);

  const displayedReport = reportResult ?? calculate;

  const handleLogout = async () => {
        try {
            const response = await fetch('/api/logout', { method: 'POST' });
            if (response.ok) {
                window.location.href = '/';
            } else {
                alert('Logout failed');
            }
        } catch {
            alert('An error occurred during logout');
        }
    }

  const submitReport = async () => {
    if (!calculate) {
      alert('Please fill all fields correctly');
      return;
    }

    setShowReport(true);
    setReportResult(calculate);
    setHistoryStatus('Saving report…');

    try {
      const response = await fetch('/api/history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ inputs, result: calculate }),
      });
      if (!response.ok) throw new Error('Unable to save report');
      setHistoryStatus('Saved to history.');
      await loadHistory();
    } catch {
      setHistoryStatus('Report shown, but it could not be saved to history.');
    }
  };

  const deleteHistoryEntry = async (entry: HistoryEntry) => {
    if (!window.confirm(`Delete the saved report for ${entry.inputs.birthName}? This cannot be undone.`)) return;

    setDeletingHistoryId(entry.id);
    setHistoryError('');
    try {
      const response = await fetch(`/api/history?id=${encodeURIComponent(entry.id)}`, { method: 'DELETE' });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.message || 'Unable to delete saved report');
      }
      setHistory(current => current.filter(item => item.id !== entry.id));
    } catch (error) {
      setHistoryError(error instanceof Error ? error.message : 'Unable to delete saved report.');
    } finally {
      setDeletingHistoryId(null);
    }
  };

  // --- RENDER ---
  return (
    <div className="min-h-screen bg-[#f5f6f2] font-sans text-[#202c29] selection:bg-[#dce9df] selection:text-[#203a31]">
      
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-[#e4e9e2] bg-[#fbfcf9]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-screen-2xl items-center justify-between gap-1 px-3 py-2 sm:gap-3 sm:px-6 sm:py-3 lg:px-8">
          <a href="/app" className="flex min-w-0 items-center gap-1.5 rounded-lg text-[#315d4c] sm:gap-3">
            <span className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#e9efe7] min-[360px]:flex sm:h-10 sm:w-10">
              <Compass size={21} strokeWidth={1.8} />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold leading-5 tracking-tight sm:text-base">NumeroScope</span>
              <span className="hidden text-xs text-slate-500 sm:block">Personal number profile</span>
            </span>
          </a>
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => {
                setHistoryOpen(open => !open);
                void loadHistory();
              }}
              aria-expanded={historyOpen}
              aria-controls="report-history"
              aria-label={`Saved reports, ${history.length}`}
              className="inline-flex min-h-11 items-center gap-1 rounded-xl px-2 text-sm font-medium text-slate-700 transition-colors hover:bg-[#eef2eb] hover:text-[#315d4c] sm:gap-2 sm:px-3"
            >
              <History size={17} />
              <span className="hidden sm:inline">History</span>
              <span className="rounded-full bg-[#e9efe7] px-2 py-0.5 text-xs font-semibold text-[#315d4c]">{history.length}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setInputs({ day: '', month: '', year: '', birthName: '', schoolName: '', currentName: '', houseNumber: '' });
                setReportResult(null);
                setShowReport(false);
              }}
              aria-label="New profile"
              className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl px-2 text-sm font-medium text-slate-600 transition-colors hover:bg-[#eef2eb] hover:text-[#315d4c] sm:px-3"
            >
              <RotateCcw size={16} />
              <span className="hidden sm:inline">New profile</span>
            </button>
            <button
              type="button"
              onClick={() => void handleLogout()}
              aria-label="Sign out"
              className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl px-2 text-sm font-medium text-slate-600 transition-colors hover:bg-red-50 hover:text-red-700 sm:px-3"
            >
              <LogOut size={16} />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto min-w-0 max-w-screen-2xl px-3 py-4 sm:px-6 sm:py-9 lg:px-8">
        {historyOpen && (
          <section id="report-history" className="mb-6 rounded-2xl border border-[#e2e7df] bg-white p-5 shadow-sm sm:p-6" aria-label="Saved report history">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-[#25352e]">Saved reports</h2>
                <p className="text-sm text-slate-500">Your 20 most recent saved reports.</p>
              </div>
              <button
                type="button"
                onClick={() => setHistoryOpen(false)}
                className="min-h-11 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
              >
                Close
              </button>
            </div>
            {historyError ? (
              <p className="mt-4 text-sm text-red-600" role="alert">{historyError}</p>
            ) : history.length > 0 ? (
              <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {history.map(entry => (
                  <div key={entry.id} className="flex items-stretch overflow-hidden rounded-lg border border-slate-200 bg-white">
                    <button
                      type="button"
                      onClick={() => {
                        setInputs(entry.inputs);
                        setReportResult(null);
                        setShowReport(true);
                        setHistoryOpen(false);
                      }}
                      className="min-w-0 flex-1 px-3 py-2 text-left text-sm transition-colors hover:bg-[#f1f5ef]"
                    >
                      <span className="block truncate font-medium text-slate-800">{entry.inputs.birthName}</span>
                      <span className="block text-xs text-slate-500">{entry.inputs.day}/{entry.inputs.month}/{entry.inputs.year} · {new Date(entry.createdAt).toLocaleDateString()}</span>
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete report for ${entry.inputs.birthName}`}
                      title="Delete saved report"
                      disabled={deletingHistoryId === entry.id}
                      onClick={() => void deleteHistoryEntry(entry)}
                      className="flex min-w-11 items-center justify-center border-l border-slate-200 px-3 text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm text-slate-500">No saved reports yet. Submit a report to add it to your history.</p>
            )}
          </section>
        )}
        
        {/* Input Form */}
        <section id="profile-form" className="mb-8 scroll-mt-24 transition-all duration-300">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void submitReport();
            }}
            className="w-full min-w-0 rounded-2xl border border-[#e2e7df] bg-white p-4 shadow-[0_12px_38px_rgba(32,44,41,0.06)] sm:rounded-3xl sm:p-8"
          >
            <div className="mb-7">
              <div className="mb-2 flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold text-[#34463c]">Profile details</h2>
                <span className="text-xs font-medium text-slate-500">{completedFields} of 4 required</span>
              </div>
            </div>
            
            <div className="grid gap-x-5 gap-y-6 md:grid-cols-2 xl:grid-cols-5">
              
              <fieldset className="min-w-0 space-y-2">
                <legend className="flex items-center gap-2 text-sm font-semibold text-[#34463c]">
                  <Calendar size={16} className="text-[#527c65]" /> Date of birth
                </legend>
                <div role="group" aria-label="Date of birth" className="grid grid-cols-[minmax(0,0.75fr)_minmax(0,1.7fr)_minmax(0,1.05fr)] gap-2">
                  <input aria-label="Birth day" type="number" name="day" placeholder="DD" min={1} max={31} value={inputs.day} onChange={handleInputChange} required className="min-w-0 [appearance:textfield] rounded-xl border border-slate-300 bg-white px-2 py-3 text-center transition-colors placeholder:text-slate-400 focus:border-[#527c65] focus:ring-2 focus:ring-[#527c65]/20 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"/>
                  <select aria-label="Birth month" name="month" value={inputs.month} onChange={handleInputChange} required className="min-w-0 rounded-xl border border-slate-300 bg-white px-2 py-3 transition-colors focus:border-[#527c65] focus:ring-2 focus:ring-[#527c65]/20">
                    <option value="" disabled>Month</option>
                    {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
                  </select>
                  <input aria-label="Birth year" type="number" name="year" placeholder="YYYY" min={1000} max={2100} value={inputs.year} onChange={handleInputChange} required className="min-w-0 [appearance:textfield] rounded-xl border border-slate-300 bg-white px-2 py-3 text-center transition-colors placeholder:text-slate-400 focus:border-[#527c65] focus:ring-2 focus:ring-[#527c65]/20 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"/>
                </div>
                <p className="text-xs leading-5 text-slate-500">Use the date on your birth record.</p>
              </fieldset>

              <div className="min-w-0 space-y-2">
                <label htmlFor="birthName" className="flex items-center gap-2 text-sm font-semibold text-[#34463c]"><User size={16} className="text-[#527c65]" /> Birth name</label>
                <input id="birthName" type="text" name="birthName" autoComplete="name" placeholder="Full name at birth" value={inputs.birthName} onChange={handleInputChange} required className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 transition-colors placeholder:text-slate-400 focus:border-[#527c65] focus:ring-2 focus:ring-[#527c65]/20"/>
                <p className="text-xs leading-5 text-slate-500">Enter your complete name as recorded at birth.</p>
              </div>

              <div className="min-w-0 space-y-2">
                <label htmlFor="schoolName" className="flex items-center gap-2 text-sm font-semibold text-[#34463c]"><BookOpen size={16} className="text-[#527c65]" /> Childhood name</label>
                <input id="schoolName" type="text" name="schoolName" placeholder="Name used as a child" value={inputs.schoolName} onChange={handleInputChange} required className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 transition-colors placeholder:text-slate-400 focus:border-[#527c65] focus:ring-2 focus:ring-[#527c65]/20"/>
                <p className="text-xs leading-5 text-slate-500">The name people used for you growing up.</p>
              </div>

              <div className="min-w-0 space-y-2">
                <label htmlFor="currentName" className="flex items-center gap-2 text-sm font-semibold text-[#34463c]"><User size={16} className="text-[#527c65]" /> Most-used name</label>
                <input id="currentName" type="text" name="currentName" placeholder="Name you use most" value={inputs.currentName} onChange={handleInputChange} required className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 transition-colors placeholder:text-slate-400 focus:border-[#527c65] focus:ring-2 focus:ring-[#527c65]/20"/>
                <p className="text-xs leading-5 text-slate-500">Use the name you have gone by for the longest.</p>
              </div>

              <div className="min-w-0 space-y-2">
                <label htmlFor="houseNumber" className="flex items-center gap-2 text-sm font-semibold text-[#34463c]"><Home size={16} className="text-[#527c65]" /> House / unit <span className="text-xs font-normal text-slate-500">Optional</span></label>
                <input id="houseNumber" type="text" name="houseNumber" placeholder="For example, 17F" value={inputs.houseNumber} onChange={handleInputChange} className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 transition-colors placeholder:text-slate-400 focus:border-[#527c65] focus:ring-2 focus:ring-[#527c65]/20"/>
                <p className="text-xs leading-5 text-slate-500">Enter only the house or apartment number.</p>
              </div>
            </div>

            <div className="mt-7 flex flex-col gap-3 border-t border-[#edf0eb] pt-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm leading-5 text-slate-500" role="status" aria-live="polite">
                {historyStatus || (calculate
                  ? 'Your details are ready. You can update them before creating the report.'
                  : completedFields < 4
                    ? 'Complete the birth date and three name fields to continue.'
                    : 'Check that the date is valid and each name contains English letters.')}
              </p>

              <button type="submit" disabled={!calculate} className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#315d4c] px-5 py-3 font-semibold text-white shadow-sm transition-colors hover:bg-[#274c3d] active:bg-[#203f33] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600 sm:min-w-56">
                {showReport ? 'Save new report' : 'Generate my report'}
                <ArrowRight size={17} />
              </button>
              {showReport && displayedReport && <a href="#report-start" className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#cbd9cb] px-4 py-2 text-sm font-semibold text-[#315d4c] sm:hidden">View report</a>}
            </div>
          </form>
        </section>

        {showReport && displayedReport && (
          <div id="report-start" className="min-w-0 scroll-mt-24 animate-in fade-in slide-in-from-bottom-10 duration-700">
            <div className="mb-4 flex flex-wrap items-center justify-end gap-3">
              {downloadError && <p role="alert" className="text-sm text-red-700">{downloadError}</p>}
              <button
                type="button"
                disabled={downloadingPdf}
                onClick={async () => {
                  setDownloadError('');
                  setDownloadingPdf(true);
                  try {
                    await downloadReportPdf(inputs, displayedReport);
                  } catch {
                    setDownloadError('Could not create the PDF. Please try again.');
                  } finally {
                    setDownloadingPdf(false);
                  }
                }}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#315d4c] px-4 py-2 text-sm font-semibold text-white hover:bg-[#274c3d] disabled:cursor-wait disabled:opacity-60 sm:w-auto"
              >
                <Download size={16} />
                {downloadingPdf ? 'Preparing PDF...' : 'Download PDF'}
              </button>
            </div>
            <nav aria-label="Report sections" className="sticky top-[60px] z-30 -mx-3 mb-6 border-y border-[#e4e9e2] bg-[#f5f6f2]/95 px-3 py-2 backdrop-blur-md sm:top-[69px] sm:mx-0 sm:mb-8 sm:overflow-x-auto sm:rounded-xl sm:border sm:px-3 sm:py-3">
              <div className="flex items-center gap-3 sm:hidden">
                <label htmlFor="mobile-report-section" className="shrink-0 text-xs font-semibold text-[#426c58]">Jump to</label>
                <select id="mobile-report-section" defaultValue="" onChange={event => {
                  const target = document.getElementById(event.currentTarget.value);
                  if (target) target.scrollIntoView({ block: 'start' });
                  event.currentTarget.value = '';
                }} className="min-h-11 min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-700">
                  <option value="" disabled>Choose a report section</option>
                  {REPORT_SECTIONS.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
                </select>
              </div>
              <ul className="hidden min-w-max items-center gap-2 sm:flex">
                {REPORT_SECTIONS.map(([id, label]) => (
                  <li key={id}>
                    <a href={`#${id}`} className="inline-flex min-h-9 items-center rounded-lg px-3 text-sm font-medium text-slate-600 transition-colors hover:bg-white hover:text-[#315d4c]">
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <section id="calculation-tables" className="scroll-mt-32 mb-10 space-y-4">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight text-[#25352e]">Letter value tables</h2>
                <p className="mt-1 text-sm text-slate-500">Use these charts to follow the name calculations throughout your report.</p>
              </div>
              <div className="grid gap-4 lg:grid-cols-2">
                {[
                  { name: 'Pythagorean', system: PYTHAGOREAN },
                  { name: 'Chaldean', system: CHALDEAN },
                ].map(({ name, system }) => (
                  <article key={name} className="rounded-2xl border border-[#e2e7df] bg-white p-5">
                    <h3 className="text-lg font-semibold text-slate-800">{name} letter values</h3>
                    <table className="mt-3 w-full text-left text-sm">
                      <thead className="bg-slate-100 text-xs uppercase text-slate-600">
                        <tr><th scope="col" className="px-3 py-2">Number</th><th scope="col" className="px-3 py-2">Letters</th></tr>
                      </thead>
                      <tbody>
                        {Object.entries(system).map(([number, letters]) => (
                          <tr key={number} className="border-t border-slate-100">
                            <th scope="row" className="px-3 py-2 font-semibold text-[#315d4c]">{number}</th>
                            <td className="px-3 py-2 text-slate-700">{letters.join(', ')}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {name === 'Chaldean' && <p className="mt-3 text-xs text-slate-500">The Chaldean letter chart uses values 1–8.</p>}
                  </article>
                ))}
              </div>
              <div className="rounded-2xl border border-[#e2e7df] bg-white p-5 text-sm leading-6 text-slate-700">
                <h3 className="text-lg font-semibold text-slate-800">Which system is used?</h3>
                <p className="mt-2"><strong>Pythagorean:</strong> Pythagorean core numbers and bridges, name transits, energy code, red-letter ages, energy realm totals, and letters in the home number.</p>
                <p className="mt-1"><strong>Chaldean:</strong> Chaldean core numbers and bridges.</p>
                <p className="mt-1"><strong>Other methods:</strong> Birth-date and age calculations use digits rather than a letter chart. Expression style uses its own letter groups, and the Pythagorean square uses a birth-date digit-counting method.</p>
              </div>
            </section>

            <div id="core-numbers" className="grid min-w-0 scroll-mt-32 grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {displayedReport.items.map((item) => (
                <div key={item.id} className="group relative flex min-w-0 flex-col justify-between rounded-2xl border border-[#e2e7df] bg-white p-4 shadow-[0_6px_20px_rgba(32,44,41,0.04)] transition-shadow hover:shadow-[0_12px_28px_rgba(32,44,41,0.09)] sm:p-5">
                  <div>
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="text-xs font-bold tracking-wider uppercase text-[#52715f]">{item.name}</h3>
                      <span className="text-xs font-mono text-slate-400">#{item.id}</span>
                    </div>
                    <p className="mb-3 text-xs font-semibold text-[#426c58]">Method: {CORE_CALCULATION_METHODS[item.id]}</p>
                    <p className="mb-4 text-sm font-medium leading-relaxed text-slate-600">{item.desc}</p>
                    {item.calculation && (
                      <div className="rounded-lg bg-slate-50 p-3 text-sm leading-6 text-slate-700 [overflow-wrap:anywhere]">
                        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-[#52715f]">Calculation</p>
                        <p>{item.calculation}</p>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-end pt-4 mt-2 border-t border-slate-100">
                    <div className="min-w-[3rem] max-w-full rounded-lg border border-[#e7ebe5] bg-[#f6f7f4] px-4 py-1 text-center font-mono text-3xl font-light text-[#315d4c] [overflow-wrap:anywhere]">
                      {formatNumber(item.val)}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <section id="annual-cycles" className="scroll-mt-32 mt-14 space-y-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#52715f]">02 · Timing</p>
                <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[#25352e]">Annual cycles & current phase</h2>
                <p className="mt-1 text-sm text-slate-500">Essence transits use Pythagorean values and birth-name segments; the energy code uses Pythagorean values and the most-used name. Age and year calculations use digits.</p>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                <article className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#52715f]">Current age</p>
                  <p className="mt-2 text-3xl font-light">{displayedReport.currentAge}</p>
                  <p className="mt-1 text-sm text-slate-500">Age on the current date</p>
                </article>
                <article className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#52715f]">Highlight year</p>
                  <p className="mt-1 text-xs text-slate-500">Method: current and next age · no letter chart</p>
                  <p className="mt-2 text-3xl font-light">{displayedReport.highlightYear}</p>
                  <p className="mt-1 text-sm text-slate-500">For ages {displayedReport.currentAge} to {displayedReport.currentAge + 1}</p>
                  <p className="mt-2 text-sm text-slate-700">{displayedReport.currentAge} + {displayedReport.currentAge + 1} = {showReduction(displayedReport.currentAge * 2 + 1)}</p>
                </article>
                <article className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#52715f]">Current energy code</p>
                  <p className="mt-1 text-xs text-slate-500">Method: Pythagorean letter values</p>
                  <p className="mt-2 text-3xl font-light">
                    {displayedReport.energyCode || '—'}
                    <span className="ml-2 text-xl text-slate-500">
                      {displayedReport.energyCodeTotal === displayedReport.energyCodeNumber
                        ? formatNumber(displayedReport.energyCodeNumber)
                        : `${displayedReport.energyCodeTotal}/${displayedReport.energyCodeNumber}`}
                    </span>
                  </p>
                  <p className="mt-1 text-sm text-slate-500">Age {displayedReport.currentAge}; based on the most-used name</p>
                  <p className="mt-2 text-sm text-slate-700">{[...displayedReport.energyCode].map(letter => `${letter}(${getCharValue(letter, PYTH_MAP)})`).join(' + ') || 'No active letters'} = {showReduction(displayedReport.energyCodeTotal)}</p>
                  <details className="mt-2 text-sm text-slate-600">
                    <summary className="min-h-11 cursor-pointer py-3 font-medium text-[#426c58]">Show active-letter cycles</summary>
                    {Object.entries(getNameParts(inputs.currentName)).filter(([, name]) => name).map(([label, name]) => {
                      const letters = cleanString(name);
                      const cycle = [...letters].reduce((sum, letter) => sum + getCharValue(letter, PYTH_MAP), 0);
                      const position = Math.max(0, displayedReport.currentAge - 1) % cycle;
                      const active = getActiveTransitLetter(name, Math.max(0, displayedReport.currentAge - 1));
                      return <p key={label} className="mt-2 break-words capitalize">{label}: {[...letters].map(letter => `${letter}(${getCharValue(letter, PYTH_MAP)})`).join(' + ')} = {cycle}-year cycle; position {position + 1}; active letter {active?.letter}.</p>;
                    })}
                  </details>
                </article>
              </div>

              <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
                <h3 className="font-semibold text-slate-800">Essence number timeline (birth to age 100)</h3>
                <p className="mt-3 text-sm text-slate-500">
                  Each letter remains active for its Pythagorean value in years. The hidden essence is the sum of active first, middle, and last-name letters; 11 and 22 remain master numbers.
                </p>
                <p className="mt-3 text-xs font-medium text-[#52715f] sm:hidden">Swipe sideways to see the full timeline.</p>
                <div className="mt-4 max-h-[28rem] max-w-full overflow-auto overscroll-contain rounded-lg border border-slate-200" role="region" aria-label="Essence timeline, scroll to view all years and columns" tabIndex={0}>
                  <table className="w-full min-w-[760px] text-left text-sm">
                    <thead className="sticky top-0 bg-slate-100 text-xs uppercase text-slate-600">
                      <tr>
                        <th className="sticky left-0 z-20 bg-slate-100 px-3 py-2">Year</th>
                        <th className="px-3 py-2">Age</th>
                        <th className="px-3 py-2">Physical</th>
                        <th className="px-3 py-2">Mental</th>
                        <th className="px-3 py-2">Spiritual</th>
                        <th className="px-3 py-2">Hidden essence</th>
                        <th className="px-3 py-2">Essence</th>
                      </tr>
                    </thead>
                    <tbody>
                      {displayedReport.transitYears.map(row => (
                        <tr key={row.age} className={row.age === displayedReport.currentAge ? 'bg-[#eef4ec] font-semibold' : 'border-t border-slate-100'}>
                          <td className={`sticky left-0 z-10 px-3 py-2 ${row.age === displayedReport.currentAge ? 'bg-[#eef4ec]' : 'bg-white'}`}>{row.year}</td>
                          <td className="px-3 py-2">{row.age}</td>
                          <td className="px-3 py-2">{row.physical ? `${row.physical.value} (${row.physical.letter})` : '—'}</td>
                          <td className="px-3 py-2">{row.mental ? `${row.mental.value} (${row.mental.letter})` : '—'}</td>
                          <td className="px-3 py-2">{row.spiritual ? `${row.spiritual.value} (${row.spiritual.letter})` : '—'}</td>
                          <td className="px-3 py-2">{[row.physical, row.mental, row.spiritual].filter((letter): letter is TransitLetter => letter !== null).map(letter => letter.value).join(' + ') || '0'} = {row.hiddenEssence}</td>
                          <td className="px-3 py-2">{row.hiddenEssence === 11 || row.hiddenEssence === 22 ? `${row.hiddenEssence} (master number)` : showReduction(row.hiddenEssence)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {!getNameParts(inputs.birthName).middle && (
                  <p className="mt-3 text-sm text-slate-500">No middle name was entered; its transit is left blank.</p>
                )}
              </div>

              <div className="grid min-w-0 gap-5">
                <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
                  <h3 className="font-semibold text-slate-800">Milestone years & overtones</h3>
                  <p className="mt-1 text-xs text-slate-500">Method: year digits and birth-name letter count · no letter chart</p>
                  <p className="mt-3 text-sm text-slate-500">The birth year advances by its reduced digit sum once for every letter in the birth name.</p>
                  <p className="mt-3 text-xs font-medium text-[#52715f] sm:hidden">Swipe sideways to see every column.</p>
                  <div className="mt-4 max-h-80 max-w-full overflow-auto overscroll-contain" role="region" aria-label="Milestone years, scroll to view the full table" tabIndex={0}>
                    <table className="w-full min-w-[580px] text-left text-sm">
                      <thead className="sticky top-0 bg-slate-100 text-xs uppercase text-slate-600">
                        <tr><th className="px-2 py-2">Step</th><th className="px-2 py-2">Letter</th><th className="px-2 py-2">Starting year</th><th className="px-2 py-2">Overtone</th><th className="px-2 py-2">Milestone year</th></tr>
                      </thead>
                      <tbody>
                        {displayedReport.milestones.map(row => (
                          <tr key={row.step} className="border-t border-slate-100">
                            <td className="px-2 py-2">{row.step}</td><td className="px-2 py-2">{row.letter}</td>
                            <td className="px-2 py-2">{row.startYear}</td><td className="px-2 py-2">{showReduction(row.startYear)}</td><td className="px-2 py-2">{row.startYear} + {row.overtone} = {row.milestoneYear}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
                  <h3 className="font-semibold text-slate-800">Red-letter ages</h3>
                  <p className="mt-1 text-xs text-slate-500">Method: Pythagorean letter values</p>
                  <p className="mt-3 text-sm text-slate-500">Add each letter value to the previous age, then start the next row with the first letter again. Each name part is calculated separately through age 100.</p>
                  <p className="mt-2 text-sm text-slate-500">Ages highlighted in red appear in more than one name part. Scroll across to see all name columns.</p>
                  <RedLetterChart birthName={inputs.birthName} segments={displayedReport.redLetterAges} overlappingAges={displayedReport.overlappingAges} />
                  <div className="mt-4 space-y-3">
                    {displayedReport.redLetterAges.map(segment => (
                      <div key={segment.name}>
                        <h3 className="text-sm font-semibold text-slate-700">{segment.name}</h3>
                        <p className="text-sm leading-6 text-slate-600">{segment.ages.join(', ')}</p>
                        <details className="mt-1 text-sm text-slate-600">
                          <summary className="min-h-11 cursor-pointer py-3 font-medium text-[#426c58]">Show each addition</summary>
                          <ol className="mt-2 max-h-48 space-y-1 overflow-auto">
                            {segment.ages.map((age, index) => {
                              const parts = getNameParts(inputs.birthName);
                              const part = segment.name === 'First name' ? parts.first : segment.name === 'Middle name' ? parts.middle : parts.last;
                              const letters = cleanString(part);
                              const letter = letters[index % letters.length];
                              return <li key={`${index}-${age}`}>{index === 0 ? 0 : segment.ages[index - 1]} + {letter}({getCharValue(letter, PYTH_MAP)}) = {age}</li>;
                            })}
                          </ol>
                        </details>
                      </div>
                    ))}
                    <div className="border-t border-slate-100 pt-3">
                      <h3 className="text-sm font-semibold text-[#426c58]">Ages repeated across name parts</h3>
                      <p className="text-sm leading-6 text-slate-600">{displayedReport.overlappingAges.length ? displayedReport.overlappingAges.join(', ') : 'None'}</p>
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-slate-700">Consecutive age runs</h3>
                      <p className="text-sm leading-6 text-slate-600">
                        {displayedReport.significantAgeRuns.length
                          ? displayedReport.significantAgeRuns.map(run => `${run[0]}-${run[run.length - 1]}`).join(', ')
                          : 'None'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section id="name-patterns" className="scroll-mt-32 mt-14 space-y-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#52715f]">03 · Character</p>
                <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[#25352e]">Name patterns</h2>
                <p className="mt-1 text-sm text-slate-500">These profiles use the full birth name and the letter classifications in the organizer.</p>
              </div>
              <article className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
                <h3 className="text-lg font-semibold">Expression style</h3>
                <p className="mt-1 text-sm text-slate-500">Method: expression style letter groups · no numerical letter values</p>
                <h4 className="mt-4 text-sm font-semibold text-slate-700">Expression style letter table</h4>
                <table className="mt-2 w-full text-left text-sm">
                  <thead className="bg-slate-100 text-xs uppercase text-slate-600"><tr><th scope="col" className="px-3 py-2">Component</th><th scope="col" className="px-3 py-2">Letters</th></tr></thead>
                  <tbody>
                    {EXPRESSION_COMPONENT_NAMES.map(name => (
                      <tr key={name} className="border-t border-slate-100">
                        <th scope="row" className="px-3 py-2 font-medium">{name}</th>
                        <td className="px-3 py-2">{Object.entries(EXPRESSION_STYLES).filter(([, style]) => style === name).map(([letter]) => letter).sort().join(', ')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="mt-1 text-sm text-slate-500">Strength is classified against the largest component: Strong at 60% or more, Weak below 25%, otherwise Average.</p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {displayedReport.expressionComponents.map(component => (
                    <div key={component.name} className="rounded-lg bg-slate-50 p-4">
                      <p className="text-sm font-semibold text-slate-700">{component.name}</p>
                      <p className="mt-1 text-2xl font-light">{component.count}</p>
                      <p className="text-sm text-[#426c58]">{component.strength}</p>
                      <p className="mt-2 text-xs leading-5 text-slate-600">Letters: {[...cleanString(inputs.birthName)].filter(letter => EXPRESSION_STYLES[letter] === component.name).join(', ') || 'none'}</p>
                      <p className="text-xs leading-5 text-slate-600">Largest count: {Math.max(...displayedReport.expressionComponents.map(item => item.count))}; 60% = {Math.max(...displayedReport.expressionComponents.map(item => item.count)) * 0.6}, 25% = {Math.max(...displayedReport.expressionComponents.map(item => item.count)) * 0.25}.</p>
                    </div>
                  ))}
                </div>
              </article>

              <article className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
                <h3 className="text-lg font-semibold">Energy Realms</h3>
                <p className="mt-1 text-sm text-slate-500">Method: energy realm letter groups + Pythagorean letter values</p>
                <p className="mt-1 text-sm text-slate-500">Each birth-name letter is grouped by realm and attribute; totals show the Pythagorean sum and its reduced value.</p>
                <h4 className="mt-4 text-sm font-semibold text-slate-700">Energy realms letter table</h4>
                <div className="mt-2 grid gap-2 sm:hidden">
                  {['Action', 'Intelligence', 'Feelings', 'Higher Self'].map(realm => (
                    <div key={realm} className="rounded-lg bg-slate-50 p-3">
                      <h5 className="text-sm font-semibold text-slate-800">{realm}</h5>
                      <dl className="mt-2 grid gap-1 text-sm">
                        {['Creative', 'Adaptability', 'Grounded'].map(attribute => (
                          <div key={attribute} className="flex flex-wrap gap-x-2">
                            <dt className="font-medium text-slate-600">{attribute}:</dt>
                            <dd className="text-slate-700">{Object.entries(ENERGY_REALMS).filter(([, classification]) => classification.realm === realm && classification.attribute === attribute).map(([letter]) => letter).sort().join(', ') || '—'}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  ))}
                </div>
                <div className="mt-2 hidden overflow-x-auto sm:block">
                  <table className="w-full min-w-[480px] text-left text-sm">
                    <thead className="bg-slate-100 text-xs uppercase text-slate-600">
                      <tr><th scope="col" className="px-3 py-2">Realm</th>{['Creative', 'Adaptability', 'Grounded'].map(attribute => <th scope="col" key={attribute} className="px-3 py-2">{attribute}</th>)}</tr>
                    </thead>
                    <tbody>
                      {['Action', 'Intelligence', 'Feelings', 'Higher Self'].map(realm => (
                        <tr key={realm} className="border-t border-slate-100">
                          <th scope="row" className="px-3 py-2 font-medium">{realm}</th>
                          {['Creative', 'Adaptability', 'Grounded'].map(attribute => (
                            <td key={attribute} className="px-3 py-2">{Object.entries(ENERGY_REALMS).filter(([, classification]) => classification.realm === realm && classification.attribute === attribute).map(([letter]) => letter).sort().join(', ') || '—'}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <h4 className="mt-5 text-sm font-semibold text-slate-700">Your energy realms calculation</h4>
                <div className="mt-3 grid gap-3 md:hidden">
                  {displayedReport.energyRealms.realms.map(realm => (
                    <div key={realm.name} className="min-w-0 rounded-lg border border-slate-200 p-3">
                      <div className="flex items-center justify-between gap-3">
                        <h5 className="font-semibold text-slate-800">{realm.name}</h5>
                        <span className="shrink-0 rounded-md bg-[#eef4ec] px-2 py-1 font-mono text-sm text-[#315d4c]">{formatNumber(realm.reduced)}</span>
                      </div>
                      <dl className="mt-3 space-y-2 text-sm">
                        {['Creative', 'Adaptability', 'Grounded'].map(attribute => {
                          const letters = displayedReport.energyRealms.letters.filter(letter => letter.realm === realm.name && letter.attribute === attribute);
                          const total = letters.reduce((sum, letter) => sum + letter.value, 0);
                          return (
                            <div key={attribute} className="min-w-0">
                              <dt className="font-medium text-slate-700">{attribute}</dt>
                              <dd className="mt-0.5 text-xs leading-5 text-slate-500 [overflow-wrap:anywhere]">{letters.map(letter => `${letter.letter}(${letter.value})`).join(' + ') || '—'} = {showReduction(total)}</dd>
                            </div>
                          );
                        })}
                      </dl>
                      <p className="mt-3 border-t border-slate-100 pt-2 text-xs leading-5 text-slate-500 [overflow-wrap:anywhere]">Realm total: {displayedReport.energyRealms.letters.filter(letter => letter.realm === realm.name).map(letter => letter.value).join(' + ') || '0'} = {showReduction(realm.total)}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-4 hidden overflow-x-auto md:block">
                  <table className="w-full min-w-[680px] text-left text-sm">
                    <thead className="bg-slate-100 text-xs uppercase text-slate-600">
                      <tr><th className="px-3 py-2">Realm</th><th className="px-3 py-2">Creative</th><th className="px-3 py-2">Adaptability</th><th className="px-3 py-2">Grounded</th><th className="px-3 py-2">Realm total</th></tr>
                    </thead>
                    <tbody>
                      {displayedReport.energyRealms.realms.map(realm => (
                        <tr key={realm.name} className="border-t border-slate-100">
                          <th className="px-3 py-3 font-semibold">{realm.name}</th>
                          {['Creative', 'Adaptability', 'Grounded'].map(attribute => {
                            const letters = displayedReport.energyRealms.letters.filter(letter => letter.realm === realm.name && letter.attribute === attribute);
                            const total = letters.reduce((sum, letter) => sum + letter.value, 0);
                            return (
                              <td key={attribute} className="px-3 py-3">
                                <span className="block text-slate-700">{letters.map(letter => `${letter.letter}(${letter.value})`).join(' + ') || '—'}</span>
                                <span className="text-xs text-slate-500">{showReduction(total)}</span>
                              </td>
                            );
                          })}
                          <td className="px-3 py-3 font-medium">{displayedReport.energyRealms.letters.filter(letter => letter.realm === realm.name).map(letter => letter.value).join(' + ') || '0'} = {showReduction(realm.total)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="mt-4 flex flex-wrap gap-3">
                  {displayedReport.energyRealms.attributes.map(attribute => (
                    <span key={attribute.name} className="max-w-full rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700 [overflow-wrap:anywhere]">
                      {attribute.name}: {displayedReport.energyRealms.letters.filter(letter => letter.attribute === attribute.name).map(letter => `${letter.letter}(${letter.value})`).join(' + ') || '0'} = {showReduction(attribute.total)}
                    </span>
                  ))}
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {displayedReport.energyRealms.letters.map((letter, index) => (
                    <span key={`${letter.letter}-${index}`} title={`${letter.realm} / ${letter.attribute}`} className="rounded-md border border-slate-200 px-2 py-1 text-xs text-slate-600">
                      {letter.letter} ({letter.value})
                    </span>
                  ))}
                </div>
              </article>
            </section>

            <section id="psychomatrix" className="scroll-mt-32 mt-14 space-y-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#52715f]">04 · Birth-date chart</p>
                <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[#25352e]">Pythagorean square</h2>
                <p className="mt-1 text-sm text-slate-500">Method: psychomatrix working numbers and birth-date digit counts · no letter chart</p>
                <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
                  <h3 className="text-sm font-semibold text-slate-700">Square reference table</h3>
                  <p className="mt-1 text-sm text-slate-500">Each digit is counted in its matching cell.</p>
                  <table className="mt-3 w-full table-fixed text-left text-sm" aria-label="Pythagorean square reference">
                    <tbody>
                      {[[1, 4, 7], [2, 5, 8], [3, 6, 9]].map(row => (
                        <tr key={row.join('-')}>
                          {row.map(number => <td key={number} className="border border-slate-200 p-2 align-top"><span className="font-semibold text-[#315d4c]">{number}</span><span className="block text-xs text-slate-600">{PSYCHOMATRIX_CELLS[number - 1].name}</span></td>)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                  <p className="mt-1 text-sm text-slate-500 [overflow-wrap:anywhere]">Working numbers: {displayedReport.psychomatrix.workingNumbers.join(', ')}. Final digit string: {displayedReport.psychomatrix.digitString}</p>
                <div className="mt-3 rounded-xl border border-slate-200 bg-white p-4 text-sm leading-6 text-slate-700">
                  <p>First working number: {[...`${Number(inputs.day)}${Number(inputs.month)}${Number(inputs.year)}`].join(' + ')} = {displayedReport.psychomatrix.workingNumbers[0]}</p>
                  <p>Second working number: {showReduction(displayedReport.psychomatrix.workingNumbers[0])}</p>
                  <p>Third working number: {displayedReport.psychomatrix.workingNumbers[0]} − (2 × {String(Number(inputs.day))[0]}) = {displayedReport.psychomatrix.workingNumbers[2]}</p>
                  <p>Fourth working number: {showReduction(displayedReport.psychomatrix.workingNumbers[2])}</p>
                  <p>Final string: {`${Number(inputs.day)}${Number(inputs.month)}${Number(inputs.year)}`} + {displayedReport.psychomatrix.workingNumbers.join(' + ')} = {displayedReport.psychomatrix.digitString} (joined together)</p>
                </div>
              </div>
              <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
                <div className="grid grid-cols-3 gap-2">
                  {[1, 4, 7, 2, 5, 8, 3, 6, 9].map(number => {
                    const cell = PSYCHOMATRIX_CELLS[number - 1];
                    const count = displayedReport.psychomatrix.counts[number];
                    return (
                      <article key={number} className="min-h-24 min-w-0 rounded-xl border border-slate-200 bg-white p-2 text-center sm:min-h-32 sm:p-3">
                        <p className="text-[10px] font-bold uppercase tracking-wide text-[#52715f] [overflow-wrap:anywhere] sm:text-xs">{cell.name}</p>
                        <p className="mt-2 break-all font-mono text-xl text-[#315d4c] sm:text-2xl">{count > 0 ? String(number).repeat(count) : '—'}</p>
                        <p className="mt-1 text-xs text-slate-500">{count} {count === 1 ? 'digit' : 'digits'}</p>
                        <p className="mt-2 hidden text-xs text-slate-500 [overflow-wrap:anywhere] sm:block">{cell.description}</p>
                      </article>
                    );
                  })}
                </div>
                <details className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-700 sm:hidden">
                  <summary className="min-h-11 cursor-pointer py-3 font-semibold text-[#426c58]">What the square numbers mean</summary>
                  <dl className="mt-3 space-y-3">
                    {PSYCHOMATRIX_CELLS.map(cell => (
                      <div key={cell.number}>
                        <dt className="font-semibold">{cell.number} · {cell.name}</dt>
                        <dd className="mt-0.5 text-slate-500">{cell.description}</dd>
                      </div>
                    ))}
                  </dl>
                </details>
                <div className="grid gap-3 sm:grid-cols-2">
                  {displayedReport.psychomatrix.lines.map(line => (
                    <article key={line.name} className="rounded-xl border border-slate-200 bg-white p-4">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-semibold text-slate-800">{line.name}</h3>
                        <span className="rounded-md bg-[#eef4ec] px-2 py-1 font-mono text-[#315d4c]">{line.count}</span>
                      </div>
                      <p className="mt-2 text-sm text-slate-500">{line.description}</p>
                      <p className="mt-1 text-xs text-slate-600">{(line.description.match(/\d/g) ?? []).map(digit => `${digit}s: ${displayedReport.psychomatrix.counts[Number(digit)]}`).join(' + ')} = {line.count}</p>
                    </article>
                  ))}
                </div>
              </div>
            </section>

            <section id="bridge-numbers" className="scroll-mt-32 mt-14 space-y-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#52715f]">05 · Connections</p>
                <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[#25352e]">Bridge numbers</h2>
                <p className="mt-1 text-sm text-slate-500">Each bridge is the absolute difference between its two core numbers. Name-based bridge values use the birth name. Pythagorean and Chaldean bridges use their respective letter charts; the Soul Mission / Soul Gift bridge uses the birth date only.</p>
              </div>
              <div className="grid gap-3 md:hidden">
                {displayedReport.bridges.map(bridge => (
                  <article key={bridge.name} className="min-w-0 rounded-xl border border-slate-200 bg-white p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="break-words font-semibold text-slate-800">{bridge.name}</h3>
                        <p className="mt-1 text-sm leading-6 text-slate-500">{bridge.description}</p>
                      </div>
                      <span aria-label={`Bridge number ${bridge.value}`} className="shrink-0 rounded-lg bg-[#eef4ec] px-3 py-1 font-mono text-xl font-semibold text-[#315d4c]">{bridge.value}</span>
                    </div>
                    <dl className="mt-4 grid gap-3 border-t border-slate-100 pt-3 text-sm">
                      <div className="min-w-0">
                        <dt className="font-semibold text-slate-700">{bridge.leftLabel}: {formatNumber(bridge.leftValue)}</dt>
                        {bridge.leftCalculation && <dd className="mt-1 text-xs leading-5 text-slate-500 [overflow-wrap:anywhere]">{bridge.leftCalculation}</dd>}
                      </div>
                      <div className="min-w-0">
                        <dt className="font-semibold text-slate-700">{bridge.rightLabel}: {formatNumber(bridge.rightValue)}</dt>
                        {bridge.rightCalculation && <dd className="mt-1 text-xs leading-5 text-slate-500 [overflow-wrap:anywhere]">{bridge.rightCalculation}</dd>}
                      </div>
                    </dl>
                    <p className="mt-4 break-words font-mono text-sm font-semibold text-[#315d4c]">|{bridge.leftValue} − {bridge.rightValue}| = {bridge.value}</p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">{BRIDGE_MEANINGS[bridge.value] ?? 'The reference does not provide an interpretation for this bridge number.'}</p>
                  </article>
                ))}
              </div>
              <div className="hidden overflow-x-auto rounded-xl border border-slate-200 bg-white md:block">
                <table className="w-full min-w-[700px] text-left text-sm">
                  <thead className="bg-slate-100 text-xs uppercase text-slate-600">
                    <tr><th className="px-4 py-3">Bridge</th><th className="px-4 py-3">First number</th><th className="px-4 py-3">Second number</th><th className="px-4 py-3">Bridge number</th></tr>
                  </thead>
                  <tbody>
                    {displayedReport.bridges.map(bridge => (
                      <tr key={bridge.name} className="border-t border-slate-100">
                        <th className="px-4 py-3 text-left">
                          <p className="font-semibold text-slate-700">{bridge.name}</p>
                          <p className="mt-1 font-normal text-slate-500">{bridge.description}</p>
                        </th>
                        <td className="px-4 py-3">{bridge.leftLabel}: {formatNumber(bridge.leftValue)}{bridge.leftCalculation && <p className="mt-1 text-xs leading-5 text-slate-500">{bridge.leftCalculation}</p>}</td>
                        <td className="px-4 py-3">{bridge.rightLabel}: {formatNumber(bridge.rightValue)}{bridge.rightCalculation && <p className="mt-1 text-xs leading-5 text-slate-500">{bridge.rightCalculation}</p>}</td>
                        <td className="px-4 py-3">
                          <p className="font-mono font-semibold text-[#315d4c]">|{bridge.leftValue} − {bridge.rightValue}| = {bridge.value}</p>
                          <p className="mt-1 text-xs text-slate-500">{BRIDGE_MEANINGS[bridge.value] ?? 'The reference does not provide an interpretation for this bridge number.'}</p>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section id="home-number" className="scroll-mt-32 mt-14 rounded-2xl border border-[#e2e7df] bg-white p-5 sm:p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#52715f]">06 · Your space</p>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[#25352e]">Home number</h2>
              <p className="mt-1 text-sm text-slate-500">Method: address digits + Pythagorean letter values</p>
              {displayedReport.houseNumber ? (
                <div className="mt-3 flex flex-wrap items-end gap-6">
                  <div>
                    <p className="text-sm text-slate-500">House / unit entered</p>
                    <p className="text-lg font-medium">{displayedReport.houseNumber.input}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Sum of digits and Pythagorean letter values</p>
                    <p className="text-lg font-medium">{displayedReport.houseNumber.total}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Reduced home number</p>
                    <p className="text-3xl font-light text-[#315d4c]">{displayedReport.houseNumber.number}</p>
                  </div>
                </div>
              ) : (
                <p className="mt-2 text-sm text-slate-500">Enter a house or apartment number above to calculate its number. Do not include the street name.</p>
              )}
              {displayedReport.houseNumber && (
                <p className="mt-4 text-sm leading-6 text-slate-700">Calculation: {(displayedReport.houseNumber.input.toUpperCase().match(/[A-Z0-9]/g) ?? []).map(char => /\d/.test(char) ? char : `${char}(${getCharValue(char, PYTH_MAP)})`).join(' + ')} = {showReduction(displayedReport.houseNumber.total)}</p>
              )}
            </section>

          </div>
        )}
      </main>
    </div>
  );
}
