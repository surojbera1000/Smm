import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Create admin user
  const adminPassword = await bcrypt.hash("admin123", 12);
  const admin = await prisma.user.upsert({
    where: { email: "admin@smmstore.com" },
    update: {},
    create: {
      email: "admin@smmstore.com",
      username: "admin",
      passwordHash: adminPassword,
      role: "ADMIN",
      balance: 1000,
      emailVerified: true,
    },
  });

  // Create demo user
  const userPassword = await bcrypt.hash("user123", 12);
  const user = await prisma.user.upsert({
    where: { email: "user@example.com" },
    update: {},
    create: {
      email: "user@example.com",
      username: "demouser",
      passwordHash: userPassword,
      role: "USER",
      balance: 50,
      emailVerified: true,
    },
  });

  // Create categories
  const instagram = await prisma.category.create({
    data: { name: "Instagram", icon: "instagram", sortOrder: 1 },
  });

  const youtube = await prisma.category.create({
    data: { name: "YouTube", icon: "youtube", sortOrder: 2 },
  });

  const tiktok = await prisma.category.create({
    data: { name: "TikTok", icon: "music", sortOrder: 3 },
  });

  const facebook = await prisma.category.create({
    data: { name: "Facebook", icon: "facebook", sortOrder: 4 },
  });

  const twitter = await prisma.category.create({
    data: { name: "Twitter / X", icon: "twitter", sortOrder: 5 },
  });

  const telegram = await prisma.category.create({
    data: { name: "Telegram", icon: "send", sortOrder: 6 },
  });

  // Create services for Instagram
  await prisma.service.createMany({
    data: [
      {
        categoryId: instagram.id,
        name: "Instagram Followers [Real] [No Drop]",
        description: "High quality followers, no drop guarantee, starts within 0-1 hour",
        rate: 2.5,
        min: 100,
        max: 100000,
        averageTime: "0-6 hours",
        refill: true,
        sortOrder: 1,
      },
      {
        categoryId: instagram.id,
        name: "Instagram Likes [Instant] [Real]",
        description: "Real likes from active accounts, instant start",
        rate: 1.2,
        min: 50,
        max: 50000,
        averageTime: "0-1 hour",
        sortOrder: 2,
      },
      {
        categoryId: instagram.id,
        name: "Instagram Views [Reels]",
        description: "Views for Instagram Reels, fast delivery",
        rate: 0.5,
        min: 100,
        max: 1000000,
        averageTime: "0-30 min",
        sortOrder: 3,
      },
      {
        categoryId: instagram.id,
        name: "Instagram Comments [Custom]",
        description: "Custom comments from real accounts",
        rate: 15.0,
        min: 10,
        max: 5000,
        averageTime: "1-12 hours",
        sortOrder: 4,
      },
    ],
  });

  // Create services for YouTube
  await prisma.service.createMany({
    data: [
      {
        categoryId: youtube.id,
        name: "YouTube Views [Real] [Retention 70%+]",
        description: "High retention views from real users",
        rate: 3.0,
        min: 500,
        max: 1000000,
        averageTime: "0-12 hours",
        sortOrder: 1,
      },
      {
        categoryId: youtube.id,
        name: "YouTube Subscribers [Real] [No Drop]",
        description: "Real subscribers with no drop guarantee",
        rate: 12.0,
        min: 100,
        max: 100000,
        averageTime: "0-24 hours",
        refill: true,
        sortOrder: 2,
      },
      {
        categoryId: youtube.id,
        name: "YouTube Likes",
        description: "Likes for YouTube videos",
        rate: 4.0,
        min: 50,
        max: 50000,
        averageTime: "0-6 hours",
        sortOrder: 3,
      },
      {
        categoryId: youtube.id,
        name: "YouTube Watch Time [4000 Hours]",
        description: "Watch time hours for monetization",
        rate: 80.0,
        min: 1000,
        max: 4000,
        averageTime: "1-7 days",
        sortOrder: 4,
      },
    ],
  });

  // Create services for TikTok
  await prisma.service.createMany({
    data: [
      {
        categoryId: tiktok.id,
        name: "TikTok Followers [Real]",
        description: "Real TikTok followers, fast delivery",
        rate: 3.5,
        min: 100,
        max: 500000,
        averageTime: "0-6 hours",
        sortOrder: 1,
      },
      {
        categoryId: tiktok.id,
        name: "TikTok Likes [Instant]",
        description: "Instant likes for TikTok videos",
        rate: 1.0,
        min: 50,
        max: 100000,
        averageTime: "0-1 hour",
        sortOrder: 2,
      },
      {
        categoryId: tiktok.id,
        name: "TikTok Views",
        description: "Views for TikTok videos",
        rate: 0.3,
        min: 500,
        max: 5000000,
        averageTime: "0-15 min",
        sortOrder: 3,
      },
    ],
  });

  // Create services for Facebook
  await prisma.service.createMany({
    data: [
      {
        categoryId: facebook.id,
        name: "Facebook Page Likes",
        description: "Likes for Facebook pages",
        rate: 5.0,
        min: 100,
        max: 100000,
        averageTime: "0-12 hours",
        sortOrder: 1,
      },
      {
        categoryId: facebook.id,
        name: "Facebook Post Likes",
        description: "Likes for Facebook posts",
        rate: 2.0,
        min: 50,
        max: 50000,
        averageTime: "0-6 hours",
        sortOrder: 2,
      },
    ],
  });

  // Create services for Twitter
  await prisma.service.createMany({
    data: [
      {
        categoryId: twitter.id,
        name: "Twitter/X Followers [Real]",
        description: "Real Twitter/X followers",
        rate: 8.0,
        min: 100,
        max: 100000,
        averageTime: "0-12 hours",
        sortOrder: 1,
      },
      {
        categoryId: twitter.id,
        name: "Twitter/X Likes",
        description: "Likes for tweets",
        rate: 3.0,
        min: 50,
        max: 50000,
        averageTime: "0-6 hours",
        sortOrder: 2,
      },
      {
        categoryId: twitter.id,
        name: "Twitter/X Retweets",
        description: "Retweets for your tweets",
        rate: 5.0,
        min: 50,
        max: 50000,
        averageTime: "0-6 hours",
        sortOrder: 3,
      },
    ],
  });

  // Create services for Telegram
  await prisma.service.createMany({
    data: [
      {
        categoryId: telegram.id,
        name: "Telegram Channel Members [Real]",
        description: "Real members for Telegram channels",
        rate: 4.0,
        min: 100,
        max: 200000,
        averageTime: "0-12 hours",
        sortOrder: 1,
      },
      {
        categoryId: telegram.id,
        name: "Telegram Post Views",
        description: "Views for Telegram posts",
        rate: 0.5,
        min: 100,
        max: 1000000,
        averageTime: "0-1 hour",
        sortOrder: 2,
      },
    ],
  });

  console.log("Seed completed successfully!");
  console.log("Admin: admin@smmstore.com / admin123");
  console.log("User: user@example.com / user123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
