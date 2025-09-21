import { runSeeders } from 'typeorm-extension';
import { dataSource } from './data-source';

async function main() {
  try {
    await dataSource.initialize();
    await runSeeders(dataSource);
    console.log('Seeding completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error during seeding:', error);
    process.exit(1);
  }
}

main();
