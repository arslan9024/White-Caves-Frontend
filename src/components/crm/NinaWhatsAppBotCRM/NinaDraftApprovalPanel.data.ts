export type DraftStatus = 'pending' | 'approved' | 'rejected';

export interface NinaDraftItem {
  id: string;
  leadName: string;
  phone: string;
  propertyRef: string;
  quotedAmountAed: number;
  draftTextEn: string;
  draftTextAr: string;
  confidence: number;
  createdAt: string;
  status: DraftStatus;
}

export const INITIAL_DRAFTS: NinaDraftItem[] = [
  {
    id: 'draft-001',
    leadName: 'Tariq Al Mansoori',
    phone: '+971 50 482 1901',
    propertyRef: 'DXB-MARINA-402',
    quotedAmountAed: 2450000,
    draftTextEn:
      'Hello Tariq, the 2BR Marina Gate residence is available for viewing tomorrow at 4:00 PM. Asking price is',
    draftTextAr:
      'مرحباً طارق، شقة غرفتين في مارينا جيت متاحة للمعاينة غداً الساعة 4:00 مساءً. السعر المطلوب هو',
    confidence: 96,
    createdAt: '2m ago',
    status: 'pending',
  },
  {
    id: 'draft-002',
    leadName: 'Elena Rostova',
    phone: '+971 52 910 3344',
    propertyRef: 'DXB-DOWNTOWN-118',
    quotedAmountAed: 185000,
    draftTextEn:
      'Hi Elena, Ejari renewal and 1-cheque annual lease terms are ready for your Downtown Boulevard unit at',
    draftTextAr:
      'مرحباً إيلينا، تجديد إيجاري وشروط الإيجار السنوي بشيك واحد جاهزة لوحدتك في بوليفارد وسط المدينة بقيمة',
    confidence: 92,
    createdAt: '7m ago',
    status: 'pending',
  },
];
