import EmployeesModel from '../../../models/employees';

export const seedEmployees = async () => {
  try {
    const existingEmployees = await EmployeesModel.find({}).lean().exec();
    
    if (existingEmployees.length === 0) {
      const seederEmail = process.env.SEEDER_USER_EMAIL;
      if (!seederEmail) {
        throw new Error('SEEDER_USER_EMAIL environment variable is required');
      }
      
      const sampleEmployee = {
        first_name: 'System',
        middle_name: '',
        last_name: 'Administrator',
        email: seederEmail,
        contact_number: '+1234567890',
        position: 'System Administrator',
        department: 'IT',
        address: 'System Administration',
        created_at: Date.now(),
        updated_at: Date.now()
      };

      await EmployeesModel.create(sampleEmployee);
      console.log('Sample employee seeded successfully');
    } else {
      console.log('Employees already exist, skipping seeding');
    }
  } catch (error) {
    console.error('Error seeding employees:', error);
    throw error;
  }
};