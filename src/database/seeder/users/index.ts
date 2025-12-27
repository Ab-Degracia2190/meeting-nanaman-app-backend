import UsersModel from '../../../models/users';
import EmployeesModel from '../../../models/employees';
import bcrypt from 'bcrypt';

export const seedUsers = async () => {
  try {
    const existingUsers = await UsersModel.find({}).lean().exec();
    
    if (existingUsers.length === 0) {
      // Get employees to link with users
      const employees = await EmployeesModel.find({}).lean().exec();
      
      const seederPassword = process.env.SEEDER_USER_PASSWORD;
      const seederEmail = process.env.SEEDER_USER_EMAIL;
      
      if (!seederPassword || !seederEmail) {
        throw new Error('SEEDER_USER_EMAIL and SEEDER_USER_PASSWORD environment variables are required');
      }
      
      const hashedPassword = await bcrypt.hash(seederPassword, 10);
      
      const sampleUser = {
        email: seederEmail,
        password: hashedPassword,
        first_name: 'System',
        middle_name: '',
        last_name: 'Administrator',
        role: 'admin',
        employee_id: employees[0]?._id || null,
        is_active: true,
        created_at: Date.now(),
        updated_at: Date.now()
      };

      await UsersModel.create(sampleUser);
      console.log('Sample user seeded successfully');
    } else {
      console.log('Users already exist, skipping seeding');
    }
  } catch (error) {
    console.error('Error seeding users:', error);
    throw error;
  }
};