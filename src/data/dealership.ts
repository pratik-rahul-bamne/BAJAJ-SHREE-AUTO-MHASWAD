export const DEALERSHIP = {
  name: "BAJAJ SHREE AUTO, MHASWAD",
  shortName: "SHREE AUTO",
  subtitle: "Mhaswad • Bajaj",
  owner: "Rupesh Mohite",
  tagline: "Go Electric. Go Chetak.",
  developer: "FixProbs Technologies",
  phoneDisplay: "7020991008",
  phoneHref: "tel:+917020991008",
  whatsappNumber: "917020991008",
  email: "shreeautomhaswad@gmail.com",
  emailHref: "mailto:shreeautomhaswad@gmail.com",
  branches: [
    {
      name: "Mayni Chowk Branch",
      address:
        "Satara Pandharpur Road, Near Indian Oil Petrol Pump, Mayni Chowk, Mhaswad.",
    },
    {
      name: "Pune-Satara Road Branch",
      address:
        "S. No. 245/1, Pune-Satara Road, Mhaswad, Tal. Man, Dist. Satara – 415509.",
    },
  ],
  bookingTeam: [
    { name: "Ramchandra Kamble", phone: "9529413231" },
    { name: "Vishal Virkar", phone: "8459589450" },
  ],
  financePartner: {
    company: "Shriram Finance",
    name: "Swapnil Mane",
    phone: "9767758200",
  },
} as const;

export function buildWhatsAppUrl(
  message?: string,
  whatsappNumber: string = DEALERSHIP.whatsappNumber
): string {
  const defaultMsg =
    "Hello Bajaj Shree Auto, Mhaswad! I would like to enquire about Bajaj Chetak Electric scooters and showroom offers.";
  const normalizedNum =
    whatsappNumber.replace(/\D/g, "") || DEALERSHIP.whatsappNumber;
  return `https://wa.me/${normalizedNum}?text=${encodeURIComponent(
    message ?? defaultMsg
  )}`;
}

export function buildModelWhatsAppUrl(
  modelName: string,
  color?: string,
  whatsappNumber: string = DEALERSHIP.whatsappNumber
): string {
  const colorPart = color ? ` (${color})` : "";
  return buildWhatsAppUrl(
    `Hello Bajaj Shree Auto, MHASWAD! I am interested in ${modelName}${colorPart}. Please share availability, on-road price, and finance options.`,
    whatsappNumber
  );
}
