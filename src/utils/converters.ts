import type { UnitCategoryId } from '../types';

export interface UnitDefinition {
  id: string;
  label: string;
  short: string;
}

export interface UnitCategoryConfig {
  id: UnitCategoryId;
  title: string;
  subtitle: string;
  defaultValue: string;
  defaultFrom: string;
  defaultTo: string;
  units: UnitDefinition[];
  convert: (value: number, from: string, to: string) => number;
  describeRatio: (from: string, to: string) => string;
}

const LENGTH_TO_METERS: Record<string, number> = {
  km: 1000,
  m: 1,
  cm: 0.01,
  ft: 0.3048,
};

const WEIGHT_TO_GRAMS: Record<string, number> = {
  kg: 1000,
  g: 1,
  lb: 453.59237,
  oz: 28.349523125,
};

const AREA_TO_SQ_M: Record<string, number> = {
  sqft: 0.09290304,
  sqm: 1,
  acre: 4046.8564224,
  marla: 25.29285264,
};

function convertTemperature(value: number, from: string, to: string): number {
  if (from === to) return value;
  let celsius = value;
  if (from === 'F') celsius = ((value - 32) * 5) / 9;
  else if (from === 'K') celsius = value - 273.15;

  if (to === 'C') return celsius;
  if (to === 'F') return (celsius * 9) / 5 + 32;
  if (to === 'K') return celsius + 273.15;
  return celsius;
}

export const UNIT_CATEGORIES: Record<UnitCategoryId, UnitCategoryConfig> = {
  length: {
    id: 'length',
    title: 'Length converter',
    subtitle: 'km, m, cm, ft',
    defaultValue: '1,250',
    defaultFrom: 'm',
    defaultTo: 'ft',
    units: [
      { id: 'm', label: 'Meters (m)', short: 'm' },
      { id: 'km', label: 'Kilometers (km)', short: 'km' },
      { id: 'cm', label: 'Centimeters (cm)', short: 'cm' },
      { id: 'ft', label: 'Feet (ft)', short: 'ft' },
    ],
    convert: (value, from, to) => {
      const meters = value * (LENGTH_TO_METERS[from] ?? 1);
      return meters / (LENGTH_TO_METERS[to] ?? 1);
    },
    describeRatio: (from, to) => {
      const ratio = (LENGTH_TO_METERS[from] ?? 1) / (LENGTH_TO_METERS[to] ?? 1);
      return `1 ${from} = ${ratio.toLocaleString('en-US', { maximumFractionDigits: 5 })} ${to}`;
    },
  },
  weight: {
    id: 'weight',
    title: 'Weight converter',
    subtitle: 'kg, g, lb, oz',
    defaultValue: '12.5',
    defaultFrom: 'kg',
    defaultTo: 'lb',
    units: [
      { id: 'kg', label: 'Kilograms (kg)', short: 'kg' },
      { id: 'g', label: 'Grams (g)', short: 'g' },
      { id: 'lb', label: 'Pounds (lb)', short: 'lb' },
      { id: 'oz', label: 'Ounces (oz)', short: 'oz' },
    ],
    convert: (value, from, to) => {
      const grams = value * (WEIGHT_TO_GRAMS[from] ?? 1);
      return grams / (WEIGHT_TO_GRAMS[to] ?? 1);
    },
    describeRatio: (from, to) => {
      const ratio = (WEIGHT_TO_GRAMS[from] ?? 1) / (WEIGHT_TO_GRAMS[to] ?? 1);
      return `1 ${from} = ${ratio.toLocaleString('en-US', { maximumFractionDigits: 5 })} ${to}`;
    },
  },
  area: {
    id: 'area',
    title: 'Area converter',
    subtitle: 'sq ft, sq m, acre',
    defaultValue: '2,250',
    defaultFrom: 'sqft',
    defaultTo: 'sqm',
    units: [
      { id: 'sqft', label: 'Square feet (sq ft)', short: 'sq ft' },
      { id: 'sqm', label: 'Square meters (sq m)', short: 'sq m' },
      { id: 'acre', label: 'Acres (acre)', short: 'acre' },
      { id: 'marla', label: 'Marla (marla)', short: 'marla' },
    ],
    convert: (value, from, to) => {
      const sqm = value * (AREA_TO_SQ_M[from] ?? 1);
      return sqm / (AREA_TO_SQ_M[to] ?? 1);
    },
    describeRatio: (from, to) => {
      const ratio = (AREA_TO_SQ_M[from] ?? 1) / (AREA_TO_SQ_M[to] ?? 1);
      const fromShort =
        UNIT_CATEGORIES.area.units.find((u) => u.id === from)?.short ?? from;
      const toShort =
        UNIT_CATEGORIES.area.units.find((u) => u.id === to)?.short ?? to;
      return `1 ${fromShort} = ${ratio.toLocaleString('en-US', { maximumFractionDigits: 5 })} ${toShort}`;
    },
  },
  temperature: {
    id: 'temperature',
    title: 'Temperature converter',
    subtitle: '°C, °F, K',
    defaultValue: '28',
    defaultFrom: 'C',
    defaultTo: 'F',
    units: [
      { id: 'C', label: 'Celsius (°C)', short: '°C' },
      { id: 'F', label: 'Fahrenheit (°F)', short: '°F' },
      { id: 'K', label: 'Kelvin (K)', short: 'K' },
    ],
    convert: convertTemperature,
    describeRatio: (from, to) => {
      const converted = convertTemperature(0, from, to);
      const fromShort = from === 'K' ? 'K' : `°${from}`;
      const toShort = to === 'K' ? 'K' : `°${to}`;
      return `0 ${fromShort} = ${converted.toLocaleString('en-US', { maximumFractionDigits: 2 })} ${toShort}`;
    },
  },
};
