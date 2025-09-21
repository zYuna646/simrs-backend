import { DataSource } from 'typeorm';
import { Seeder, SeederFactoryManager } from 'typeorm-extension';
import { Role } from '../../role/entities/role.entity';

export class RoleSeeder implements Seeder {
  public async run(
    dataSource: DataSource,
    factoryManager: SeederFactoryManager,
  ): Promise<any> {
    const roleRepository = dataSource.getRepository(Role);

    // Check if admin role already exists
    const existingRole = await roleRepository.findOne({
      where: { slug: 'admin' },
    });

    if (!existingRole) {
      const role = new Role();
      role.name = 'Admin';
      role.slug = 'admin';

      await roleRepository.save(role);
      console.log('Admin role created successfully');
    } else {
      console.log('Admin role already exists');
    }
  }
}
