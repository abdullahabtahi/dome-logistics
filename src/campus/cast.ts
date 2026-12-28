import type { PlaceId, Spot } from './layout'

export type PersonId = 'ines' | 'halden' | 'juno' | 'odell' | 'mina' | 'teo' | 'imre' | 'sol' | 'rafi' | 'nell' | 'bea'
export type Look = { coat: string; legs: string; skin: string; hair: string; extra?: 'cap' | 'scarf' | 'satchel' | 'bun' | 'glasses' }
export type Resident = { id: PersonId; name: string; job: string; place: PlaceId; spot: Spot; look: Look }

/** Who runs each building. They stand by the door, so you always know who to ask. */
export const CAST: readonly Resident[] = [
  { id: 'halden', name: 'Halden', job: 'Director', place: 'hall', spot: [-5.4, -2.6], look: { coat: '#4F6B79', legs: '#2F424B', skin: '#E0B08C', hair: '#6B4A35', extra: 'scarf' } },
  { id: 'ines', name: 'Ines', job: 'Runs the dock', place: 'yard', spot: [58.8, 25.6], look: { coat: '#5FA07A', legs: '#364E5A', skin: '#A9744F', hair: '#FAF4E6', extra: 'cap' } },
  { id: 'juno', name: 'Juno', job: 'Customer desk', place: 'intake', spot: [41, -4.4], look: { coat: '#E58A6E', legs: '#5B4A68', skin: '#F0C7A4', hair: '#3A2A24', extra: 'bun' } },
  { id: 'mina', name: 'Mina', job: 'Archivist', place: 'archive', spot: [41, -35.6], look: { coat: '#C9A24B', legs: '#4B4032', skin: '#C08A5E', hair: '#8B8B8B', extra: 'glasses' } },
  { id: 'teo', name: 'Teo', job: 'Builds the sorter', place: 'lab', spot: [52.6, -35.4], look: { coat: '#F4F1E8', legs: '#4E7D8C', skin: '#8A5A3C', hair: '#241C1A', extra: 'glasses' } },
  { id: 'imre', name: 'Imre', job: 'Keeps the books', place: 'ledger', spot: [58.8, -4.6], look: { coat: '#6171A9', legs: '#33395A', skin: '#E8BE9C', hair: '#B9793E' } },
  { id: 'odell', name: 'Odell', job: 'Dispatcher', place: 'dispatch', spot: [76.8, 24], look: { coat: '#3F8AA0', legs: '#26424C', skin: '#7A4B32', hair: '#2B2422', extra: 'scarf' } },
  { id: 'sol', name: 'Sol', job: 'Buyer', place: 'procurement', spot: [77, -35.4], look: { coat: '#8D6FA8', legs: '#3D3350', skin: '#D9A47C', hair: '#4A3226' } },
  { id: 'rafi', name: 'Rafi', job: 'Watches the signals', place: 'signal', spot: [40.8, 24], look: { coat: '#E0705A', legs: '#364E5A', skin: '#B57C52', hair: '#1F1A18', extra: 'cap' } },
  { id: 'nell', name: 'Nell', job: 'Runs the machines', place: 'works', spot: [77.4, -4.4], look: { coat: '#F2B25C', legs: '#40525B', skin: '#F0C7A4', hair: '#A04E3A', extra: 'bun' } },
  { id: 'bea', name: 'Bea', job: 'Keeps the promise sign', place: 'sc0', spot: [-62.4, -34.8], look: { coat: '#B4576B', legs: '#4B3A4A', skin: '#C98F67', hair: '#4A3226', extra: 'bun' } },
]

export const PLAYER: Look = { coat: '#1F6A80', legs: '#22343C', skin: '#C98F67', hair: '#2B2422', extra: 'satchel' }
/** Everyone else on campus. */
export const PASSERS_BY: readonly Look[] = [
  { coat: '#B4C8CC', legs: '#5C6F77', skin: '#E8BE9C', hair: '#6B4A35' },
  { coat: '#D9B7A8', legs: '#6B5660', skin: '#8A5A3C', hair: '#241C1A' },
  { coat: '#C4CFA9', legs: '#59664A', skin: '#C08A5E', hair: '#3A2A24', extra: 'bun' },
  { coat: '#E6D3A6', legs: '#6E5F42', skin: '#F0C7A4', hair: '#B9793E' },
  { coat: '#B9B5D1', legs: '#524F6B', skin: '#7A4B32', hair: '#1F1A18', extra: 'cap' },
]
