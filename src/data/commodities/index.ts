import type { Commodity } from '../types';
import { copper } from './copper';
import { lithium } from './lithium';
import { nickel } from './nickel';
import { cobalt } from './cobalt';
import { graphite } from './graphite';
import { rareEarths } from './rareEarths';
import { gallium, germanium } from './galliumGermanium';
import { antimony, tungsten } from './antimonyTungsten';
import { silver } from './silver';
import { manganese } from './manganese';
import { uranium } from './uranium';

// Reihenfolge = Darstellung im Dashboard. Neuen Rohstoff hier registrieren.
export const COMMODITIES: Commodity[] = [
  copper, lithium, nickel, cobalt, graphite, manganese, rareEarths, gallium, germanium, antimony, tungsten, silver, uranium,
];

export const COMMODITY_BY_ID: Record<string, Commodity> = Object.fromEntries(COMMODITIES.map((c) => [c.id, c]));

export function commodity(id: string): Commodity | undefined {
  return COMMODITY_BY_ID[id];
}
