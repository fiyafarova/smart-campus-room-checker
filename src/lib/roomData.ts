import type { Room } from './types';

export const rooms: Room[] = [
  {
    id: 'lib-201',
    name: 'Library Study Room 201',
    building: 'Main Library',
    capacity: 6,
    blocked: false,
    bookings: [
      { id: 'b1', title: 'Grad Seminar', start: 540, end: 600 },   // 09:00–10:00
      { id: 'b2', title: 'Book Club', start: 780, end: 840 },      // 13:00–14:00
      { id: 'b3', title: 'Thesis Review', start: 1020, end: 1110 }, // 17:00–18:30
    ],
  },
  {
    id: 'eng-104',
    name: 'Engineering Lab 104',
    building: 'Engineering Block',
    capacity: 30,
    blocked: false,
    bookings: [
      { id: 'b4', title: 'Circuits Lab', start: 480, end: 600 },    // 08:00–10:00
      { id: 'b5', title: 'Robotics Workshop', start: 840, end: 960 }, // 14:00–16:00
    ],
  },
  {
    id: 'sci-310',
    name: 'Science Seminar Room 310',
    building: 'Science Wing',
    capacity: 12,
    blocked: true, // AC3: blocked room
    bookings: [
      { id: 'b6', title: 'Maintenance', start: 0, end: 1440 },
    ],
  },
  {
    id: 'bus-015',
    name: 'Business Collaborative Space 015',
    building: 'Business Hall',
    capacity: 8,
    blocked: false,
    bookings: [
      { id: 'b7', title: 'Case Study Group', start: 630, end: 690 }, // 10:30–11:30
      { id: 'b8', title: 'Networking Prep', start: 960, end: 1020 }, // 16:00–17:00
    ],
  },
];
