import 'dotenv/config';
import { BookingStatus, PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const DAY = 24 * 60 * 60 * 1000;

function daysFromNow(days: number, hour = 19, minute = 30): Date {
  const date = new Date(Date.now() + days * DAY);
  date.setHours(hour, minute, 0, 0);
  return date;
}

const events = [
  {
    eventCode: 'NEON-2026',
    name: 'Neon Nights: Synthwave Live',
    venue: 'Jio World Garden, Mumbai',
    category: 'concert',
    startsAt: daysFromNow(6, 19),
    pricePaise: 149_950,
    seatsAvailable: 120,
  },
  {
    eventCode: 'JAZZ-01',
    name: 'The Midnight Jazz Quartet',
    venue: 'Blue Frog, Mumbai',
    category: 'music',
    startsAt: daysFromNow(9, 20),
    pricePaise: 89_900,
    seatsAvailable: 60,
  },
  {
    eventCode: 'REACT-IND',
    name: 'React India 2026',
    venue: 'Grand Hyatt, Goa',
    category: 'conference',
    startsAt: daysFromNow(21, 9),
    pricePaise: 499_900,
    seatsAvailable: 300,
  },
  {
    eventCode: 'COMEDY-UNF',
    name: 'Standup Special: Unfiltered',
    venue: 'NCPA, Mumbai',
    category: 'comedy',
    startsAt: daysFromNow(12, 20),
    pricePaise: 69_900,
    seatsAvailable: 80,
  },
  {
    eventCode: 'MI-VS-CSK',
    name: 'Mumbai Indians vs Chennai Super Kings',
    venue: 'Wankhede Stadium, Mumbai',
    category: 'sports',
    startsAt: daysFromNow(30, 19, 30),
    pricePaise: 249_900,
    seatsAvailable: 500,
  },
  {
    eventCode: 'HAMLET-MOD',
    name: 'Hamlet: A Modern Retelling',
    venue: 'Prithvi Theatre, Mumbai',
    category: 'theatre',
    startsAt: daysFromNow(15, 18),
    pricePaise: 120_000,
    seatsAvailable: 90,
  },
  {
    eventCode: 'SUNSET-04',
    name: 'Sunset Rooftop Sessions',
    venue: 'Aer, Four Seasons, Mumbai',
    category: 'music',
    startsAt: daysFromNow(4, 18),
    pricePaise: 110_000,
    seatsAvailable: 40,
  },
  {
    eventCode: 'FOUNDERS-01',
    name: 'Founders Fireside: Scaling to Series A',
    venue: 'WeWork BKC, Mumbai',
    category: 'conference',
    startsAt: daysFromNow(18, 18),
    pricePaise: 49_900,
    seatsAvailable: 150,
  },
  {
    eventCode: 'LAUNCH-PARTY',
    name: 'Encore Launch Party (past)',
    venue: 'The Stables, Mumbai',
    category: 'concert',
    startsAt: daysFromNow(-2, 20),
    pricePaise: 99_900,
    seatsAvailable: 200,
  },
];

async function main() {
  const adminHash = await bcrypt.hash('Admin@1234', 12);
  const demoHash = await bcrypt.hash('Demo@1234', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@encore.dev' },
    update: { name: 'Encore Admin', passwordHash: adminHash, role: Role.ADMIN },
    create: {
      name: 'Encore Admin',
      email: 'admin@encore.dev',
      passwordHash: adminHash,
      role: Role.ADMIN,
    },
  });

  const demo = await prisma.user.upsert({
    where: { email: 'demo@encore.dev' },
    update: { name: 'Demo User', passwordHash: demoHash, role: Role.USER },
    create: {
      name: 'Demo User',
      email: 'demo@encore.dev',
      passwordHash: demoHash,
      role: Role.USER,
    },
  });

  for (const event of events) {
    await prisma.event.upsert({
      where: { eventCode: event.eventCode },
      update: {
        name: event.name,
        venue: event.venue,
        category: event.category,
        startsAt: event.startsAt,
        pricePaise: event.pricePaise,
      },
      create: event,
    });
  }

  const seededBookings = [
    { eventCode: 'JAZZ-01', tickets: 2 },
    { eventCode: 'REACT-IND', tickets: 1 },
  ];

  for (const item of seededBookings) {
    const event = await prisma.event.findUnique({ where: { eventCode: item.eventCode } });
    if (!event) continue;

    const existing = await prisma.booking.findFirst({
      where: { userId: demo.id, eventId: event.id, status: BookingStatus.confirmed },
    });

    if (!existing) {
      await prisma.booking.create({
        data: {
          userId: demo.id,
          eventId: event.id,
          tickets: item.tickets,
          unitPricePaise: event.pricePaise,
          totalPricePaise: event.pricePaise * item.tickets,
          status: BookingStatus.confirmed,
        },
      });
      await prisma.event.update({
        where: { id: event.id },
        data: { seatsAvailable: { decrement: item.tickets } },
      });
    }
  }

  console.log(`Seeded ${events.length} events, admin ${admin.email}, demo ${demo.email}.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
