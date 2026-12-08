import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";

// Load .env.local if present (Node 20.12+ / 22+)
try {
  if (typeof process.loadEnvFile === "function") {
    process.loadEnvFile(".env.local");
  }
} catch {
  // Ignore if .env.local is not present (e.g., CI/prod env vars)
}

async function seed() {
  const { connectToDatabase } = await import("../src/lib/mongodb");
  const { Product } = await import("../src/models/Product");
  const { User } = await import("../src/models/User");

  await connectToDatabase();
  console.log("Connected to MongoDB.");

  // 1. Seed products from product.json
  const jsonPath = path.join(process.cwd(), "product.json");
  const raw = fs.readFileSync(jsonPath, "utf-8");
  const products = JSON.parse(raw) as Array<{
    name: string;
    description: string;
    price: number;
    stock: number;
    category: string;
    subCategory: string;
    brand: string;
    images: string[];
    variants: string[];
    rating: number;
    numReviews: number;
    isActive: boolean;
  }>;

  // Remove old non-sports seed products if any
  await Product.deleteMany({
    category: { $in: ["electronics", "fashion", "home"] },
  });

  for (const item of products) {
    await Product.findOneAndUpdate(
      { name: item.name },
      { $set: item },
      { upsert: true, new: true }
    );
  }
  console.log(`Seeded ${products.length} sports products from product.json.`);

  // 2. Seed test ADMIN user
  const adminEmail = "admin@novacart.com";
  const adminPassword = await bcrypt.hash("Admin@123456", 12);
  await User.findOneAndUpdate(
    { email: adminEmail },
    {
      $setOnInsert: {
        name: "Store Admin",
        email: adminEmail,
        password: adminPassword,
        role: "ADMIN",
      },
    },
    { upsert: true, new: true }
  );
  console.log(`Admin user ready: ${adminEmail} / Admin@123456`);

  // 3. Seed test standard USER
  const customerEmail = "customer@novacart.com";
  const customerPassword = await bcrypt.hash("Customer@123456", 12);
  await User.findOneAndUpdate(
    { email: customerEmail },
    {
      $setOnInsert: {
        name: "Test Customer",
        email: customerEmail,
        password: customerPassword,
        role: "USER",
      },
    },
    { upsert: true, new: true }
  );
  console.log(`Customer user ready: ${customerEmail} / Customer@123456`);

  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
