const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

async function main() {
  console.log('Start seeding...');
  
  // Read the mock database JSON
  const mockDataPath = path.join(__dirname, '../src/data/mockDatabase.json');
  const mockDataRaw = fs.readFileSync(mockDataPath, 'utf8');
  const cities = JSON.parse(mockDataRaw);

  for (const city of cities) {
    // Check if city already exists (Idempotent seed)
    const existingCity = await prisma.city.findUnique({
      where: { name: city.name },
    });

    if (!existingCity) {
      await prisma.city.create({
        data: {
          name: city.name,
          type: city.type,
          lng: city.coordinates[0],
          lat: city.coordinates[1],
          population: city.population,
          gdp_2025: city.gdp_2025,
          weather: city.weather,
          attractions: JSON.stringify(city.attractions), // Serialize array to JSON string
        },
      });
      console.log(`Created city: ${city.name}`);
    } else {
      console.log(`City already exists: ${city.name}`);
    }
  }

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
