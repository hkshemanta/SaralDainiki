import { 
  Calculator, 
  Shield, 
  Layers, 
  Hash, 
  QrCode,
  Globe,
  Network,
  FileCode,
  Key,
  Fingerprint,
  Binary,
  Lock,
  MoreHorizontal,
  Palette,
  Clock,
  FileText,
  Percent,
  CalendarDays,
  LucideIcon, 
  FileCheck,
  Search,
  Activity,
  Coins,
  ArrowRightLeft,
  Ruler,
  Languages,
  CheckCircle,
  Route,
  Radar,
  BarChart3,
  Car,
} from "lucide-react";

export type ToolStatus = "available" | "coming-soon";
export type ToolCategory = "network" | "finance" | "security" | "utilities" | "others";

export interface Tool {
  id: string;
  name: string;
  description: string;
  status: ToolStatus;
  category: ToolCategory;
  icon: LucideIcon;
  isNew?: boolean;
}

export const tools: Tool[] = [
  // Top Available Tools
  
  {
    id: "qr-scanner",
    name: "QR Scanner",
    description: "Scan QR codes using camera or upload from device",
    status: "available",
    category: "utilities",
    icon: QrCode,
  },
  {
    id: "bluebook-tax",
    name: "Bluebook Tax",
    description: "Calculate vehicle tax, insurance & fines (FY 2081/082)",
    status: "available",
    category: "finance",
    icon: Car,
  },
  {
    id: "emi-calculator",
    name: "EMI Calculator",
    description: "Calculate your Equated Monthly Installment for loans",
    status: "available",
    category: "finance",
    icon: Calculator,
  },
  {
    id: "unit-converter",
    name: "Unit Converter",
    description: "Convert between units of length, weight, temperature & more",
    status: "available",
    category: "utilities",
    icon: Ruler,
  },
  // currency-converter removed: moved to dedicated /currency page

  {
    id: "age-calculator",
    name: "Age Calculator",
    description: "Calculate age from birth date",
    status: "available",
    category: "others",
    icon: CalendarDays,
  },
  {
    id: "date-converter",
    name: "Date Converter",
    description: "Convert dates between AD and BS calendars",
    status: "available",
    category: "others",
    icon: ArrowRightLeft,
  },
  {
    id: "subnet-calculator",
    name: "Subnet Calculator",
    description: "Advanced IPv4 & IPv6 subnet calculator",
    status: "available",
    category: "network",
    icon: Layers,
  },
  {
    id: "password-strength",
    name: "Password Checker",
    description: "Analyze password strength with entropy and crack time",
    status: "available",
    category: "security",
    icon: Shield,
  },
  {
    id: "base64-encoder",
    name: "Base64 Encoder",
    description: "Encode and decode text or files using Base64",
    status: "available",
    category: "utilities",
    icon: FileCode,
  },
  {
    id: "hash-generator",
    name: "Hash Generator",
    description: "Generate MD5, SHA-1, SHA-256, SHA-512 hashes with HMAC",
    status: "available",
    category: "security",
    icon: Hash,
  },
  /*
  {
    id: "port-checker",
    name: "Port Checker",
    description: "Check real time open or closed network ports",
    status: "available",
    category: "network",
    icon: Network,
  },
  {
    id: "ssl-checker",
    name: "SSL Checker",
    description: "Check SSL certificate validity and details",
    status: "available",
    category: "security",
    icon: Lock,
  },

/*
  // Advanced Network Tools
  {
    id: "dns-lookup",
    name: "DNS Lookup",
    description: "Query A, AAAA, MX, TXT, NS, CNAME records via Google DNS",
    status: "available",
    category: "network",
    icon: Search,
  },
  {
    id: "http-headers",
    name: "HTTP Headers",
    description: "Analyze HTTP response headers and security audit",
    status: "available",
    category: "network",
    icon: FileCode,
  },
  {
    id: "subdomain-scanner",
    name: "Subdomain Scanner",
    description: "Discover subdomains of any domain",
    status: "available",
    category: "network",
    icon: Radar,
    isNew: false,
  }, */

  // Client-side tools
  {
    id: "jwt-decoder",
    name: "JWT Decoder",
    description: "Decode and inspect JSON Web Tokens",
    status: "available",
    category: "security",
    icon: Key,
    isNew: false,
  },
  {
    id: "uuid-generator",
    name: "UUID Generator",
    description: "Generate unique UUIDs v1 and v4",
    status: "available",
    category: "utilities",
    icon: Fingerprint,
    isNew: false,
  },
  {
    id: "binary-converter",
    name: "Binary Converter",
    description: "Convert between binary, decimal, hex, and octal",
    status: "available",
    category: "utilities",
    icon: Binary,
    isNew: false,
  },
  {
    id: "timestamp-converter",
    name: "Timestamp Tool",
    description: "Convert Unix timestamps to readable dates",
    status: "available",
    category: "others",
    icon: Clock,
    isNew: false,
  },
  {
    id: "lorem-generator",
    name: "Lorem Generator",
    description: "Generate placeholder text for designs",
    status: "available",
    category: "others",
    icon: FileText,
    isNew: false,
  },
  {
    id: "percentage-calc",
    name: "Percentage Calc",
    description: "Calculate percentages quickly",
    status: "available",
    category: "finance",
    icon: Percent,
    isNew: false,
  },
     {
    id: "ipo-result",
    name: "IPO Result",
    description: "Check IPO allotment result instantly using BOID",
    status: "available",
    category: "finance",
    icon: BarChart3,
    isNew: false,
  },

  // Coming Soon
 /* {
    id: "ping-test",
    name: "Ping Test",
    description: "Measure latency and packet loss to any server",
    status: "coming-soon",
    category: "network",
    icon: Activity,
  },
  {
    id: "whois-lookup",
    name: "WHOIS Lookup",
    description: "Get domain registration, registrar, and expiry details",
    status: "coming-soon",
    category: "network",
    icon: Globe,
  },
  {
    id: "traceroute",
    name: "Traceroute",
    description: "Trace network path and measure hop-by-hop latency",
    status: "coming-soon",
    category: "network",
    icon: Route,
  },
  {
    id: "nepali-unicode",
    name: "Nepali Unicode",
    description: "Type Nepali text using Roman letters and convert to Unicode नेपाली.",
    status: "coming-soon",
    category: "others",
    icon: Languages,
  },
  {
    id: "eligibility-checker",
    name: "Eligibility Checker",
    description: "Check eligibility based on age and date (BS & AD supported).",
    status: "coming-soon",
    category: "others",
    icon: CheckCircle,
  } */
];

export const categories: { id: ToolCategory | "all"; label: string; labelNp: string; icon?: LucideIcon }[] = [
  { id: "all", label: "All", labelNp: "सबै" },
  { id: "network", label: "Network", labelNp: "नेटवर्क", icon: Network },
  { id: "finance", label: "Finance", labelNp: "वित्त", icon: Calculator },
  { id: "security", label: "Security", labelNp: "सुरक्षा", icon: Shield },
  { id: "utilities", label: "Utilities", labelNp: "उपयोगिताहरू", icon: Layers },
  { id: "others", label: "Others", labelNp: "अन्य", icon: MoreHorizontal },
];

export const getToolsByCategory = (category: ToolCategory | "all") => {
  if (category === "all") return tools;
  return tools.filter(tool => tool.category === category);
};

export const getAvailableTools = () => tools.filter(t => t.status === "available");
export const getTopTools = () => tools.filter(t => t.status === "available").slice(0, 5);
export const getToolById = (id: string) => tools.find(t => t.id === id);
