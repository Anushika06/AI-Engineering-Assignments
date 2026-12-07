// Company knowledge for the TeleNova Broadband assistant. Everything the model
// is allowed to state as fact lives here and is rendered into the system instruction.

export const plans = [
  { name: 'Spark 50', speedMbps: 50, monthlyINR: 499, dataPolicy: '600 GB fair-use, then 5 Mbps', ott: 'None', installationINR: 999 },
  { name: 'Flow 100', speedMbps: 100, monthlyINR: 749, dataPolicy: '1.5 TB fair-use, then 10 Mbps', ott: '2 OTT apps', installationINR: 999 },
  { name: 'Surge 300', speedMbps: 300, monthlyINR: 1099, dataPolicy: '3 TB fair-use, then 25 Mbps', ott: '5 OTT apps', installationINR: 499 },
  { name: 'Apex 1000', speedMbps: 1000, monthlyINR: 1899, dataPolicy: 'Unlimited (no throttling)', ott: '8 OTT apps + static IP on request', installationINR: 0 },
];

export const billingRules = [
  'Prices are monthly rentals in INR and exclude 18% GST, which is added on the invoice.',
  'Invoices are generated on the same calendar day each month as the activation date and are due 7 days after the invoice date.',
  'A late fee of INR 100 applies if payment is not received within 5 days after the due date.',
  'Service is suspended 15 days after the due date; reconnection after suspension costs INR 250.',
  'Upgrades take effect immediately and are pro-rated for the rest of the cycle. Downgrades take effect from the next billing cycle.',
  'Plan changes are free once every 30 days; a second change inside 30 days costs INR 199.',
  'A payment that was debited but not credited is normally reflected within 48 hours; if it is still missing after 48 hours the customer should send the payment reference to billing support.',
  'Billing disputes must be raised within 30 days of the invoice date. Approved refunds are returned to the original payment method in 7 to 10 working days.',
  'Support staff, and this assistant, cannot waive late fees or promise credits. Only the billing team can approve those after reviewing the account.',
];

export const outageProcess = [
  'Step 1: Check the power and cable lights on the ONT/router. A red LOS light means the fibre signal is lost; a blinking power light means the device is booting.',
  'Step 2: Restart the router (power off for 30 seconds, then on) and wait 3 minutes.',
  'Step 3: If the LOS light is still red or several neighbours are also offline, treat it as an area outage and check the TeleNova status page (status.telenova.example) or the helpline for known incidents.',
  'Step 4: If there is no known incident, a technical ticket is raised with the helpline 1800-555-0147 (24x7). First-line support must resolve or schedule a visit within 48 hours.',
];

export const escalationMatrix = [
  'Level 1 - Helpline / chat support: first response within 4 hours.',
  'Level 2 - Regional technical team: engaged if the issue is not resolved in 48 hours; field visit scheduled within the next 24 hours.',
  'Level 3 - Nodal grievance officer (grievance@telenova.example): engaged if the issue is not resolved in 7 days. Resolution target is 15 days.',
  'Service credit: if a confirmed outage lasts more than 24 hours, the customer may request a rental credit of one day per full 24 hours of downtime (billing team approves it).',
];

export const supportScope = {
  helpline: '1800-555-0147 (24x7, toll free)',
  email: 'care@telenova.example',
  statusPage: 'status.telenova.example',
};

export function renderKnowledgeBase() {
  const planLines = plans
    .map(
      (p) =>
        `- ${p.name}: ${p.speedMbps} Mbps, INR ${p.monthlyINR}/month, ${p.dataPolicy}, OTT: ${p.ott}, installation INR ${p.installationINR}`
    )
    .join('\n');

  return [
    'PLANS',
    planLines,
    '',
    'BILLING RULES',
    ...billingRules.map((rule) => `- ${rule}`),
    '',
    'OUTAGE / TROUBLESHOOTING PROCESS',
    ...outageProcess.map((step) => `- ${step}`),
    '',
    'ESCALATION MATRIX',
    ...escalationMatrix.map((level) => `- ${level}`),
    '',
    'CONTACTS',
    `- Helpline: ${supportScope.helpline}`,
    `- Email: ${supportScope.email}`,
    `- Status page: ${supportScope.statusPage}`,
  ].join('\n');
}
