export type SanctumTier = 'COO' | 'DIRECTOR' | 'MANAGER';

export interface SanctumEmployee {
  readonly id: string;
  readonly name: string;
  readonly firstName: string;
  readonly tier: SanctumTier;
  readonly floor: number;
  readonly departmentCode: string;
  readonly departmentName: string;
  readonly roleTitle: string;
  readonly reportsToId: string | null;
}

export const FEMALE_NAME_ALLOWLIST: ReadonlySet<string> = new Set([
  'Zoe',
  'AI Corinne',
  'AI Olivia',
  'AI Selena',
  'AI Aurora',
  'AI Clara',
  'AI Sentinel',
  'AI Amira',
  'AI Maya',
  'AI Elena',
  'AI Theodora',
  'AI Sofia',
  'AI Victoria',
  'Amina',
  'Layla',
  'Nadia',
  'Yasmin',
  'Sara',
  'Mariam',
  'Fatima',
  'Huda',
  'Salma',
  'Rania',
  'Dina',
  'Lina',
  'Noor',
  'Reem',
  'Maya',
  'Farah',
  'Hana',
  'Leila',
  'Samira',
  'Amira',
  'Jana',
  'Tala',
  'Zeina',
  'Alia',
  'Celine',
  'Chloe',
  'Claire',
  'Elena',
  'Eva',
  'Grace',
  'Hannah',
  'Iris',
  'Julia',
  'lara',
  'Lara',
  'Laura',
  'Mia',
  'Naomi',
  'Nora',
  'Olivia',
  'Sophia',
  'Sofia',
  'Tara',
  'Vera',
  'Yara',
  'Zara',
  'Aisha',
  'Khadija',
  'Mona',
  'Sana',
  'lubna',
  'Lubna',
  'Nawal',
  'Rana',
  'Suha',
  'Wafa',
  'Basma',
  'Dalal',
  'Ghada',
  'Iman',
  'Kenza',
  'Lamia',
  'Malak',
  'Nesrine',
  'Oumaima',
  'Qamar',
  'Rasha',
  'Siham',
  'Thana',
  'Widad',
  'Yusra',
  'Zahra',
  'Asma',
  'Bayan',
  'Duha',
  'Fajr',
  'Ghalia',
  'Haifa',
  'Inas',
  'Jumana',
  'Kholoud',
  'Lujain',
  'Marwa',
  'Noura',
  'Rawan',
  'Shaima',
  'Tasnim',
  'Wijdan',
  'Zainab',
  'Abeer',
  'Bushra',
  'Dania',
  'Eman',
  'Faten',
  'Heba',
  'Intisar',
  'Kawthar',
  'Laila',
  'Manal',
  'Noha',
  'Omnia',
  'Riham',
  'Samar',
  'Tahani',
  'amal',
  'Amal',
  'Nadine',
  'dana',
  'Dana',
  'Ruba',
  'Sawsan',
  'Najla',
  'Hessa',
  'Moza',
  'Shamma',
  'Maitha',
  'Latifa',
  'Meera',
  'Aliaa',
  'Shaikha',
  'Hamda',
  'Mahra',
  'Ohood',
  'Budoor',
  'khawla',
  'Khawla',
  'Afra',
  'wadha',
  'Wadha',
]);

const FORBIDDEN_ENGINEERING_PATTERNS: ReadonlyArray<{ label: string; pattern: RegExp }> = [
  { label: 'cto', pattern: /\bcto\b/i },
  { label: 'software engineer', pattern: /\bsoftware engineer\b/i },
  { label: 'devops', pattern: /\bdevops\b/i },
  { label: 'compiler', pattern: /\bcompiler\b/i },
  { label: 'kernel', pattern: /\bkernel\b/i },
  { label: 'backend engineer', pattern: /\bbackend engineer\b/i },
  { label: 'frontend engineer', pattern: /\bfrontend engineer\b/i },
  { label: 'aegis', pattern: /\baegis\b/i },
];

export function assertSanctumRosterInvariants(roster: readonly SanctumEmployee[]): {
  readonly valid: boolean;
  readonly total: number;
  readonly cooCount: number;
  readonly directorCount: number;
  readonly managerCount: number;
  readonly errors: string[];
} {
  const errors: string[] = [];
  const ids = new Set<string>();
  let cooCount = 0;
  let directorCount = 0;
  let managerCount = 0;

  for (const emp of roster) {
    if (ids.has(emp.id)) errors.push(`Duplicate id: ${emp.id}`);
    ids.add(emp.id);

    if (emp.tier === 'COO') cooCount++;
    else if (emp.tier === 'DIRECTOR') directorCount++;
    else if (emp.tier === 'MANAGER') managerCount++;

    if (!FEMALE_NAME_ALLOWLIST.has(emp.firstName)) {
      errors.push(`Non-allowlisted female firstName: ${emp.firstName} (${emp.id})`);
    }
    const roleText = `${emp.roleTitle} ${emp.departmentName}`;
    for (const { label, pattern } of FORBIDDEN_ENGINEERING_PATTERNS) {
      if (pattern.test(roleText)) {
        errors.push(`Engineering keyword "${label}" forbidden in Sanctum: ${emp.id}`);
      }
    }
  }

  if (roster.length !== 121) errors.push(`Expected 121 employees, got ${roster.length}`);
  if (cooCount !== 1) errors.push(`Expected 1 COO, got ${cooCount}`);
  if (directorCount !== 12) errors.push(`Expected 12 Directors, got ${directorCount}`);
  if (managerCount !== 108) errors.push(`Expected 108 Managers, got ${managerCount}`);

  return {
    valid: errors.length === 0,
    total: roster.length,
    cooCount,
    directorCount,
    managerCount,
    errors,
  };
}
