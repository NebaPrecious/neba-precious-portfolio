/**
 * Seeds the database with the REAL content that existed in the original
 * hard-coded site (src/data/*, sections/*). Idempotent: rows that already exist
 * are left untouched, so running it again never overwrites admin edits.
 *
 *   npm run db:seed
 *
 * Creative studio work is intentionally NOT seeded: the previous site used
 * sample videos and generated placeholders that were not Neba's work.
 * Experience is not seeded either; it is added from the admin.
 *
 * The French step at the end only fills French fields that are still empty
 * AND whose English text is still the original seeded text, so it never
 * overwrites or mistranslates anything edited in the admin. Suggested
 * services are inserted hidden, for review, and only if there are none.
 */
import { and, count, eq } from "drizzle-orm";
import { getDb, schema } from "../src/server/db/client";

const db = getDb();

async function upsertCategory(scope: "dev" | "studio" | "skill", name: string, slug: string, sortOrder: number) {
  await db
    .insert(schema.categories)
    .values({ scope, name, slug, sortOrder })
    .onConflictDoNothing();
  const [row] = await db
    .select()
    .from(schema.categories)
    .where(and(eq(schema.categories.scope, scope), eq(schema.categories.slug, slug)));
  return row;
}

async function upsertLocalImage(path: string, width: number, height: number, alt: string) {
  await db
    .insert(schema.mediaAssets)
    .values({ kind: "image", provider: "local", publicId: path, url: path, width, height, alt })
    .onConflictDoNothing();
  const [row] = await db
    .select()
    .from(schema.mediaAssets)
    .where(and(eq(schema.mediaAssets.provider, "local"), eq(schema.mediaAssets.publicId, path)));
  return row;
}

async function main() {
  /* Categories -------------------------------------------------------------- */
  const finance = await upsertCategory("dev", "Personal finance", "personal-finance", 0);
  const health = await upsertCategory("dev", "Digital healthcare", "digital-healthcare", 1);

  await upsertCategory("studio", "Video editing", "video-editing", 0);
  await upsertCategory("studio", "Videography", "videography", 1);
  await upsertCategory("studio", "Social media creatives", "social-media-creatives", 2);

  const skillCats = {
    frontend: await upsertCategory("skill", "Frontend", "frontend", 0),
    backend: await upsertCategory("skill", "Backend", "backend", 1),
    databases: await upsertCategory("skill", "Databases", "databases", 2),
    tools: await upsertCategory("skill", "Development tools", "tools", 3),
    creative: await upsertCategory("skill", "Creative tools", "creative-tools", 4),
  };

  /* Media (existing files in /public) -------------------------------------- */
  const portrait = await upsertLocalImage(
    "/neba-precious-profile.png",
    1254,
    1254,
    "Portrait of Neba Precious smiling, wearing gold-rimmed glasses and a split black-and-red top",
  );
  const jangora = await Promise.all([
    upsertLocalImage("/projects/jangora/jangora-dashboard.png", 408, 870, "Jangora dashboard showing total balance, quick actions and monthly budget"),
    upsertLocalImage("/projects/jangora/jangora-login.png", 408, 870, "Jangora login screen"),
    upsertLocalImage("/projects/jangora/jangora-profile.png", 408, 870, "Jangora profile screen"),
    upsertLocalImage("/projects/jangora/jangora-splash.png", 408, 870, "Jangora splash screen"),
  ]);
  const pharmaSplash = await upsertLocalImage(
    "/projects/pharmacompare/pharmacompare-splash.png",
    676,
    1280,
    "Approved PharmaCompare splash screen",
  );

  /* Profile ------------------------------------------------------------------ */
  await db
    .insert(schema.profile)
    .values({
      id: 1,
      displayName: "Neba Precious",
      fullName: "Neba Precious Ngeh",
      devBrand: "Dev Pre_elite",
      studioBrand: "Preelite Visual Creatives",
      titles: ["Software Engineer", "Visual Creative"],
      heroIntro:
        "I build practical, user-focused digital products as Dev Pre_elite, and tell stories through video and visuals as Preelite Visual Creatives.",
      shortBio:
        "I am a full-stack developer who enjoys turning ideas into useful, user-focused digital products.",
      longBio: [
        "My experience covers frontend and backend development using tools such as Angular, Ionic, React, Node.js, NestJS, PHP, MySQL, and PostgreSQL. I have contributed to projects across healthcare, mobility, delivery, and personal finance.",
        "Alongside software development, I am growing as a designer and video editor. I create visual designs with Canva, study Photoshop, and edit event highlights and teasers with CapCut.",
      ].join("\n\n"),
      engineeringApproach:
        "Practical, user-focused experiences across frontend and backend systems, built to be useful first.",
      creativeApproach:
        "Event highlights, teasers and social content, edited with attention to pacing and the story the footage is trying to tell.",
      openTo: [],
      location: "Douala, Cameroon",
      email: "preciousngehneba@gmail.com",
      availability: "available",
      availabilityNote: "Building my brand and growing through meaningful work.",
      socials: [
        { label: "GitHub", url: "https://github.com/NebaPrecious" },
        { label: "LinkedIn", url: "https://linkedin.com/in/nebaprecious" },
      ],
      portraitId: portrait.id,
      cvId: null,
    })
    .onConflictDoNothing();

  /* Projects ----------------------------------------------------------------- */
  const [jangoraProject] = await db
    .insert(schema.projects)
    .values({
      slug: "jangora",
      name: "Jangora",
      summary:
        "An AI-assisted personal finance application designed to help users track expenses, build better saving habits, work toward financial goals, and develop financial discipline.",
      stage: "In development",
      role: "Personal project",
      categoryId: finance.id,
      coverId: jangora[0].id,
      featured: true,
      status: "published",
      sortOrder: 0,
      publishedAt: new Date(),
    })
    .onConflictDoNothing()
    .returning();

  if (jangoraProject) {
    await db.insert(schema.projectTechnologies).values(
      ["Ionic Angular", "NestJS", "TypeScript", "PostgreSQL"].map((name, i) => ({
        projectId: jangoraProject.id,
        name,
        sortOrder: i,
      })),
    );
    await db.insert(schema.projectMedia).values(
      jangora.map((m, i) => ({ projectId: jangoraProject.id, mediaId: m.id, sortOrder: i })),
    );
  }

  const [pharmaProject] = await db
    .insert(schema.projects)
    .values({
      slug: "pharmacompare",
      name: "PharmaCompare",
      summary:
        "A company-owned digital healthcare platform designed to help people access medical services from home and receive faster support during urgent situations.",
      stage: "Team project",
      role: "Backend development, as part of a team",
      confidentialityNote:
        "Only an approved splash-screen preview is shown. The complete product, repository, internal interfaces and implementation details remain private because the platform belongs to the company and is still under development.",
      categoryId: health.id,
      coverId: pharmaSplash.id,
      featured: true,
      status: "published",
      sortOrder: 1,
      publishedAt: new Date(),
    })
    .onConflictDoNothing()
    .returning();

  if (pharmaProject) {
    // NOTE: the old site disagreed with itself here (data file: PHP/MySQL;
    // rendered card: Node.js/MySQL/REST). The rendered, public version is used.
    await db.insert(schema.projectTechnologies).values(
      ["Angular", "Ionic", "Node.js", "MySQL", "REST APIs"].map((name, i) => ({
        projectId: pharmaProject.id,
        name,
        sortOrder: i,
      })),
    );
    await db.insert(schema.projectMedia).values({ projectId: pharmaProject.id, mediaId: pharmaSplash.id, sortOrder: 0 });
  }

  /* Skills --------------------------------------------------------------------- */
  const existingSkills = await db.select({ id: schema.skills.id }).from(schema.skills).limit(1);
  if (existingSkills.length === 0) {
    const groups: [keyof typeof skillCats, [string, string?][]][] = [
      ["frontend", [["HTML5"], ["CSS3"], ["JavaScript"], ["TypeScript"], ["Angular"], ["Ionic"], ["React"], ["Bootstrap"]]],
      ["backend", [["Node.js"], ["NestJS"], ["PHP"], ["REST APIs"]]],
      ["databases", [["PostgreSQL"], ["MySQL"]]],
      ["tools", [["Git"], ["GitHub"], ["Postman"], ["Chrome DevTools"], ["Clean Code"]]],
      ["creative", [["CapCut"], ["Canva"], ["Photoshop", "Learning"], ["Visual design"], ["Video editing"]]],
    ];
    for (const [cat, list] of groups) {
      await db.insert(schema.skills).values(
        list.map(([name, note], i) => ({
          name,
          note: note ?? "",
          categoryId: skillCats[cat].id,
          sortOrder: i,
        })),
      );
    }
  }

  await seedFrenchAndExtras();

  console.log("Seed complete.");
}

/* ---- French text, code access and suggested services (safe to re-run) ------- */

const PROFILE_FR = {
  titles: { en: ["Software Engineer", "Visual Creative"], fr: ["Ingénierie logicielle", "Création visuelle"] },
  heroIntro: {
    en: "I build practical, user-focused digital products as Dev Pre_elite, and tell stories through video and visuals as Preelite Visual Creatives.",
    fr: "Je conçois des produits numériques utiles et pensés pour les utilisateurs avec Dev Pre_elite, et je raconte des histoires en vidéo et en images avec Preelite Visual Creatives.",
  },
  shortBio: {
    en: "I am a full-stack developer who enjoys turning ideas into useful, user-focused digital products.",
    fr: "Développement full-stack : j'aime transformer des idées en produits numériques utiles et centrés sur les utilisateurs.",
  },
  longBio: {
    en: [
      "My experience covers frontend and backend development using tools such as Angular, Ionic, React, Node.js, NestJS, PHP, MySQL, and PostgreSQL. I have contributed to projects across healthcare, mobility, delivery, and personal finance.",
      "Alongside software development, I am growing as a designer and video editor. I create visual designs with Canva, study Photoshop, and edit event highlights and teasers with CapCut.",
    ].join("\n\n"),
    fr: [
      "Mon expérience couvre le développement frontend et backend avec des outils comme Angular, Ionic, React, Node.js, NestJS, PHP, MySQL et PostgreSQL. J'ai contribué à des projets dans la santé, la mobilité, la livraison et la finance personnelle.",
      "En parallèle du développement logiciel, je progresse en design et en montage vidéo. Je crée des visuels avec Canva, j'apprends Photoshop et je monte des temps forts d'événements et des teasers avec CapCut.",
    ].join("\n\n"),
  },
  engineeringApproach: {
    en: "Practical, user-focused experiences across frontend and backend systems, built to be useful first.",
    fr: "Des expériences pratiques et centrées sur les utilisateurs, du frontend au backend, pensées d'abord pour être utiles.",
  },
  creativeApproach: {
    en: "Event highlights, teasers and social content, edited with attention to pacing and the story the footage is trying to tell.",
    fr: "Temps forts d'événements, teasers et contenus pour les réseaux sociaux, montés avec soin pour le rythme et l'histoire que racontent les images.",
  },
  availabilityNote: {
    en: "Building my brand and growing through meaningful work.",
    fr: "Je développe ma marque et je grandis à travers des projets qui ont du sens.",
  },
};

const CATEGORY_FR: Record<string, [string, string]> = {
  "personal-finance": ["Personal finance", "Finance personnelle"],
  "digital-healthcare": ["Digital healthcare", "Santé numérique"],
  "video-editing": ["Video editing", "Montage vidéo"],
  videography: ["Videography", "Vidéographie"],
  "social-media-creatives": ["Social media creatives", "Créations pour les réseaux sociaux"],
  frontend: ["Frontend", "Frontend"],
  backend: ["Backend", "Backend"],
  databases: ["Databases", "Bases de données"],
  tools: ["Development tools", "Outils de développement"],
  "creative-tools": ["Creative tools", "Outils créatifs"],
};

type ProjectText = { en: string; fr: string };
const PROJECT_FR: Record<string, Partial<Record<"summary" | "stage" | "role" | "confidentialityNote", ProjectText>>> = {
  jangora: {
    summary: {
      en: "An AI-assisted personal finance application designed to help users track expenses, build better saving habits, work toward financial goals, and develop financial discipline.",
      fr: "Une application de finance personnelle assistée par l'IA, conçue pour aider à suivre ses dépenses, prendre de meilleures habitudes d'épargne, avancer vers ses objectifs financiers et gagner en discipline financière.",
    },
    stage: { en: "In development", fr: "En développement" },
    role: { en: "Personal project", fr: "Projet personnel" },
  },
  pharmacompare: {
    summary: {
      en: "A company-owned digital healthcare platform designed to help people access medical services from home and receive faster support during urgent situations.",
      fr: "Une plateforme de santé numérique appartenant à une entreprise, conçue pour aider les gens à accéder à des services médicaux depuis chez eux et à obtenir une aide plus rapide en cas d'urgence.",
    },
    stage: { en: "Team project", fr: "Projet d'équipe" },
    role: { en: "Backend development, as part of a team", fr: "Développement backend, au sein d'une équipe" },
    confidentialityNote: {
      en: "Only an approved splash-screen preview is shown. The complete product, repository, internal interfaces and implementation details remain private because the platform belongs to the company and is still under development.",
      fr: "Seul un aperçu approuvé de l'écran d'accueil est présenté. Le produit complet, le dépôt de code, les interfaces internes et les détails de mise en œuvre restent privés, car la plateforme appartient à l'entreprise et est encore en développement.",
    },
  },
};

/** Suggestions drawn from the skills and work above. Inserted hidden for review. */
const SUGGESTED_SERVICES = [
  {
    icon: "globe",
    enquiryType: "website" as const,
    title: "Websites & web apps",
    titleFr: "Sites et applications web",
    description: "Responsive websites and web applications built with Angular or React, backed by a real API and database.",
    descriptionFr: "Des sites et applications web responsives, construits avec Angular ou React, reliés à une vraie API et une base de données.",
  },
  {
    icon: "smartphone",
    enquiryType: "software" as const,
    title: "Mobile apps",
    titleFr: "Applications mobiles",
    description: "Cross-platform mobile apps with Ionic, from the first screens to a working build.",
    descriptionFr: "Des applications mobiles multiplateformes avec Ionic, des premiers écrans à une version qui fonctionne.",
  },
  {
    icon: "server",
    enquiryType: "software" as const,
    title: "Backend & APIs",
    titleFr: "Backend et API",
    description: "REST APIs and backend services with Node.js, NestJS or PHP, on PostgreSQL or MySQL.",
    descriptionFr: "Des API REST et services backend avec Node.js, NestJS ou PHP, sur PostgreSQL ou MySQL.",
  },
  {
    icon: "film",
    enquiryType: "video_editing" as const,
    title: "Video editing",
    titleFr: "Montage vidéo",
    description: "Event highlights, teasers and short social clips, edited with attention to pacing and story.",
    descriptionFr: "Temps forts d'événements, teasers et clips courts pour les réseaux, montés avec soin pour le rythme et l'histoire.",
  },
  {
    icon: "megaphone",
    enquiryType: "general" as const,
    title: "Social media creatives",
    titleFr: "Créations pour les réseaux sociaux",
    description: "Visual designs and short-form content for social media, made with Canva.",
    descriptionFr: "Des visuels et contenus courts pour les réseaux sociaux, réalisés avec Canva.",
  },
];

async function seedFrenchAndExtras() {
  // Profile: fill a French field only if it is empty and the English is unchanged.
  const [p] = await db.select().from(schema.profile).where(eq(schema.profile.id, 1));
  if (p) {
    const patch: Partial<typeof schema.profile.$inferInsert> = {};
    const same = (a: string, b: string) => a.trim() === b.trim();
    if (p.titlesFr.length === 0 && p.titles.join("|") === PROFILE_FR.titles.en.join("|")) patch.titlesFr = PROFILE_FR.titles.fr;
    if (!p.heroIntroFr && same(p.heroIntro, PROFILE_FR.heroIntro.en)) patch.heroIntroFr = PROFILE_FR.heroIntro.fr;
    if (!p.shortBioFr && same(p.shortBio, PROFILE_FR.shortBio.en)) patch.shortBioFr = PROFILE_FR.shortBio.fr;
    if (!p.longBioFr && same(p.longBio, PROFILE_FR.longBio.en)) patch.longBioFr = PROFILE_FR.longBio.fr;
    if (!p.engineeringApproachFr && same(p.engineeringApproach, PROFILE_FR.engineeringApproach.en))
      patch.engineeringApproachFr = PROFILE_FR.engineeringApproach.fr;
    if (!p.creativeApproachFr && same(p.creativeApproach, PROFILE_FR.creativeApproach.en))
      patch.creativeApproachFr = PROFILE_FR.creativeApproach.fr;
    if (!p.availabilityNoteFr && same(p.availabilityNote, PROFILE_FR.availabilityNote.en))
      patch.availabilityNoteFr = PROFILE_FR.availabilityNote.fr;
    if (Object.keys(patch).length) {
      await db.update(schema.profile).set(patch).where(eq(schema.profile.id, 1));
      console.log(`Profile: filled ${Object.keys(patch).length} French field(s).`);
    }
  }

  // Categories.
  for (const cat of await db.select().from(schema.categories)) {
    const fr = CATEGORY_FR[cat.slug];
    if (fr && !cat.nameFr && cat.name === fr[0]) {
      await db.update(schema.categories).set({ nameFr: fr[1] }).where(eq(schema.categories.id, cat.id));
    }
  }

  // Skill notes.
  await db
    .update(schema.skills)
    .set({ noteFr: "En apprentissage" })
    .where(and(eq(schema.skills.note, "Learning"), eq(schema.skills.noteFr, "")));

  // Projects.
  for (const project of await db.select().from(schema.projects)) {
    const texts = PROJECT_FR[project.slug];
    if (!texts) continue;
    const patch: Partial<typeof schema.projects.$inferInsert> = {};
    if (texts.summary && !project.summaryFr && project.summary === texts.summary.en) patch.summaryFr = texts.summary.fr;
    if (texts.stage && !project.stageFr && project.stage === texts.stage.en) patch.stageFr = texts.stage.fr;
    if (texts.role && !project.roleFr && project.role === texts.role.en) patch.roleFr = texts.role.fr;
    if (texts.confidentialityNote && !project.confidentialityNoteFr && project.confidentialityNote === texts.confidentialityNote.en)
      patch.confidentialityNoteFr = texts.confidentialityNote.fr;
    // Company-owned code is never offered, not even "on request".
    if (project.slug === "pharmacompare" && project.codeAccess === "on_request") patch.codeAccess = "private";
    if (Object.keys(patch).length) {
      await db.update(schema.projects).set(patch).where(eq(schema.projects.id, project.id));
      console.log(`Project ${project.slug}: updated ${Object.keys(patch).join(", ")}.`);
    }
  }

  // Suggested services, hidden until reviewed in the admin.
  const [{ n }] = await db.select({ n: count() }).from(schema.services);
  if (Number(n) === 0) {
    await db.insert(schema.services).values(SUGGESTED_SERVICES.map((s, i) => ({ ...s, visible: false, sortOrder: i })));
    console.log(`Services: added ${SUGGESTED_SERVICES.length} suggestions (hidden). Review them in /admin/services.`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await getDb().$client.end();
  });
