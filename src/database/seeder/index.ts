import { seedEmployees } from './employees';
import { seedUsers } from './users';

export const runSeeders = async () => {
  try {
    console.log('Running database seeders...');
    
    await seedEmployees();
    await seedUsers();
    
    console.log('All seeders completed successfully');
  } catch (error) {
    console.error('Error running seeders:', error);
    throw error;
  }
};

export { seedEmployees, seedUsers };