export interface NinaMessageItem {
  id: string;
  senderPhone: string;
  senderName: string;
  timestamp: string;
  text: string;
  isAgentD2: boolean;
  campaignSource?: 'Email_Results' | 'Part_1' | 'Part_6_Imran_Leads' | 'Direct_WhatsApp';
}

export const SAMPLE_NINA_MESSAGES: NinaMessageItem[] = [
  {
    id: 'msg-1',
    senderPhone: '+971501234567',
    senderName: 'Tariq (Apex Properties)',
    timestamp: '10:45 AM',
    text: 'Hello, looking for a 3BR townhouse for rent in Albizia, client has budget 110k in 4 cheques.',
    isAgentD2: true,
    campaignSource: 'Part_6_Imran_Leads',
  },
  {
    id: 'msg-2',
    senderPhone: '+971529876543',
    senderName: 'Elena Rostova',
    timestamp: '11:15 AM',
    text: 'Hi Arslan, I am direct owner of villa in Basswood, vacant ready to lease.',
    isAgentD2: false,
    campaignSource: 'Part_1',
  },
  {
    id: 'msg-3',
    senderPhone: '+971553334455',
    senderName: 'Fahad (Gulf Capital)',
    timestamp: '01:20 PM',
    text: 'Looking for secondary market investor deal to buy in DAMAC Hills 2.',
    isAgentD2: true,
    campaignSource: 'Email_Results',
  },
];
