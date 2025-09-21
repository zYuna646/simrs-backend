import { DataSource } from 'typeorm';
import { Seeder, SeederFactoryManager } from 'typeorm-extension';
import { User } from '../../users/entities/user.entity';
import { Role } from '../../role/entities/role.entity';
import * as bcrypt from 'bcrypt';

export class UserSeeder implements Seeder {
  public async run(
    dataSource: DataSource,
    factoryManager: SeederFactoryManager,
  ): Promise<any> {
    const userRepository = dataSource.getRepository(User);
    const roleRepository = dataSource.getRepository(Role);

    // Check if admin user already exists
    const existingUser = await userRepository.findOne({
      where: { email: 'admin@simrs.com' },
    });

    if (!existingUser) {
      // Find admin role
      const adminRole = await roleRepository.findOne({
        where: { slug: 'admin' },
      });

      if (!adminRole) {
        console.error('Admin role not found. Please run role seeder first.');
        return;
      }

      // Hash password
      const salt = await bcrypt.genSalt();
      const hashedPassword = await bcrypt.hash('12345678', salt);

      const user = new User();
      user.name = 'Admin';
      user.email = 'admin@simrs.com';
      user.password = hashedPassword;
      user.role_id = adminRole.id; // Role ID adalah UUID, tidak perlu dikonversi ke integer
      user.puskesmas_id = null;

      await userRepository.save(user);
      console.log('Admin user created successfully');
    } else {
      console.log('Admin user already exists');
    }
  }
}
