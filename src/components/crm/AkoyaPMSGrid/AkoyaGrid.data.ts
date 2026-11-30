export interface AkoyaUnitRow {
  readonly id: string;
  readonly pNumber: string;
  readonly cluster: string;
  readonly layout: string;
  readonly bedrooms: number;
  readonly statusCode: number;
  readonly statusLabel: string;
  readonly annualRentAed: number;
  readonly areaSqFt: number;
  // Private fields (Masked when EyeOff is active)
  readonly doorNumber: string;
  readonly plotNumber: string;
  readonly ownerName: string;
  readonly ownerPhone: string;
}

export const SAMPLE_AKOYA_UNITS: AkoyaUnitRow[] = [
  {
    id: 'u-1',
    pNumber: 'P-10101',
    cluster: 'Albizia',
    layout: 'R2-M',
    bedrooms: 3,
    statusCode: 1,
    statusLabel: 'Available for Rent',
    annualRentAed: 110000,
    areaSqFt: 1881,
    doorNumber: 'V-12',
    plotNumber: 'PL-4402',
    ownerName: 'Rashid Al-Falasi',
    ownerPhone: '+971501112233',
  },
  {
    id: 'u-2',
    pNumber: 'P-10102',
    cluster: 'Albizia',
    layout: 'R2-E',
    bedrooms: 3,
    statusCode: 2,
    statusLabel: 'Looks Vacant',
    annualRentAed: 115000,
    areaSqFt: 1950,
    doorNumber: 'V-15',
    plotNumber: 'PL-4405',
    ownerName: 'Tariq Mansoor',
    ownerPhone: '+971502223344',
  },
  {
    id: 'u-3',
    pNumber: 'P-10601',
    cluster: 'Basswood',
    layout: 'RR-M',
    bedrooms: 3,
    statusCode: 1,
    statusLabel: 'Available for Rent',
    annualRentAed: 105000,
    areaSqFt: 1881,
    doorNumber: 'V-88',
    plotNumber: 'PL-6102',
    ownerName: 'Elena Rostova',
    ownerPhone: '+971554445566',
  },
  {
    id: 'u-4',
    pNumber: 'P-11105',
    cluster: 'Mimosa',
    layout: 'V-2',
    bedrooms: 3,
    statusCode: 6,
    statusLabel: 'Vacant',
    annualRentAed: 120000,
    areaSqFt: 2100,
    doorNumber: 'V-201',
    plotNumber: 'PL-8921',
    ownerName: 'Khalid Qasim',
    ownerPhone: '+971509998877',
  },
  {
    id: 'u-5',
    pNumber: 'P-11402',
    cluster: 'Pacifica',
    layout: 'R2-EE',
    bedrooms: 4,
    statusCode: 4,
    statusLabel: 'Rented',
    annualRentAed: 140000,
    areaSqFt: 2450,
    doorNumber: 'V-42',
    plotNumber: 'PL-3310',
    ownerName: 'Sunil Mehta',
    ownerPhone: '+971561234567',
  },
];
