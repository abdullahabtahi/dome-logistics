import type { Cell } from '../sql/engine'
import type { Verdict } from './judge'

export const JOINS = ['INNER JOIN', 'RIGHT JOIN', 'LEFT JOIN'] as const
export type Join = (typeof JOINS)[number]

/** How the yard shows a puzzle's two tables. */
export type Look = { main: 'order' | 'truck' | 'person' | 'door'; partner: 'carrier' | 'parcel' | 'person' | 'truck' }

export type Puzzle = {
  /** What the player sees, and a second set of data that catches answers typed in by hand. */
  shown: string
  hidden: string
  answer: string
  /** Every value that could be listed, and every value it could be matched with. */
  mains: string
  partners: string
  look: Look
  /** What stands in the yard, waiting to be listed. */
  stands: readonly Cell[]
  goals: [everythingListed: string, matchesRight: string, nothingExtra: string]
  replies: Record<Exclude<Verdict, 'error' | 'slow'>, string>
}

const COMMON = {
  everything: 'That’s everyone paired with everyone. What links them?',
  extra: 'Some of those rows shouldn’t be there.',
  'wrong match': 'Nothing on there matches. Check what comes after ON.',
  'only today': 'And tomorrow? That only works for today’s list.',
  nothing: 'Your list’s empty.',
}

const ORDERS = `
  CREATE TABLE carriers (carrier_id INTEGER PRIMARY KEY, carrier_name TEXT NOT NULL);
  CREATE TABLE orders (order_id INTEGER PRIMARY KEY, carrier_id INTEGER REFERENCES carriers);
  CREATE TABLE shipments (shipment_id INTEGER PRIMARY KEY, order_id INTEGER NOT NULL REFERENCES orders);`
const YARD = {
  shown: `${ORDERS}
  INSERT INTO carriers VALUES (1, 'Northway'), (2, 'Harbor'), (3, 'Ridge');
  INSERT INTO orders VALUES (101, 1), (102, 1), (103, 2), (104, NULL);
  INSERT INTO shipments VALUES (1, 101), (2, 102), (3, 103), (4, 103);`,
  hidden: `${ORDERS}
  INSERT INTO carriers VALUES (1, 'Summit'), (2, 'Vale'), (3, 'Quay'), (4, 'Birch');
  INSERT INTO orders VALUES (201, NULL), (202, 3), (203, NULL), (204, 1), (205, 3);`,
}

const DRIVERS = `
  CREATE TABLE drivers (driver_id INTEGER PRIMARY KEY, driver_name TEXT NOT NULL);
  CREATE TABLE trucks (truck_id INTEGER PRIMARY KEY, driver_id INTEGER REFERENCES drivers);`
const ROSTER = {
  shown: `${DRIVERS}
  INSERT INTO drivers VALUES (1, 'Ada'), (2, 'Bo'), (3, 'Cy');
  INSERT INTO trucks VALUES (11, 1), (12, 2), (13, NULL);`,
  hidden: `${DRIVERS}
  INSERT INTO drivers VALUES (1, 'Dee'), (2, 'Eli'), (3, 'Fay'), (4, 'Gus');
  INSERT INTO trucks VALUES (21, NULL), (22, 4), (23, 1), (24, NULL);`,
}

const DOORS = `
  CREATE TABLE doors (door_id INTEGER PRIMARY KEY, door_name TEXT NOT NULL);
  CREATE TABLE bookings (load_id INTEGER PRIMARY KEY, door_id INTEGER REFERENCES doors);`

/** Screens 1 to 5: every order, and the carrier taking it. */
export const FOURTH_PARCEL: Puzzle = {
  ...YARD,
  answer: orderQuery('LEFT JOIN'),
  mains: 'SELECT order_id FROM orders',
  partners: 'SELECT carrier_name FROM carriers',
  look: { main: 'order', partner: 'carrier' },
  stands: [101, 102, 103, 104],
  goals: ['Every order is listed', 'Carriers are matched', 'No empty trucks'],
  replies: {
    ...COMMON,
    correct: 'Order 104. No carrier. There it is.',
    missing: 'Three rows. Still one on my dock.',
    stray: 'Four rows, but that truck’s empty. My parcel’s still here.',
    'no main': 'Which orders?',
    'no partner': 'Who’s taking them?',
  },
}

/** Screen 6: which table has to stay whole? */
export const EVERY_TRUCK: Puzzle = {
  ...ROSTER,
  answer: 'SELECT truck_id, driver_name FROM trucks LEFT JOIN drivers ON trucks.driver_id = drivers.driver_id',
  mains: 'SELECT truck_id FROM trucks',
  partners: 'SELECT driver_name FROM drivers',
  look: { main: 'truck', partner: 'person' },
  stands: [11, 12, 13],
  goals: ['Every truck is listed', 'Drivers are matched', 'No spare drivers'],
  replies: {
    ...COMMON,
    correct: 'All three trucks. And 13 needs a driver.',
    missing: 'Truck 13 isn’t on there.',
    stray: 'Cy hasn’t got a truck. I asked for trucks.',
    'no main': 'Which trucks?',
    'no partner': 'Who’s driving?',
  },
}

/** Screen 7: the same idea, written from nothing. */
export const EVERY_CARRIER: Puzzle = {
  ...YARD,
  answer: 'SELECT carrier_name, order_id FROM carriers LEFT JOIN orders ON orders.carrier_id = carriers.carrier_id',
  mains: 'SELECT carrier_name FROM carriers',
  partners: 'SELECT order_id FROM orders',
  look: { main: 'truck', partner: 'parcel' },
  stands: ['Northway', 'Harbor', 'Ridge'],
  goals: ['Every carrier is listed', 'Their orders are shown', 'No stray orders'],
  replies: {
    ...COMMON,
    correct: 'All three. Ridge has room, so 104 can go with them.',
    missing: 'Where’s Ridge? They work for us too.',
    stray: 'That’s 104 again. I asked for carriers.',
    'no main': 'Which carriers? Give me their names.',
    'no partner': 'What are they carrying? Show me the orders.',
  },
}

/** A fresh problem for anyone who asked for help on screen 7. */
export const EVERY_DRIVER: Puzzle = {
  ...ROSTER,
  answer: 'SELECT driver_name, truck_id FROM drivers LEFT JOIN trucks ON trucks.driver_id = drivers.driver_id',
  mains: EVERY_TRUCK.partners,
  partners: EVERY_TRUCK.mains,
  look: { main: 'person', partner: 'truck' },
  stands: ['Ada', 'Bo', 'Cy'],
  goals: ['Every driver is listed', 'Their trucks are shown', 'No stray trucks'],
  replies: {
    ...COMMON,
    correct: 'Ada, Bo and Cy. Cy’s free.',
    missing: 'You’ve lost Cy.',
    stray: 'Truck 13 can’t drive itself. I asked for drivers.',
    'no main': 'Which drivers? Give me their names.',
    'no partner': 'Which trucks have they got?',
  },
}

/** Opened days later with ?review, to see whether the idea stuck. */
export const EVERY_DOOR: Puzzle = {
  shown: `${DOORS}
  INSERT INTO doors VALUES (1, 'North'), (2, 'East'), (3, 'South');
  INSERT INTO bookings VALUES (701, 1), (702, 1), (703, 3), (704, NULL);`,
  hidden: `${DOORS}
  INSERT INTO doors VALUES (1, 'Red'), (2, 'Blue'), (3, 'Gold'), (4, 'Grey');
  INSERT INTO bookings VALUES (801, 4), (802, NULL), (803, 2);`,
  answer: 'SELECT door_name, load_id FROM doors LEFT JOIN bookings ON bookings.door_id = doors.door_id',
  mains: 'SELECT door_name FROM doors',
  partners: 'SELECT load_id FROM bookings',
  look: { main: 'door', partner: 'parcel' },
  stands: ['North', 'East', 'South'],
  goals: ['Every door is listed', 'Their loads are shown', 'No stray loads'],
  replies: {
    ...COMMON,
    correct: 'East is free. Still got it.',
    missing: 'East isn’t on there. That’s the one I need.',
    stray: 'Load 704 hasn’t got a door. I asked for doors.',
    'no main': 'Which doors? Give me their names.',
    'no partner': 'What’s booked on them?',
  },
}

export function orderQuery(join: Join) {
  return `SELECT order_id, carrier_name\nFROM orders\n${join} carriers\nON orders.carrier_id = carriers.carrier_id`
}

export function deliveredQuery(join: Join) {
  return `SELECT 100.0 * COUNT(DISTINCT shipments.order_id) / COUNT(DISTINCT orders.order_id)
    FROM orders ${join} carriers ON orders.carrier_id = carriers.carrier_id
    LEFT JOIN shipments ON shipments.order_id = orders.order_id`
}

export function rosterQuery(first: string, second: string) {
  return `SELECT truck_id, driver_name\nFROM ${first}\nLEFT JOIN ${second}\nON trucks.driver_id = drivers.driver_id`
}
