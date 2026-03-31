"use client";

import { useState, useMemo } from "react";
import {
  Search,
  Home,
  DollarSign,
  TrendingUp,
  Calculator,
  Building2,
  PiggyBank,
  Percent,
  Clock,
  Shield,
  LayoutDashboard,
  User,
  ChevronRight,
  ArrowLeft,
  Save,
  BarChart3,
  Wallet,
  Landmark,
  Receipt,
  X,
  Check,
} from "lucide-react";

/* ─── Types ─────────────────────────────────────────────────────────── */

type View = "search" | "calculator" | "profile";

interface Property {
  id: number;
  address: string;
  city: string;
  state: string;
  price: number;
  image: string;
  beds: number;
  baths: number;
  sqft: number;
}

interface CalculatorInputs {
  purchasePrice: number;
  downPaymentPct: number;
  interestRate: number;
  termYears: number;
  monthlyRent: number;
  annualTaxes: number;
  annualInsurance: number;
  monthlyHOA: number;
}

interface SavedDeal {
  id: number;
  property: Property;
  inputs: CalculatorInputs;
  monthlyMortgage: number;
  monthlyCashFlow: number;
  capRate: number;
  cashOnCashROI: number;
  savedAt: string;
}

/* ─── Mock Data ─────────────────────────────────────────────────────── */

const MOCK_PROPERTIES: Property[] = [
  {
    id: 1,
    address: "1245 Oak Ridge Dr",
    city: "Austin",
    state: "TX",
    price: 385000,
    image:
      "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=600&h=400&fit=crop",
    beds: 3,
    baths: 2,
    sqft: 1850,
  },
  {
    id: 2,
    address: "782 Maple Creek Ln",
    city: "Raleigh",
    state: "NC",
    price: 275000,
    image:
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=600&h=400&fit=crop",
    beds: 4,
    baths: 3,
    sqft: 2200,
  },
  {
    id: 3,
    address: "309 Harbor View Ct",
    city: "Tampa",
    state: "FL",
    price: 442000,
    image:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&h=400&fit=crop",
    beds: 3,
    baths: 2.5,
    sqft: 2050,
  },
];

const DEFAULT_INPUTS: CalculatorInputs = {
  purchasePrice: 385000,
  downPaymentPct: 20,
  interestRate: 6.75,
  termYears: 30,
  monthlyRent: 2800,
  annualTaxes: 4200,
  annualInsurance: 1800,
  monthlyHOA: 150,
};

/* ─── Financial Helpers ─────────────────────────────────────────────── */

function calcMonthlyMortgage(
  principal: number,
  annualRate: number,
  termYears: number
): number {
  if (annualRate === 0) return principal / (termYears * 12);
  const r = annualRate / 100 / 12;
  const n = termYears * 12;
  return (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
}

function calcResults(inputs: CalculatorInputs) {
  const principal =
    inputs.purchasePrice * (1 - inputs.downPaymentPct / 100);
  const monthlyMortgage = calcMonthlyMortgage(
    principal,
    inputs.interestRate,
    inputs.termYears
  );
  const monthlyTaxes = inputs.annualTaxes / 12;
  const monthlyInsurance = inputs.annualInsurance / 12;
  const totalMonthlyExpense =
    monthlyMortgage + monthlyTaxes + monthlyInsurance + inputs.monthlyHOA;
  const monthlyCashFlow = inputs.monthlyRent - totalMonthlyExpense;
  const annualCashFlow = monthlyCashFlow * 12;
  const annualNOI =
    inputs.monthlyRent * 12 -
    inputs.annualTaxes -
    inputs.annualInsurance -
    inputs.monthlyHOA * 12;
  const capRate = (annualNOI / inputs.purchasePrice) * 100;
  const totalCashInvested = inputs.purchasePrice * (inputs.downPaymentPct / 100);
  const cashOnCashROI = (annualCashFlow / totalCashInvested) * 100;

  return {
    monthlyMortgage,
    monthlyCashFlow,
    capRate,
    cashOnCashROI,
    principal,
    monthlyTaxes,
    monthlyInsurance,
    totalMonthlyExpense,
    totalCashInvested,
    annualNOI,
  };
}

/* ─── Formatted Currency ────────────────────────────────────────────── */

function fmt(n: number): string {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

function fmtPct(n: number): string {
  return `${n.toFixed(2)}%`;
}

/* ─── Sidebar ───────────────────────────────────────────────────────── */

function Sidebar({
  view,
  setView,
}: {
  view: View;
  setView: (v: View) => void;
}) {
  const items: { id: View; label: string; icon: React.ReactNode }[] = [
    { id: "search", label: "Search", icon: <Search size={20} /> },
    {
      id: "calculator",
      label: "Calculator",
      icon: <Calculator size={20} />,
    },
    {
      id: "profile",
      label: "My Portfolio",
      icon: <LayoutDashboard size={20} />,
    },
  ];

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-slate-950 border-r border-slate-800 flex flex-col z-50">
      <div className="px-6 py-6 flex items-center gap-3 border-b border-slate-800">
        <div className="w-9 h-9 rounded-lg bg-emerald-500 flex items-center justify-center">
          <Building2 size={20} className="text-white" />
        </div>
        <div>
          <h1 className="text-white font-bold text-lg leading-tight tracking-tight">
            DealFlow
          </h1>
          <p className="text-slate-500 text-xs">Rental Analyzer</p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {items.map((item) => {
          const active = view === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setView(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-150 ${
                active
                  ? "bg-emerald-500/10 text-emerald-400"
                  : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
              }`}
            >
              <span
                className={`transition-colors ${
                  active ? "text-emerald-400" : "text-slate-500"
                }`}
              >
                {item.icon}
              </span>
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="px-4 py-4 border-t border-slate-800">
        <div className="flex items-center gap-3 px-2">
          <div className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center">
            <User size={16} className="text-slate-400" />
          </div>
          <div>
            <p className="text-slate-300 text-sm font-medium">Investor</p>
            <p className="text-slate-500 text-xs">Pro Plan</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

/* ─── Metric Card ───────────────────────────────────────────────────── */

function MetricCard({
  label,
  value,
  icon,
  trend,
  accent = "emerald",
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  trend?: "up" | "down";
  accent?: "emerald" | "blue" | "amber" | "rose";
}) {
  const accentMap: Record<string, string> = {
    emerald: "bg-emerald-500/10 text-emerald-400",
    blue: "bg-blue-500/10 text-blue-400",
    amber: "bg-amber-500/10 text-amber-400",
    rose: "bg-rose-500/10 text-rose-400",
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 hover:border-slate-700 transition-colors">
      <div className="flex items-center justify-between mb-3">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${accentMap[accent]}`}>
          {icon}
        </div>
        {trend && (
          <div
            className={`flex items-center gap-1 text-xs font-medium ${
              trend === "up" ? "text-emerald-400" : "text-rose-400"
            }`}
          >
            <TrendingUp
              size={14}
              className={trend === "down" ? "rotate-180" : ""}
            />
            {trend === "up" ? "Positive" : "Negative"}
          </div>
        )}
      </div>
      <p className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-1">
        {label}
      </p>
      <p className="text-white text-2xl font-bold tracking-tight">{value}</p>
    </div>
  );
}

/* ─── Form Field ────────────────────────────────────────────────────── */

function FormField({
  label,
  value,
  onChange,
  prefix,
  suffix,
  icon,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  prefix?: string;
  suffix?: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-slate-400 text-xs font-medium uppercase tracking-wider flex items-center gap-2">
        <span className="text-slate-500">{icon}</span>
        {label}
      </label>
      <div className="relative">
        {prefix && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm">
            {prefix}
          </span>
        )}
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
          className={`w-full bg-slate-800/50 border border-slate-700 rounded-lg py-2.5 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 transition-all ${
            prefix ? "pl-7" : "pl-3"
          } ${suffix ? "pr-12" : "pr-3"}`}
        />
        {suffix && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
}

/* ─── Search View ───────────────────────────────────────────────────── */

function SearchView({
  onSelectProperty,
}: {
  onSelectProperty: (p: Property) => void;
}) {
  const [searchQuery, setSearchQuery] = useState("");

  const filtered = MOCK_PROPERTIES.filter(
    (p) =>
      p.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.state.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 border border-slate-800 p-8 md:p-12">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="relative max-w-2xl">
          <div className="inline-flex items-center gap-2 bg-emerald-500/10 text-emerald-400 text-xs font-medium px-3 py-1.5 rounded-full mb-4">
            <TrendingUp size={14} />
            AI-Powered Analysis
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-3 tracking-tight">
            Find your next rental investment
          </h2>
          <p className="text-slate-400 text-base mb-6 max-w-lg">
            Search properties and instantly analyze ROI, cash flow, and cap
            rates to make data-driven investment decisions.
          </p>

          <div className="relative max-w-xl">
            <Search
              size={20}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              placeholder="Search by address, city, or state..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-800/80 backdrop-blur border border-slate-700 rounded-xl py-4 pl-12 pr-4 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 transition-all text-sm"
            />
          </div>
        </div>
      </div>

      {/* Results */}
      <div>
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-semibold text-white">
            Available Properties
          </h3>
          <span className="text-slate-500 text-sm">
            {filtered.length} results
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((property) => (
            <div
              key={property.id}
              className="group bg-slate-900 border border-slate-800 rounded-xl overflow-hidden hover:border-slate-700 transition-all hover:shadow-lg hover:shadow-emerald-500/5"
            >
              <div className="relative h-48 overflow-hidden">
                <img
                  src={property.image}
                  alt={property.address}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 right-3">
                  <p className="text-white font-bold text-lg">
                    {fmt(property.price)}
                  </p>
                </div>
              </div>

              <div className="p-5">
                <p className="text-white font-semibold text-sm mb-1">
                  {property.address}
                </p>
                <p className="text-slate-400 text-xs mb-4">
                  {property.city}, {property.state}
                </p>

                <div className="flex items-center gap-4 text-slate-400 text-xs mb-5">
                  <span className="flex items-center gap-1">
                    <Home size={12} />
                    {property.beds} beds
                  </span>
                  <span className="flex items-center gap-1">
                    <Receipt size={12} />
                    {property.baths} baths
                  </span>
                  <span className="flex items-center gap-1">
                    <BarChart3 size={12} />
                    {property.sqft.toLocaleString()} sqft
                  </span>
                </div>

                <button
                  onClick={() => onSelectProperty(property)}
                  className="w-full bg-emerald-500 hover:bg-emerald-400 text-white font-semibold text-sm py-2.5 rounded-lg flex items-center justify-center gap-2 transition-colors"
                >
                  <Calculator size={16} />
                  Analyze Deal
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── Calculator View ───────────────────────────────────────────────── */

function CalculatorView({
  property,
  onBack,
  onSave,
}: {
  property: Property;
  onBack: () => void;
  onSave: (
    property: Property,
    inputs: CalculatorInputs,
    results: ReturnType<typeof calcResults>
  ) => void;
}) {
  const [inputs, setInputs] = useState<CalculatorInputs>({
    ...DEFAULT_INPUTS,
    purchasePrice: property.price,
  });
  const [saved, setSaved] = useState(false);

  const results = useMemo(() => calcResults(inputs), [inputs]);

  const update = (key: keyof CalculatorInputs) => (value: number) =>
    setInputs((prev) => ({ ...prev, [key]: value }));

  const handleSave = () => {
    onSave(property, inputs, results);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={onBack}
          className="w-10 h-10 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400 hover:text-white hover:border-slate-600 transition-all"
        >
          <ArrowLeft size={18} />
        </button>
        <div className="flex-1">
          <h2 className="text-xl font-bold text-white">{property.address}</h2>
          <p className="text-slate-400 text-sm">
            {property.city}, {property.state} &middot; Listed at{" "}
            {fmt(property.price)}
          </p>
        </div>
        <button
          onClick={handleSave}
          className={`px-5 py-2.5 rounded-lg font-semibold text-sm flex items-center gap-2 transition-all ${
            saved
              ? "bg-emerald-500 text-white"
              : "bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/20"
          }`}
        >
          {saved ? <Check size={16} /> : <Save size={16} />}
          {saved ? "Saved!" : "Save Deal"}
        </button>
      </div>

      {/* Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Form */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
              <Calculator size={16} className="text-blue-400" />
            </div>
            <h3 className="text-white font-semibold">Investment Parameters</h3>
          </div>

          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                label="Purchase Price"
                value={inputs.purchasePrice}
                onChange={update("purchasePrice")}
                prefix="$"
                icon={<DollarSign size={14} />}
              />
              <FormField
                label="Down Payment"
                value={inputs.downPaymentPct}
                onChange={update("downPaymentPct")}
                suffix="%"
                icon={<PiggyBank size={14} />}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                label="Interest Rate"
                value={inputs.interestRate}
                onChange={update("interestRate")}
                suffix="%"
                icon={<Percent size={14} />}
              />
              <FormField
                label="Loan Term"
                value={inputs.termYears}
                onChange={update("termYears")}
                suffix="yrs"
                icon={<Clock size={14} />}
              />
            </div>

            <div className="border-t border-slate-800 pt-5">
              <p className="text-slate-500 text-xs font-medium uppercase tracking-wider mb-4">
                Income &amp; Expenses
              </p>
              <div className="space-y-4">
                <FormField
                  label="Monthly Rent"
                  value={inputs.monthlyRent}
                  onChange={update("monthlyRent")}
                  prefix="$"
                  icon={<Wallet size={14} />}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    label="Annual Taxes"
                    value={inputs.annualTaxes}
                    onChange={update("annualTaxes")}
                    prefix="$"
                    icon={<Landmark size={14} />}
                  />
                  <FormField
                    label="Annual Insurance"
                    value={inputs.annualInsurance}
                    onChange={update("annualInsurance")}
                    prefix="$"
                    icon={<Shield size={14} />}
                  />
                </div>
                <FormField
                  label="Monthly HOA"
                  value={inputs.monthlyHOA}
                  onChange={update("monthlyHOA")}
                  prefix="$"
                  icon={<Building2 size={14} />}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Results Dashboard */}
        <div className="space-y-5">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
              <BarChart3 size={16} className="text-emerald-400" />
            </div>
            <h3 className="text-white font-semibold">Results Dashboard</h3>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-2 gap-4">
            <MetricCard
              label="Monthly Mortgage"
              value={fmt(results.monthlyMortgage)}
              icon={<Home size={18} />}
              accent="blue"
            />
            <MetricCard
              label="Monthly Cash Flow"
              value={fmt(results.monthlyCashFlow)}
              icon={<DollarSign size={18} />}
              trend={results.monthlyCashFlow >= 0 ? "up" : "down"}
              accent="emerald"
            />
            <MetricCard
              label="Cap Rate"
              value={fmtPct(results.capRate)}
              icon={<TrendingUp size={18} />}
              accent="amber"
            />
            <MetricCard
              label="Cash-on-Cash ROI"
              value={fmtPct(results.cashOnCashROI)}
              icon={<Percent size={18} />}
              trend={results.cashOnCashROI >= 0 ? "up" : "down"}
              accent={results.cashOnCashROI >= 0 ? "emerald" : "rose"}
            />
          </div>

          {/* Breakdown */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <h4 className="text-white text-sm font-semibold mb-4">
              Expense Breakdown
            </h4>
            <div className="space-y-3">
              {[
                {
                  label: "Mortgage (P&I)",
                  value: results.monthlyMortgage,
                  color: "bg-blue-500",
                },
                {
                  label: "Property Tax",
                  value: results.monthlyTaxes,
                  color: "bg-amber-500",
                },
                {
                  label: "Insurance",
                  value: results.monthlyInsurance,
                  color: "bg-purple-500",
                },
                {
                  label: "HOA",
                  value: inputs.monthlyHOA,
                  color: "bg-rose-500",
                },
              ].map((item) => {
                const pct =
                  results.totalMonthlyExpense > 0
                    ? (item.value / results.totalMonthlyExpense) * 100
                    : 0;
                return (
                  <div key={item.label}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-slate-400">{item.label}</span>
                      <span className="text-slate-300 font-medium">
                        {fmt(item.value)}
                      </span>
                    </div>
                    <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${item.color} rounded-full transition-all duration-500`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 pt-4 border-t border-slate-800 flex items-center justify-between">
              <span className="text-slate-400 text-sm font-medium">
                Total Monthly Expense
              </span>
              <span className="text-white text-lg font-bold">
                {fmt(results.totalMonthlyExpense)}
              </span>
            </div>
          </div>

          {/* Investment Summary */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <h4 className="text-white text-sm font-semibold mb-4">
              Investment Summary
            </h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-slate-500 text-xs mb-1">
                  Down Payment (Cash In)
                </p>
                <p className="text-white font-semibold">
                  {fmt(results.totalCashInvested)}
                </p>
              </div>
              <div>
                <p className="text-slate-500 text-xs mb-1">Loan Amount</p>
                <p className="text-white font-semibold">
                  {fmt(results.principal)}
                </p>
              </div>
              <div>
                <p className="text-slate-500 text-xs mb-1">
                  Annual NOI
                </p>
                <p className="text-white font-semibold">
                  {fmt(results.annualNOI)}
                </p>
              </div>
              <div>
                <p className="text-slate-500 text-xs mb-1">Annual Cash Flow</p>
                <p
                  className={`font-semibold ${
                    results.monthlyCashFlow >= 0
                      ? "text-emerald-400"
                      : "text-rose-400"
                  }`}
                >
                  {fmt(results.monthlyCashFlow * 12)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Profile / Portfolio View ──────────────────────────────────────── */

function ProfileView({
  savedDeals,
  onSelectDeal,
  onDeleteDeal,
}: {
  savedDeals: SavedDeal[];
  onSelectDeal: (deal: SavedDeal) => void;
  onDeleteDeal: (id: number) => void;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white">My Portfolio</h2>
        <p className="text-slate-400 text-sm mt-1">
          Your saved rental deal analyses
        </p>
      </div>

      {/* Summary Cards */}
      {savedDeals.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <p className="text-slate-400 text-xs uppercase tracking-wider font-medium">
              Deals Analyzed
            </p>
            <p className="text-white text-3xl font-bold mt-1">
              {savedDeals.length}
            </p>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <p className="text-slate-400 text-xs uppercase tracking-wider font-medium">
              Avg. Cap Rate
            </p>
            <p className="text-emerald-400 text-3xl font-bold mt-1">
              {fmtPct(
                savedDeals.reduce((s, d) => s + d.capRate, 0) /
                  savedDeals.length
              )}
            </p>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <p className="text-slate-400 text-xs uppercase tracking-wider font-medium">
              Avg. Monthly Cash Flow
            </p>
            <p className="text-white text-3xl font-bold mt-1">
              {fmt(
                savedDeals.reduce((s, d) => s + d.monthlyCashFlow, 0) /
                  savedDeals.length
              )}
            </p>
          </div>
        </div>
      )}

      {/* Saved Deals Table */}
      {savedDeals.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center">
          <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mx-auto mb-4">
            <PiggyBank size={28} className="text-slate-600" />
          </div>
          <h3 className="text-white font-semibold mb-2">No saved deals yet</h3>
          <p className="text-slate-400 text-sm max-w-sm mx-auto">
            Search for properties and analyze deals to build your portfolio.
            Saved deals will appear here.
          </p>
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-800">
                  <th className="text-left text-slate-400 text-xs font-medium uppercase tracking-wider px-5 py-4">
                    Property
                  </th>
                  <th className="text-right text-slate-400 text-xs font-medium uppercase tracking-wider px-5 py-4">
                    Price
                  </th>
                  <th className="text-right text-slate-400 text-xs font-medium uppercase tracking-wider px-5 py-4">
                    Monthly CF
                  </th>
                  <th className="text-right text-slate-400 text-xs font-medium uppercase tracking-wider px-5 py-4">
                    Cap Rate
                  </th>
                  <th className="text-right text-slate-400 text-xs font-medium uppercase tracking-wider px-5 py-4">
                    CoC ROI
                  </th>
                  <th className="text-right text-slate-400 text-xs font-medium uppercase tracking-wider px-5 py-4">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {savedDeals.map((deal) => (
                  <tr
                    key={deal.id}
                    className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors"
                  >
                    <td className="px-5 py-4">
                      <p className="text-white text-sm font-medium">
                        {deal.property.address}
                      </p>
                      <p className="text-slate-500 text-xs">
                        {deal.property.city}, {deal.property.state}
                      </p>
                    </td>
                    <td className="text-right px-5 py-4">
                      <span className="text-white text-sm font-medium">
                        {fmt(deal.property.price)}
                      </span>
                    </td>
                    <td className="text-right px-5 py-4">
                      <span
                        className={`text-sm font-medium ${
                          deal.monthlyCashFlow >= 0
                            ? "text-emerald-400"
                            : "text-rose-400"
                        }`}
                      >
                        {fmt(deal.monthlyCashFlow)}
                      </span>
                    </td>
                    <td className="text-right px-5 py-4">
                      <span className="text-white text-sm font-medium">
                        {fmtPct(deal.capRate)}
                      </span>
                    </td>
                    <td className="text-right px-5 py-4">
                      <span
                        className={`text-sm font-medium ${
                          deal.cashOnCashROI >= 0
                            ? "text-emerald-400"
                            : "text-rose-400"
                        }`}
                      >
                        {fmtPct(deal.cashOnCashROI)}
                      </span>
                    </td>
                    <td className="text-right px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => onSelectDeal(deal)}
                          className="text-emerald-400 hover:text-emerald-300 transition-colors"
                          title="View analysis"
                        >
                          <ChevronRight size={16} />
                        </button>
                        <button
                          onClick={() => onDeleteDeal(deal.id)}
                          className="text-slate-500 hover:text-rose-400 transition-colors"
                          title="Delete deal"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Main App ──────────────────────────────────────────────────────── */

export default function RentalDealAnalyzer() {
  const [view, setView] = useState<View>("search");
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(
    null
  );
  const [savedDeals, setSavedDeals] = useState<SavedDeal[]>([]);

  const handleSelectProperty = (property: Property) => {
    setSelectedProperty(property);
    setView("calculator");
  };

  const handleSaveDeal = (
    property: Property,
    inputs: CalculatorInputs,
    results: ReturnType<typeof calcResults>
  ) => {
    const deal: SavedDeal = {
      id: Date.now(),
      property,
      inputs,
      monthlyMortgage: results.monthlyMortgage,
      monthlyCashFlow: results.monthlyCashFlow,
      capRate: results.capRate,
      cashOnCashROI: results.cashOnCashROI,
      savedAt: new Date().toISOString(),
    };
    setSavedDeals((prev) => [deal, ...prev]);
  };

  const handleSelectDeal = (deal: SavedDeal) => {
    setSelectedProperty(deal.property);
    setView("calculator");
  };

  const handleDeleteDeal = (id: number) => {
    setSavedDeals((prev) => prev.filter((d) => d.id !== id));
  };

  return (
    <div className="min-h-screen bg-slate-950">
      <Sidebar view={view} setView={setView} />

      <main className="ml-64 p-8">
        {view === "search" && (
          <SearchView onSelectProperty={handleSelectProperty} />
        )}

        {view === "calculator" && selectedProperty && (
          <CalculatorView
            property={selectedProperty}
            onBack={() => setView("search")}
            onSave={handleSaveDeal}
          />
        )}

        {view === "calculator" && !selectedProperty && (
          <div className="flex flex-col items-center justify-center py-24">
            <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mb-4">
              <Calculator size={28} className="text-slate-600" />
            </div>
            <h3 className="text-white font-semibold mb-2">
              No property selected
            </h3>
            <p className="text-slate-400 text-sm">
              Search for a property and click &quot;Analyze Deal&quot; to get
              started.
            </p>
          </div>
        )}

        {view === "profile" && (
          <ProfileView
            savedDeals={savedDeals}
            onSelectDeal={handleSelectDeal}
            onDeleteDeal={handleDeleteDeal}
          />
        )}
      </main>
    </div>
  );
}
