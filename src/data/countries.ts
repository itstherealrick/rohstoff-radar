import type { Country } from './types';

const list: [string, string, string][] = [
  ['AR', 'Argentinien', '🇦🇷'], ['AT', 'Österreich', '🇦🇹'], ['AU', 'Australien', '🇦🇺'], ['BE', 'Belgien', '🇧🇪'],
  ['BO', 'Bolivien', '🇧🇴'], ['BR', 'Brasilien', '🇧🇷'], ['CA', 'Kanada', '🇨🇦'], ['CD', 'DR Kongo', '🇨🇩'],
  ['CH', 'Schweiz', '🇨🇭'], ['CL', 'Chile', '🇨🇱'], ['CN', 'China', '🇨🇳'], ['CU', 'Kuba', '🇨🇺'],
  ['DE', 'Deutschland', '🇩🇪'], ['DK', 'Dänemark', '🇩🇰'], ['ES', 'Spanien', '🇪🇸'], ['FR', 'Frankreich', '🇫🇷'],
  ['GB', 'Vereinigtes Königreich', '🇬🇧'], ['GL', 'Grönland', '🇬🇱'], ['ID', 'Indonesien', '🇮🇩'], ['IN', 'Indien', '🇮🇳'],
  ['IT', 'Italien', '🇮🇹'], ['JP', 'Japan', '🇯🇵'], ['KG', 'Kirgisistan', '🇰🇬'], ['KP', 'Nordkorea', '🇰🇵'],
  ['KR', 'Südkorea', '🇰🇷'], ['KZ', 'Kasachstan', '🇰🇿'], ['MG', 'Madagaskar', '🇲🇬'], ['ML', 'Mali', '🇲🇱'],
  ['MM', 'Myanmar (Burma)', '🇲🇲'], ['MX', 'Mexiko', '🇲🇽'], ['MY', 'Malaysia', '🇲🇾'], ['MZ', 'Mosambik', '🇲🇿'],
  ['NC', 'Neukaledonien', '🇳🇨'], ['NG', 'Nigeria', '🇳🇬'], ['NO', 'Norwegen', '🇳🇴'], ['PE', 'Peru', '🇵🇪'],
  ['PG', 'Papua-Neuguinea', '🇵🇬'], ['PH', 'Philippinen', '🇵🇭'], ['PL', 'Polen', '🇵🇱'], ['PT', 'Portugal', '🇵🇹'],
  ['RU', 'Russland', '🇷🇺'], ['RW', 'Ruanda', '🇷🇼'], ['SE', 'Schweden', '🇸🇪'], ['TH', 'Thailand', '🇹🇭'],
  ['TJ', 'Tadschikistan', '🇹🇯'], ['TR', 'Türkei', '🇹🇷'], ['TZ', 'Tansania', '🇹🇿'], ['US', 'USA', '🇺🇸'],
  ['VN', 'Vietnam', '🇻🇳'], ['ZA', 'Südafrika', '🇿🇦'], ['ZM', 'Sambia', '🇿🇲'], ['ZW', 'Simbabwe', '🇿🇼'],
  ['NL', 'Niederlande', '🇳🇱'], ['FI', 'Finnland', '🇫🇮'], ['LA', 'Laos', '🇱🇦'], ['GA', 'Gabun', '🇬🇦'],
  ['GH', 'Ghana', '🇬🇭'], ['CI', 'Elfenbeinküste', '🇨🇮'], ['NE', 'Niger', '🇳🇪'], ['UZ', 'Usbekistan', '🇺🇿'],
  ['NA', 'Namibia', '🇳🇦'], ['UA', 'Ukraine', '🇺🇦'], ['MN', 'Mongolei', '🇲🇳'], ['EE', 'Estland', '🇪🇪'],
  ['GE', 'Georgien', '🇬🇪'], ['XX', 'Andere', '🌐'],
];

export const COUNTRIES: Record<string, Country> = Object.fromEntries(
  list.map(([iso2, name, flag]) => [iso2, { iso2, name, flag }]),
);

export function countryName(iso2: string): string {
  return COUNTRIES[iso2]?.name ?? iso2;
}
export function countryFlag(iso2: string): string {
  return COUNTRIES[iso2]?.flag ?? '';
}
