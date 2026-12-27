import type { Brief } from '../screens/AloneScreen'
import { EVERY_CARRIER, EVERY_DOOR, EVERY_DRIVER } from './puzzles'

export const CARRIERS: Brief = {
  puzzle: EVERY_CARRIER,
  select: 'carrier_name, order_id',
  on: 'orders.carrier_id = carriers.carrier_id',
  task: 'List every carrier and its orders, including carriers with none.',
  tables: ['orders', 'carriers'],
  names: ['orders', 'carriers', 'order_id', 'carrier_name', 'orders.carrier_id', 'carriers.carrier_id'],
  outline: 'SELECT carrier_name, order_id\nFROM …\nLEFT JOIN …\nON orders.carrier_id = carriers.carrier_id',
}

export const ON_YOUR_OWN: Brief = {
  puzzle: EVERY_DRIVER,
  select: 'driver_name, truck_id',
  on: 'trucks.driver_id = drivers.driver_id',
  task: 'List every driver and their truck, including drivers with none.',
  tables: ['drivers', 'trucks'],
  names: ['drivers', 'trucks', 'driver_name', 'truck_id', 'drivers.driver_id', 'trucks.driver_id'],
  outline: 'SELECT driver_name, truck_id\nFROM …\nLEFT JOIN …\nON trucks.driver_id = drivers.driver_id',
}

export const DOORS: Brief = {
  puzzle: EVERY_DOOR,
  select: 'door_name, load_id',
  on: 'bookings.door_id = doors.door_id',
  task: 'List every door and its loads, including doors with nothing booked.',
  tables: ['doors', 'bookings'],
  names: ['doors', 'bookings', 'door_name', 'load_id', 'doors.door_id', 'bookings.door_id'],
}
