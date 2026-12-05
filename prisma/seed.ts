import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/db";
import { changePhrase, roundTenth } from "../src/lib/delta";
import { enqueueGrowthDelta, processDueJobs } from "../src/lib/jobs";
import { PERMISSIONS, STAFF_EXCLUDED, USER_PERMISSIONS } from "../src/lib/permissions";

function article(blocks: string[]) {
  return blocks.join("\n\n");
}

function day(year: number, month: number, date: number) {
  return new Date(Date.UTC(year, month - 1, date, 12, 0, 0));
}

async function main() {
  await prisma.job.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.measure.deleteMany();
  await prisma.child.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.user.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.role.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.pricingPlan.deleteMany();

  const permissionRows = [];
  for (const item of PERMISSIONS) {
    permissionRows.push(await prisma.permission.create({ data: item }));
  }
  const excluded = new Set<string>(STAFF_EXCLUDED);
  const userKeys = new Set<string>(USER_PERMISSIONS);

  const adminRole = await prisma.role.create({
    data: {
      name: "ADMIN",
      description: "Full control of this Height Book install, including role permissions, account deletion, the deltaEnabled flag, and every household book.",
    },
  });
  const staffRole = await prisma.role.create({
    data: {
      name: "STAFF",
      description: "Office desk. File children and measures, run GROWTH_DELTA, and edit the journal. Cannot edit roles or delete accounts.",
    },
  });
  const userRole = await prisma.role.create({
    data: {
      name: "USER",
      description: "Household book. Add your own children, write height and weight, and read gained or lost against the previous entry.",
    },
  });

  await prisma.rolePermission.createMany({
    data: permissionRows.map((permission) => ({ roleId: adminRole.id, permissionId: permission.id })),
  });
  await prisma.rolePermission.createMany({
    data: permissionRows
      .filter((permission) => !excluded.has(permission.key))
      .map((permission) => ({ roleId: staffRole.id, permissionId: permission.id })),
  });
  await prisma.rolePermission.createMany({
    data: permissionRows
      .filter((permission) => userKeys.has(permission.key))
      .map((permission) => ({ roleId: userRole.id, permissionId: permission.id })),
  });

  const [adminHash, staffHash, userHash] = await Promise.all([
    bcrypt.hash("Admin12345!", 10),
    bcrypt.hash("Staff12345!", 10),
    bcrypt.hash("User12345!", 10),
  ]);

  const admin = await prisma.user.create({
    data: {
      email: "admin@heightbook.test",
      passwordHash: adminHash,
      name: "Farah Quill",
      phone: "503-555-0160",
      address: "8 Navy Lane, Portland",
      roleId: adminRole.id,
    },
  });
  await prisma.user.create({
    data: {
      email: "staff@heightbook.test",
      passwordHash: staffHash,
      name: "Jules Adeyemi",
      phone: "503-555-0168",
      address: "8 Navy Lane, Portland",
      roleId: staffRole.id,
    },
  });
  const member = await prisma.user.create({
    data: {
      email: "user@heightbook.test",
      passwordHash: userHash,
      name: "Mara Ellison",
      phone: "503-555-0190",
      address: "14 Yellow Street, Portland",
      roleId: userRole.id,
    },
  });

  const lina = await prisma.child.create({
    data: {
      userId: member.id,
      givenName: "Lina",
      familyName: "Ellison",
      preferredName: "Lina",
      bornOn: day(2018, 5, 21),
      note: "Measured against the kitchen door, shoes off.",
    },
  });
  const nico = await prisma.child.create({
    data: {
      userId: member.id,
      givenName: "Nico",
      familyName: "Ellison",
      preferredName: "",
      bornOn: day(2021, 11, 2),
      note: "Morning weigh-in, light pajamas.",
    },
  });

  const firstDate = day(2026, 2, 14);
  const secondDate = day(2026, 8, 22);

  await prisma.measure.createMany({
    data: [
      {
        childId: lina.id,
        recordedById: member.id,
        heightCm: 122.5,
        weightKg: 24.6,
        recordedOn: firstDate,
        note: "Door frame, bare feet.",
      },
      {
        childId: lina.id,
        recordedById: member.id,
        heightCm: 125.1,
        weightKg: 25.8,
        recordedOn: secondDate,
        note: "Same door frame, after breakfast.",
      },
      {
        childId: nico.id,
        recordedById: member.id,
        heightCm: 98.4,
        weightKg: 15.2,
        recordedOn: firstDate,
        note: "Kitchen scale.",
      },
      {
        childId: nico.id,
        recordedById: member.id,
        heightCm: 101.0,
        weightKg: 14.7,
        recordedOn: secondDate,
        note: "Same scale, lighter pajamas than February.",
      },
    ],
  });

  await prisma.setting.createMany({
    data: [
      { key: "companyName", value: "Height Book" },
      { key: "supportEmail", value: "hello@heightbook.test" },
      { key: "bookName", value: "Ellison kitchen book" },
      { key: "deltaEnabled", value: "true" },
    ],
  });

  await enqueueGrowthDelta(admin.id, { childId: lina.id });
  await enqueueGrowthDelta(admin.id, { childId: nico.id });
  const summary = await processDueJobs();
  if (summary.failed) throw new Error("Seeded GROWTH_DELTA jobs failed.");

  const stored = await prisma.measure.findMany({ orderBy: [{ childId: "asc" }, { recordedOn: "asc" }] });
  const dates = new Set(stored.map((row) => row.recordedOn.toISOString().slice(0, 10)));
  if (dates.size !== 2) throw new Error(`Seed must contain two dates, found ${dates.size}.`);

  const linaRows = stored.filter((row) => row.childId === lina.id);
  const nicoRows = stored.filter((row) => row.childId === nico.id);
  if (linaRows.length !== 2 || nicoRows.length !== 2) throw new Error("Each child needs two entries.");
  if (linaRows[0].deltaHeight != null || linaRows[0].deltaWeight != null) {
    throw new Error("The first entry must have no previous change.");
  }
  if (roundTenth(linaRows[1].deltaHeight ?? NaN) !== 2.6 || roundTenth(linaRows[1].deltaWeight ?? NaN) !== 1.2) {
    throw new Error("Lina should have gained 2.6 cm and 1.2 kg.");
  }
  if (roundTenth(nicoRows[1].deltaHeight ?? NaN) !== 2.6 || roundTenth(nicoRows[1].deltaWeight ?? NaN) !== -0.5) {
    throw new Error("Nico should have gained 2.6 cm and lost 0.5 kg.");
  }
  if (!changePhrase(linaRows[1].deltaHeight, "cm").startsWith("Gained")) throw new Error("Height phrase should say gained.");
  if (!changePhrase(nicoRows[1].deltaWeight, "kg").startsWith("Lost")) throw new Error("Weight phrase should say lost.");

  const before = await prisma.notification.count();
  if (before < 2) throw new Error("Expected a notice for each later entry.");
  await enqueueGrowthDelta(admin.id, { childId: lina.id });
  await processDueJobs();
  const after = await prisma.notification.count();
  if (after !== before) throw new Error("Reprocessing GROWTH_DELTA created extra notices.");

  const later = new Date();
  later.setDate(later.getDate() + 3);
  await enqueueGrowthDelta(admin.id, { childId: nico.id }, later);

  const staffPerms = await prisma.rolePermission.findMany({
    where: { roleId: staffRole.id },
    include: { permission: true },
  });
  const staffKeys = new Set(staffPerms.map((row) => row.permission.key));
  if (staffKeys.has("users.delete") || staffKeys.has("roles.write")) {
    throw new Error("Staff must not edit roles or delete users.");
  }

  await prisma.contactMessage.create({
    data: {
      name: "Helen Cho",
      email: "helen@example.com",
      subject: "Where does the clinician sentence appear?",
      message: "I want to confirm the entry page says to share the book with a clinician and does not calculate a percentile. Please point me at that screen.",
      userId: member.id,
    },
  });

  await prisma.blogPost.createMany({
    data: [
      {
        slug: "what-gained-and-lost-mean",
        title: "What gained and lost mean",
        excerpt: "Gained means the later number is larger. Lost means it is smaller. The words are a subtraction, not a finding.",
        authorName: "Farah Quill",
        published: true,
        publishedAt: day(2026, 3, 2),
        content: article([
          "Height Book compares a new entry with the previous entry for the same child. Height and weight are handled separately, in centimeters and kilograms.",
          "If the later height is 125.1 cm and the previous height was 122.5 cm, the page says gained 2.6 cm. If a later weight is smaller, the page says lost. If the numbers match, it says unchanged.",
          "The first line in a chapter has no earlier entry, so both changes stay empty. Share the book with a clinician if you want those numbers read. Height Book does not calculate clinical percentiles and it does not diagnose growth disorders.",
        ]),
      },
      {
        slug: "two-dates-in-the-kitchen",
        title: "Two dates in the kitchen book",
        excerpt: "A book with one date cannot show a change. The second date is the page that says gained or lost.",
        authorName: "Farah Quill",
        published: true,
        publishedAt: day(2026, 6, 18),
        content: article([
          "Write the first pair of numbers when you measure. Come back on another day and write the next pair. The chapter sorts by date, then subtracts.",
          "Use the same wall and the same scale when you can, and put shoes or a heavy jumper in the note. The book will not correct the tape. It will only show the difference you stored.",
          "The seeded Ellison book uses 14 February 2026 and 22 August 2026 so both a gain and a loss are visible without pretending either one is a clinical result.",
        ]),
      },
      {
        slug: "the-change-flag",
        title: "When deltaEnabled is off",
        excerpt: "GROWTH_DELTA rewrites stored changes only while the flag is on. Off means the job skips.",
        authorName: "Jules Adeyemi",
        published: true,
        publishedAt: day(2026, 9, 4),
        content: article([
          "Saving an entry still writes the comparison, so the page you are looking at stays honest. The office job is a second pass over the same arithmetic.",
          "Turn deltaEnabled off when you want that second pass to wait. The job then records a skip and leaves the stored changes untouched. Turn it back on and queue GROWTH_DELTA when you want the chapter rewritten from the dates in order.",
          "Staff can run the job. Staff cannot edit roles and cannot delete accounts. Those two permissions stay with an admin.",
        ]),
      },
    ],
  });

  await prisma.testimonial.createMany({
    data: [
      {
        name: "Helen Cho",
        role: "Parent",
        quote: "I write the tape after each school photo. The next page tells me what was gained since the last line, and I take that page to the checkup.",
        sortOrder: 1,
      },
      {
        name: "Samir Adeyemi",
        role: "Parent",
        quote: "Lost just means the later number is smaller. We still share the book with a clinician. The notebook does not try to explain why.",
        sortOrder: 2,
      },
      {
        name: "Priya Nunez",
        role: "Household",
        quote: "Two children, two chapters, two dates. A sibling never borrows the previous line. That is the whole product.",
        sortOrder: 3,
      },
    ],
  });

  await prisma.pricingPlan.createMany({
    data: [
      {
        name: "Kitchen copy",
        price: "$0",
        period: "month",
        description: "One household book for the children you add.",
        features: "Your own children\nHeight, weight, and the previous-entry change\nShare-ready pages",
        highlighted: false,
        sortOrder: 1,
      },
      {
        name: "Shelf",
        price: "$8",
        period: "month",
        description: "The kitchen book plus a CSV and a notice when a later entry differs.",
        features: "CSV download\nChange notices\nStill no percentiles",
        highlighted: true,
        sortOrder: 2,
      },
      {
        name: "Office",
        price: "$24",
        period: "month",
        description: "A staff desk for an install that files more than one household book.",
        features: "Every book on the install\nGROWTH_DELTA queue\nStaff cannot delete accounts",
        highlighted: false,
        sortOrder: 3,
      },
    ],
  });

  await prisma.mediaAsset.createMany({
    data: [
      {
        name: "Ruler mark",
        path: "/marks/ruler.svg",
        mime: "image/svg+xml",
        note: "Navy ticks on soft yellow, used in the header.",
      },
      {
        name: "Cover wash",
        path: "/marks/cover-wash.svg",
        mime: "image/svg+xml",
        note: "Paper background. Not a photograph of a child.",
      },
    ],
  });

  console.log("Seeded Height Book with two dates, gained and lost lines, and a waiting GROWTH_DELTA job.");
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
